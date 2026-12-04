/**
 * 共有ルーム（Firestore + 匿名認証）
 *   rooms/{roomId}                … 旅行情報
 *   rooms/{roomId}/items/{itemId} … 持ち物1件 + 行き/帰りのチェック状態
 *   rooms/{roomId}/members/{uid}  … 参加者のユーザー名
 * チェック操作は該当フィールドだけを更新するので、同時に操作しても他の項目は消えません。
 */
const Sync = (() => {
  const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const listeners = new Map(); // tripId -> 解除関数
  const tokens = new Map();    // tripId -> 開始中の識別子
  const members = new Map();   // tripId -> [{ uid, name, joinedAt }]
  let myUid = null;
  const BEAT_MS = 60000;    // ログイン中の通知間隔
  const STALE_MS = 150000;  // これ以上通知がなければオフライン扱い
  let backendPromise = null;

  const isConfigured = () => !!(window.TripSyncBackend || window.TRIP_FIREBASE_CONFIG);

  function getBackend() {
    if (window.TripSyncBackend) return Promise.resolve(window.TripSyncBackend);
    if (!backendPromise) {
      backendPromise = createFirebaseBackend().catch(e => { backendPromise = null; throw e; });
    }
    return backendPromise;
  }

  async function createFirebaseBackend() {
    const [appMod, authMod, fs] = await Promise.all(
      ['firebase-app.js', 'firebase-auth.js', 'firebase-firestore.js'].map(f => import(SDK + f))
    );
    const app = appMod.initializeApp(window.TRIP_FIREBASE_CONFIG);
    const auth = authMod.getAuth(app);
    await auth.authStateReady();
    if (!auth.currentUser) await authMod.signInAnonymously(auth);
    // オフライン中の変更を端末に保持し、再接続時に送る
    const store = fs.initializeFirestore(app, {
      localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() })
    });
    const room = id => fs.doc(store, 'rooms', id);
    const items = id => fs.collection(store, 'rooms', id, 'items');
    const item = (id, itemId) => fs.doc(store, 'rooms', id, 'items', itemId);
    return {
      async createRoom(id, trip, list) {
        await fs.setDoc(room(id), trip);
        for (let i = 0; i < list.length; i += 400) {
          const batch = fs.writeBatch(store);
          list.slice(i, i + 400).forEach(({ id: itemId, ...data }) => batch.set(item(id, itemId), data));
          await batch.commit();
        }
      },
      async getRoom(id) {
        const snap = await fs.getDocFromServer(room(id));
        return snap.exists() ? snap.data() : null;
      },
      uid: auth.currentUser.uid,
      setMember: (id, data) => fs.setDoc(fs.doc(store, 'rooms', id, 'members', auth.currentUser.uid), data),
      removeMember: id => fs.deleteDoc(fs.doc(store, 'rooms', id, 'members', auth.currentUser.uid)),
      listen(id, onRoom, onItems, onError, onMembers, onMembersError) {
        const c = fs.onSnapshot(fs.collection(store, 'rooms', id, 'members'),
          s => onMembers(s.docs.map(d => ({ ...d.data(), uid: d.id }))), onMembersError);
        const a = fs.onSnapshot(room(id), s => { if (s.exists()) onRoom(s.data()); }, onError);
        const b = fs.onSnapshot(items(id), { includeMetadataChanges: true }, s => {
          onItems(s.docs.map(d => ({ ...d.data(), id: d.id })), !s.metadata.fromCache);
        }, onError);
        return () => { a(); b(); c(); };
      },
      updateRoom: (id, data) => fs.updateDoc(room(id), data),
      setItem: (id, itemId, data) => fs.setDoc(item(id, itemId), data),
      updateItem: (id, itemId, data) => fs.updateDoc(item(id, itemId), data),
      deleteItem: (id, itemId) => fs.deleteDoc(item(id, itemId))
    };
  }

  // ---- データ変換（他の端末から届く値は必ず検査する） ----
  const text = (v, max) => String(v ?? '').slice(0, max);
  const safeId = v => /^[A-Za-z0-9_-]{1,100}$/.test(v);

  function tripFields(t) {
    return {
      ...(t.type === 'shopping' ? { type: 'shopping' } : {}),
      name: text(t.name, 200), startDate: text(t.startDate, 20), endDate: text(t.endDate, 20),
      memo: text(t.memo, 2000), createdAt: Number(t.createdAt) || Date.now()
    };
  }
  function itemFields(i) {
    return {
      name: text(i.name, 200),
      icon: Object.hasOwn(SVG_ILLUSTRATIONS, i.icon) ? i.icon : 'cardboardBox',
      categoryId: ALL_CATEGORIES.some(c => c.id === i.categoryId) ? i.categoryId : 'others',
      quantity: Math.min(9999, Math.max(1, parseInt(i.quantity, 10) || 1)),
      memo: text(i.memo, 2000),
      registrationType: i.registrationType === 'added_during_trip' ? 'added_during_trip' : 'initial',
      createdAt: Number(i.createdAt) || Date.now()
    };
  }

  const findTrip = id => state.trips.find(t => t.id === id);

  function fail(e) {
    console.error('Sync error:', e);
    showToast('共有の通信に失敗しました。設定と通信状態を確認してください。', 'error');
  }

  // 書き込みはオフライン中は完了しないため、待たずに送る
  function send(tripId, fn) {
    const roomId = findTrip(tripId)?.roomId;
    if (!roomId || !isConfigured()) return;
    getBackend().then(b => fn(b, roomId)).catch(fail);
  }

  // ---- 受信した内容を端末へ反映 ----
  function applyTrip(tripId, remote) {
    const idx = state.trips.findIndex(t => t.id === tripId);
    if (idx === -1) return;
    const next = { ...state.trips[idx], ...tripFields(remote) };
    if (JSON.stringify(next) === JSON.stringify(state.trips[idx])) return;
    state.trips[idx] = next;
    dbPut('trips', next).catch(fail);
    refresh();
  }

  function applyItems(tripId, list, fromServer) {
    if (!findTrip(tripId)) return;
    let changed = false;
    const seen = new Set();
    list.filter(r => safeId(r.id)).forEach(r => {
      seen.add(r.id);
      const next = { id: r.id, tripId, ...itemFields(r) };
      const idx = state.items.findIndex(i => i.id === r.id && i.tripId === tripId);
      const prev = state.items[idx];
      if (!prev || Object.keys(next).some(k => prev[k] !== next[k])) {
        if (prev) state.items[idx] = next; else state.items.push(next);
        dbPut('items', next).catch(fail);
        changed = true;
      }
      const key = `${tripId}_${r.id}`;
      const old = state.checkStates[key];
      const cs = { id: key, tripId, itemId: r.id, outboundChecked: r.outboundChecked === true, returnChecked: r.returnChecked === true };
      if (!old || old.outboundChecked !== cs.outboundChecked || old.returnChecked !== cs.returnChecked) {
        state.checkStates[key] = cs;
        dbPut('checkStates', cs).catch(fail);
        changed = true;
      }
    });
    // 削除の反映はサーバー確認済みのときだけ（空のキャッシュで消さないため）
    if (fromServer) {
      state.items.filter(i => i.tripId === tripId && !seen.has(i.id)).forEach(i => {
        const key = `${tripId}_${i.id}`;
        state.items = state.items.filter(x => x !== i);
        delete state.checkStates[key];
        dbDelete('items', i.id).catch(fail);
        dbDelete('checkStates', key).catch(fail);
        changed = true;
      });
    }
    if (changed) refresh();
  }

  function refresh() {
    if (state.activeTab === 'home') renderHome();
    if (state.activeTab === 'checklist') renderChecklist();
  }

  async function start(tripId) {
    const roomId = findTrip(tripId)?.roomId;
    if (!roomId || !isConfigured() || tokens.has(tripId)) return;
    const token = {};
    tokens.set(tripId, token);
    try {
      const b = await getBackend();
      if (tokens.get(tripId) !== token) return;
      const alive = () => tokens.get(tripId) === token;
      listeners.set(tripId, b.listen(roomId,
        r => { if (alive()) applyTrip(tripId, r); },
        (list, fromServer) => { if (alive()) applyItems(tripId, list, fromServer); },
        e => { stop(tripId); fail(e); },
        list => { if (alive()) applyMembers(tripId, list); },
        e => { console.error('Sync members error:', e); showToast('メンバーを表示できません。Firestoreのルールを更新してください', 'error'); }));
      myUid = b.uid;
      register(tripId);
    } catch (e) {
      tokens.delete(tripId);
      if (navigator.onLine) fail(e);
    }
  }
  function stop(tripId) {
    members.delete(tripId);
    listeners.get(tripId)?.();
    listeners.delete(tripId);
    tokens.delete(tripId);
  }
  const startAll = () => state.trips.filter(t => t.roomId).forEach(t => start(t.id));
  const stopAll = () => [...tokens.keys()].forEach(stop);
  window.addEventListener('online', () => startAll());

  // ---- ユーザー名とメンバー ----
  const myName = () => text(state.settings.userName, 20).trim();

  function register(tripId) {
    const name = myName();
    if (!name) return;
    const joinedAt = members.get(tripId)?.find(m => m.uid === myUid)?.joinedAt || Date.now();
    const online = document.visibilityState === 'visible';
    send(tripId, (b, r) => b.setMember(r, { name, joinedAt: Number(joinedAt), online, lastSeen: Date.now() }));
  }

  // 開いている間は定期的に通知し、閉じる・裏に回るときはオフラインにする
  function beat() {
    if (navigator.onLine) [...listeners.keys()].forEach(register);
    renderMembers();
  }
  setInterval(() => { if (document.visibilityState === 'visible') beat(); }, BEAT_MS);
  setInterval(() => renderMembers(), 15000);
  document.addEventListener('visibilitychange', beat);
  window.addEventListener('offline', () => renderMembers());

  function isActive(m) {
    if (!navigator.onLine) return false;
    if (m.uid === myUid) return true;
    return m.online && Math.abs(Date.now() - m.lastSeen) < STALE_MS;
  }

  // 入力欄の名前を端末に保存する。空なら false
  async function saveName(inputId) {
    const name = document.getElementById(inputId).value.trim().slice(0, 20);
    if (!name) { showToast('ユーザー名を入力してください', 'info'); return false; }
    state.settings.userName = name;
    await dbPut('settings', { key: 'userName', value: name });
    return true;
  }

  function applyMembers(tripId, list) {
    members.set(tripId, list.map(m => ({ uid: m.uid, name: text(m.name, 20), joinedAt: Number(m.joinedAt) || 0, online: m.online === true, lastSeen: Number(m.lastSeen) || 0 }))
      .sort((a, b) => a.name.localeCompare(b.name, 'ja')));
    renderMembers();
  }

  // 名前は他の端末から届くため textContent で表示する
  function renderMembers() {
    const trip = findTrip(state.currentTripId);
    const list = (trip?.roomId && members.get(trip.id)) || [];
    const label = m => m.uid === myUid ? `${m.name}（自分）` : m.name;
    const line = document.getElementById('checklist-members');
    line.textContent = list.length ? `メンバー：${list.map(m => label(m) + (isActive(m) ? ' [ログイン中]' : '')).join('、')}` : '';
    line.classList.toggle('hidden', !list.length);
    document.getElementById('member-count').textContent = list.length;
    document.getElementById('member-list').replaceChildren(...list.map(m => {
      const li = document.createElement('li');
      const active = isActive(m);
      li.className = `px-3 py-1.5 rounded-full text-xs font-bold break-all flex items-center gap-1.5 ${active ? 'bg-pastel-mintLight text-emerald-700' : 'bg-gray-100 text-gray-500'}`;
      const dot = document.createElement('span');
      dot.className = `w-2 h-2 rounded-full shrink-0 ${active ? 'bg-emerald-500' : 'bg-gray-300'}`;
      li.append(dot, `${label(m)}・${active ? 'ログイン中' : 'オフライン'}`);
      return li;
    }));
  }

  async function rename() {
    if (!await saveName('share-name-edit')) return;
    state.trips.filter(t => t.roomId).forEach(t => register(t.id));
    showToast('ユーザー名を保存しました');
  }

  function exit(tripId) {
    send(tripId, (b, r) => b.removeMember(r));
    stop(tripId);
  }

  // ---- 画面操作 ----
  function requireReady() {
    if (!isConfigured()) { showToast('firebase-config.js が未設定です（READMEを参照）', 'info'); return false; }
    if (!navigator.onLine) { showToast('共有の開始にはインターネット接続が必要です', 'info'); return false; }
    return true;
  }

  function newRoomId() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    return Array.from(crypto.getRandomValues(new Uint32Array(20)), n => chars[n % chars.length]).join('');
  }

  function openShareModal() {
    const trip = findTrip(state.currentTripId);
    if (!trip) return;
    document.getElementById('share-off').classList.toggle('hidden', !!trip.roomId);
    document.getElementById('share-on').classList.toggle('hidden', !trip.roomId);
    document.getElementById('share-code').textContent = trip.roomId || '';
    document.getElementById('share-name-new').value = myName();
    document.getElementById('share-name-edit').value = myName();
    renderMembers();
    document.getElementById('modal-share').classList.remove('hidden');
  }

  async function createRoom() {
    const tripId = state.currentTripId;
    if (!findTrip(tripId) || !requireReady() || !await saveName('share-name-new')) return;
    const btn = document.getElementById('share-create-btn');
    btn.disabled = true;
    try {
      const b = await getBackend();
      const roomId = newRoomId();
      const snapshot = () => state.items.filter(i => i.tripId === tripId).map(i => {
        const cs = state.checkStates[`${tripId}_${i.id}`];
        return { id: i.id, ...itemFields(i), outboundChecked: !!cs?.outboundChecked, returnChecked: !!cs?.returnChecked };
      });
      await b.createRoom(roomId, tripFields(findTrip(tripId)), snapshot());
      const idx = state.trips.findIndex(t => t.id === tripId);
      state.trips[idx] = { ...state.trips[idx], roomId };
      await dbPut('trips', state.trips[idx]);
      start(tripId);
      refresh();
      openShareModal();
      showToast('共有ルームを作成しました');
    } catch (e) { fail(e); }
    finally { btn.disabled = false; }
  }

  async function copyInvite() {
    const trip = findTrip(state.currentTripId);
    if (!trip?.roomId) return;
    const url = `${location.origin}${location.pathname}#room=${trip.roomId}`;
    try {
      if (navigator.share) await navigator.share({ title: `Trip Palette「${trip.name}」`, url });
      else { await navigator.clipboard.writeText(url); showToast('招待リンクをコピーしました'); }
    } catch (e) {
      if (e.name !== 'AbortError') showToast('コピーできませんでした。招待コードを手動でコピーしてください', 'info');
    }
  }

  async function leaveRoom() {
    const idx = state.trips.findIndex(t => t.id === state.currentTripId);
    if (idx === -1) return;
    exit(state.currentTripId);
    const { roomId, ...trip } = state.trips[idx];
    state.trips[idx] = trip;
    await dbPut('trips', trip);
    closeModal('modal-share');
    refresh();
    showToast('この端末の共有を解除しました');
  }

  function openJoinModal(code = '') {
    document.getElementById('join-code').value = code;
    document.getElementById('join-name').value = myName();
    document.getElementById('modal-join').classList.remove('hidden');
  }

  async function join() {
    const input = document.getElementById('join-code').value.trim();
    const roomId = input.includes('room=') ? input.split('room=')[1].split('&')[0] : input;
    if (!/^[A-Za-z0-9]{20}$/.test(roomId)) { showToast('招待コードの形式が正しくありません', 'error'); return; }
    const done = trip => { closeModal('modal-join'); openTripChecklist(trip.id); };
    const joined = state.trips.find(t => t.roomId === roomId);
    if (!requireReady() && !joined) return;
    if (!await saveName('join-name')) return;
    if (joined) { register(joined.id); return done(joined); }
    const btn = document.getElementById('join-btn');
    btn.disabled = true;
    try {
      const remote = await (await getBackend()).getRoom(roomId);
      if (!remote) { showToast('共有ルームが見つかりません', 'error'); return; }
      const trip = { id: generateId('trip'), ...tripFields(remote), roomId };
      state.trips.unshift(trip);
      await dbPut('trips', trip);
      start(trip.id);
      done(trip);
      showToast('共有ルームに参加しました');
    } catch (e) { fail(e); }
    finally { btn.disabled = false; }
  }

  function handleInviteLink() {
    const m = location.hash.match(/room=([A-Za-z0-9]{20})/);
    if (!m) return;
    history.replaceState(null, '', location.pathname + location.search);
    openJoinModal(m[1]);
  }
  window.addEventListener('hashchange', handleInviteLink);

  return {
    startAll, stopAll, stop, exit, rename, renderMembers, openShareModal, createRoom, copyInvite, leaveRoom, openJoinModal, join, handleInviteLink,
    pushTrip: t => send(t.id, (b, r) => b.updateRoom(r, tripFields(t))),
    addItem: i => send(i.tripId, (b, r) => b.setItem(r, i.id, { ...itemFields(i), outboundChecked: false, returnChecked: false })),
    pushItem: i => send(i.tripId, (b, r) => b.updateItem(r, i.id, itemFields(i))),
    pushCheck: (tripId, itemId, field, value) => send(tripId, (b, r) => b.updateItem(r, itemId, { [field]: value })),
    removeItem: (tripId, itemId) => send(tripId, (b, r) => b.deleteItem(r, itemId))
  };
})();

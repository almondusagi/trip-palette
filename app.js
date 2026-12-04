    /**
     * イラストキーまたはレガシーデータからSVG文字列を取得するヘルパー
     */
    function getIllustrationSvg(key, fallbackKey = 'cardboardBox') {
      if (key && SVG_ILLUSTRATIONS[key]) {
        return SVG_ILLUSTRATIONS[key];
      }
      return SVG_ILLUSTRATIONS[fallbackKey] || SVG_ILLUSTRATIONS.cardboardBox;
    }

    /**
     * HTML内の data-svg 属性を持つすべての要素にSVGイラストを自動注入
     */
    function hydrateStaticSvgs() {
      document.querySelectorAll('[data-svg]').forEach(el => {
        const key = el.getAttribute('data-svg');
        if (SVG_ILLUSTRATIONS[key]) {
          el.innerHTML = SVG_ILLUSTRATIONS[key];
        }
      });
    }

    // -------------------------------------------------------------------------
    // 2. PWA（manifest.json / sw.js は別ファイル）
    // -------------------------------------------------------------------------
    function setupPwaAssets() {
      const preview = document.getElementById('app-icon-preview');
      if (preview) preview.src = 'icon-512.png';
      registerOfflineServiceWorker();
    }

    function downloadAppIconPng() {
      const a = document.createElement('a');
      a.href = 'icon-512.png';
      a.download = 'TripPalette_Icon_512.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast('ホーム画面用アイコン(PNG)を保存しました');
    }

    async function registerOfflineServiceWorker() {
      const statusBox = document.getElementById('sw-status-box');
      try {
        await navigator.serviceWorker.register('sw.js');
        if (statusBox) statusBox.textContent = 'オフライン状態：Service Worker & IndexedDB 有効（オフライン利用可能）';
      } catch (err) {
        if (statusBox) statusBox.textContent = 'オフライン状態：IndexedDB ローカル保存有効（HTTPS公開後にオフラインキャッシュも有効化）';
      }
    }

    // -------------------------------------------------------------------------
    // 4. アプリケーション状態（State）
    // -------------------------------------------------------------------------
    const state = {
      activeTab: 'home',            // 'home' | 'checklist' | 'settings'
      currentTripId: null,          // 現在選択中の旅行ID
      checklistMode: 'outbound',    // 'outbound' (行き) | 'return' (帰り)
      returnFilter: 'all',          // 'all' | 'initial' | 'added_during_trip'
      collapsedCategories: {},      // カテゴリ折りたたみ状態 { categoryId: boolean }
      trips: [],
      items: [],
      checkStates: {},              // { `${tripId}_${itemId}`: { id, tripId, itemId, outboundChecked, returnChecked } }
      templates: [],
      templateTab: 'travel',         // 設定画面で表示中の候補 'travel' | 'shopping'
      settings: {
        lastBackupDate: null,
        initialized: false
      },
      selectedTemplateIds: new Set(),
      pendingImportData: null
    };

    // リストの種類（以前のデータは種類を持たないので旅行扱い）
    const isShopping = trip => trip?.type === 'shopping';
    const currentType = () => isShopping(state.trips.find(t => t.id === state.currentTripId)) ? 'shopping' : 'travel';
    const categoriesFor = type => type === 'shopping' ? SHOPPING_CATEGORIES : CATEGORIES;

    function generateId(prefix = 'id') {
      return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    }

    // -------------------------------------------------------------------------
    // 5. 初期データのロード＆初回サンプル旅行セットアップ
    // -------------------------------------------------------------------------
    async function loadAllData() {
      const [trips, items, checkList, templates, settingsArr] = await Promise.all([
        dbGetAll('trips'),
        dbGetAll('items'),
        dbGetAll('checkStates'),
        dbGetAll('templates'),
        dbGetAll('settings')
      ]);

      state.trips = trips.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      state.items = items;
      state.checkStates = {};
      checkList.forEach(cs => {
        state.checkStates[cs.id] = cs;
      });

      settingsArr.forEach(s => {
        state.settings[s.key] = s.value;
      });

      // 初回起動時のテンプレート＆サンプル旅行セットアップ
      if (!state.settings.initialized) {
        for (const tpl of DEFAULT_TEMPLATES) {
          await dbPut('templates', tpl);
        }
        state.templates = [...DEFAULT_TEMPLATES];

        // すぐ試せるサンプル旅行を1件作成（絵文字なしのクリーンなタイトル＆SVGアイコン指定）
        const sampleTripId = generateId('trip');
        const sampleTrip = {
          id: sampleTripId,
          name: '京都・嵐山 1泊2日カフェ巡り旅',
          startDate: '',
          endDate: '',
          memo: 'サンプル旅行です。タップして行き・帰りのチェックを試したり、不要なら削除できます',
          createdAt: Date.now()
        };
        await dbPut('trips', sampleTrip);
        state.trips.push(sampleTrip);

        const sampleItems = [
          { name: 'お財布・交通系IC', icon: 'wallet', categoryId: 'valuables', quantity: 1, memo: '', registrationType: 'initial', outChecked: true },
          { name: 'スマートフォン', icon: 'smartphone', categoryId: 'electronics', quantity: 1, memo: '', registrationType: 'initial', outChecked: true },
          { name: 'モバイルバッテリー', icon: 'batteryPack', categoryId: 'electronics', quantity: 1, memo: 'フル充電にしておく', registrationType: 'initial', outChecked: false },
          { name: '1泊分の着替え', icon: 'tshirt', categoryId: 'clothes', quantity: 1, memo: '', registrationType: 'initial', outChecked: false },
          { name: '歯ブラシ・スキンケア', icon: 'toothbrush', categoryId: 'toiletries', quantity: 1, memo: '', registrationType: 'initial', outChecked: false },
          { name: '抹茶スイーツお土産', icon: 'giftBox', categoryId: 'souvenirs', quantity: 2, memo: '駅ビルで購入予定（帰りリスト専用）', registrationType: 'added_during_trip', outChecked: false }
        ];

        for (const si of sampleItems) {
          const itemId = generateId('item');
          const newItem = {
            id: itemId,
            tripId: sampleTripId,
            name: si.name,
            icon: si.icon,
            categoryId: si.categoryId,
            quantity: si.quantity,
            memo: si.memo,
            registrationType: si.registrationType,
            createdAt: Date.now()
          };
          await dbPut('items', newItem);
          state.items.push(newItem);

          const cs = {
            id: `${sampleTripId}_${itemId}`,
            tripId: sampleTripId,
            itemId: itemId,
            outboundChecked: si.outChecked,
            returnChecked: false // 帰りは必ず未チェックから開始
          };
          await dbPut('checkStates', cs);
          state.checkStates[cs.id] = cs;
        }

        await dbPut('settings', { key: 'initialized', value: true });
        state.settings.initialized = true;
      } else {
        state.templates = templates;
      }

      // 買い物用の初期候補を一度だけ追加（既存の利用者にも追加される）
      if (!state.settings.shoppingSeeded) {
        for (const tpl of DEFAULT_SHOPPING_TEMPLATES) {
          if (state.templates.some(t => t.id === tpl.id)) continue;
          await dbPut('templates', tpl);
          state.templates.push(tpl);
        }
        await dbPut('settings', { key: 'shoppingSeeded', value: true });
        state.settings.shoppingSeeded = true;
      }

      if (state.trips.length > 0 && !state.currentTripId) {
        state.currentTripId = state.trips[0].id;
      }
    }

    // -------------------------------------------------------------------------
    // 6. 画面遷移（タブ切り替え）
    // -------------------------------------------------------------------------
    function switchTab(tabName) {
      if (tabName === 'checklist' && !state.currentTripId) {
        if (state.trips.length > 0) {
          state.currentTripId = state.trips[0].id;
        } else {
          showToast('まずは「新しいリストを作成」してください', 'info');
          openListTypeModal();
          return;
        }
      }

      state.activeTab = tabName;

      // セクション表示切り替え
      ['home', 'checklist', 'settings'].forEach(t => {
        const sec = document.getElementById(`screen-${t}`);
        const nav = document.getElementById(`nav-btn-${t}`);
        if (t === tabName) {
          sec.classList.remove('hidden');
          nav.classList.add('bg-pastel-pinkLight', 'text-pastel-pinkDark');
          nav.classList.remove('text-pastel-subtext');
        } else {
          sec.classList.add('hidden');
          nav.classList.remove('bg-pastel-pinkLight', 'text-pastel-pinkDark');
          nav.classList.add('text-pastel-subtext');
        }
      });

      if (tabName === 'home') renderHome();
      if (tabName === 'checklist') renderChecklist();
      if (tabName === 'settings') renderSettings();

      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // -------------------------------------------------------------------------
    // 7. 画面①：ホーム（旅行一覧＆進捗表示）
    // -------------------------------------------------------------------------
    function getTripStats(tripId) {
      const tripItems = state.items.filter(i => i.tripId === tripId);
      // 行き対象：最初から持っていくもののみ（旅行中追加は行きに影響させない）
      const outboundItems = tripItems.filter(i => i.registrationType !== 'added_during_trip');
      const outboundDone = outboundItems.filter(i => state.checkStates[`${tripId}_${i.id}`]?.outboundChecked).length;

      // 帰り対象：すべての持ち物（最初から持ってきたもの＋旅行中に増えたもの）
      const returnItems = tripItems;
      const returnDone = returnItems.filter(i => state.checkStates[`${tripId}_${i.id}`]?.returnChecked).length;

      return {
        outboundTotal: outboundItems.length,
        outboundDone,
        outboundPercent: outboundItems.length === 0 ? 0 : Math.round((outboundDone / outboundItems.length) * 100),
        returnTotal: returnItems.length,
        returnDone,
        returnPercent: returnItems.length === 0 ? 0 : Math.round((returnDone / returnItems.length) * 100),
        addedDuringTripCount: tripItems.filter(i => i.registrationType === 'added_during_trip').length
      };
    }

    function renderHome() {
      const container = document.getElementById('trip-list-container');
      if (state.trips.length === 0) {
        container.innerHTML = `
          <div class="bg-white rounded-3xl p-8 text-center shadow-card border border-pastel-pinkLight space-y-3">
            <div class="w-16 h-16 mx-auto bg-pastel-pinkLight/60 rounded-3xl p-3 flex items-center justify-center">${SVG_ILLUSTRATIONS.logoSuitcase}</div>
            <h3 class="text-base font-black text-pastel-text">まだリストがありません</h3>
            <p class="text-xs text-pastel-subtext">上の「新しいリストを作成」ボタンから、旅行や買い物のリストを作ってみましょう！</p>
          </div>
        `;
        return;
      }

      container.innerHTML = state.trips.map(trip => {
        const stats = getTripStats(trip.id);
        const shop = isShopping(trip);
        const dateStr = shop ? '' : formatTripDates(trip.startDate, trip.endDate);

        return `
          <div class="bg-white rounded-3xl p-5 shadow-card border border-pastel-pinkLight/70 hover:border-pastel-pink transition group">
            <div class="flex items-start justify-between gap-2">
              <div onclick="openTripChecklist('${trip.id}')" class="flex-1 min-w-0 cursor-pointer">
                <div class="flex items-center gap-2 flex-wrap">
                  ${trip.roomId ? '<span class="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-pastel-mintLight text-emerald-700">共有中</span>' : ''}
                  <span class="text-[11px] font-black px-2.5 py-0.5 rounded-full ${shop ? 'bg-pastel-mintLight text-emerald-700' : 'bg-pastel-pinkLight text-pastel-pinkDark'}">${shop ? '買い物' : '旅行'}</span>
                  ${dateStr ? `<span class="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-pastel-lavenderLight text-pastel-text"><span class="w-3.5 h-3.5 inline-flex">${SVG_ILLUSTRATIONS.calendarIcon}</span><span>${escapeHtml(dateStr)}</span></span>` : ''}
                  ${stats.addedDuringTripCount > 0 ? `<span class="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-pastel-cream text-pastel-text"><span class="w-3.5 h-3.5 inline-flex">${SVG_ILLUSTRATIONS.giftBox}</span><span>お土産等 +${stats.addedDuringTripCount}</span></span>` : ''}
                </div>
                <h3 class="text-lg font-black text-pastel-text mt-1.5 group-hover:text-pastel-pinkDark transition truncate">${escapeHtml(trip.name)}</h3>
                ${trip.memo ? `<p class="text-xs text-pastel-subtext mt-0.5 line-clamp-1">${escapeHtml(trip.memo)}</p>` : ''}
              </div>

              <div class="flex items-center gap-1 shrink-0">
                <button onclick="openTripModal('${trip.id}')" class="p-2 rounded-xl hover:bg-pastel-bg text-pastel-subtext" title="編集"><span class="w-4 h-4 inline-flex">${SVG_ILLUSTRATIONS.editPencil}</span></button>
                <button onclick="confirmDeleteTrip('${trip.id}')" class="p-2 rounded-xl hover:bg-red-50 text-pastel-subtext hover:text-red-500" title="削除"><span class="w-4 h-4 inline-flex">${SVG_ILLUSTRATIONS.trashBin}</span></button>
              </div>
            </div>

            ${shop ? `
            <div onclick="openTripChecklist('${trip.id}')" class="mt-4 bg-pastel-bg rounded-2xl p-3 border border-pastel-mint/70 cursor-pointer">
              <div class="flex items-center justify-between text-[11px] font-bold mb-1">
                <span class="text-emerald-700 inline-flex items-center gap-1"><span class="w-4 h-4 inline-flex">${SVG_ILLUSTRATIONS.shopCart}</span><span>購入済み</span></span>
                <span>${stats.outboundDone}/${stats.outboundTotal} (${stats.outboundPercent}%)</span>
              </div>
              <div class="w-full h-2 bg-white rounded-full overflow-hidden">
                <div class="h-full bg-pastel-mintDark rounded-full transition-all duration-300" style="width: ${stats.outboundPercent}%"></div>
              </div>
            </div>
            ` : `
            <!-- 行き・帰りそれぞれの進捗バー -->
            <div onclick="openTripChecklist('${trip.id}')" class="mt-4 grid grid-cols-2 gap-3 cursor-pointer">
              <div class="bg-pastel-bg rounded-2xl p-3 border border-pastel-pinkLight/60">
                <div class="flex items-center justify-between text-[11px] font-bold mb-1">
                  <span class="text-pastel-pinkDark inline-flex items-center gap-1"><span class="w-4 h-4 inline-flex">${SVG_ILLUSTRATIONS.planeTakeoff}</span><span>行き（準備）</span></span>
                  <span>${stats.outboundDone}/${stats.outboundTotal} (${stats.outboundPercent}%)</span>
                </div>
                <div class="w-full h-2 bg-white rounded-full overflow-hidden">
                  <div class="h-full bg-pastel-pinkDark rounded-full transition-all duration-300" style="width: ${stats.outboundPercent}%"></div>
                </div>
              </div>

              <div class="bg-pastel-bg rounded-2xl p-3 border border-pastel-mint/70">
                <div class="flex items-center justify-between text-[11px] font-bold mb-1">
                  <span class="text-emerald-700 inline-flex items-center gap-1"><span class="w-4 h-4 inline-flex">${SVG_ILLUSTRATIONS.planeLanding}</span><span>帰り（帰宅）</span></span>
                  <span>${stats.returnDone}/${stats.returnTotal} (${stats.returnPercent}%)</span>
                </div>
                <div class="w-full h-2 bg-white rounded-full overflow-hidden">
                  <div class="h-full bg-pastel-mintDark rounded-full transition-all duration-300" style="width: ${stats.returnPercent}%"></div>
                </div>
              </div>
            </div>
            `}

            <button onclick="openTripChecklist('${trip.id}')" class="mt-3.5 w-full py-2.5 rounded-2xl bg-pastel-pinkLight/50 hover:bg-pastel-pinkLight text-pastel-text font-bold text-xs flex items-center justify-center gap-1 transition">
              <span>${shop ? '買い物リストを開く' : '持ち物リストを開く'}</span>
              <span>→</span>
            </button>
          </div>
        `;
      }).join('');
    }

    function openTripChecklist(tripId) {
      state.currentTripId = tripId;
      state.checklistMode = 'outbound';
      state.returnFilter = 'all';
      switchTab('checklist');
    }

    // -------------------------------------------------------------------------
    // 8. 画面②：持ち物チェック（行き・帰り完全分離＆カテゴリ管理）
    // -------------------------------------------------------------------------
    function setChecklistMode(mode) {
      state.checklistMode = mode;
      renderChecklist();
    }

    function setReturnFilter(filter) {
      state.returnFilter = filter;
      renderChecklist();
    }

    function renderChecklist() {
      const trip = state.trips.find(t => t.id === state.currentTripId);
      if (!trip) {
        switchTab('home');
        return;
      }

      const shop = isShopping(trip);
      if (shop) state.checklistMode = 'outbound'; // 買い物は行き帰りの区別なし
      document.getElementById('mode-tabs').classList.toggle('hidden', shop);
      document.getElementById('quick-souvenir-btn').classList.toggle('hidden', shop);
      document.getElementById('checklist-trip-dates').classList.toggle('hidden', shop);
      document.getElementById('add-item-label').textContent = shop ? '品物を追加' : '持ち物を追加';
      document.getElementById('unchecked-only-label').textContent = shop ? '未購入のみ表示' : '未チェックのみ表示';

      // ヘッダー情報更新
      document.getElementById('checklist-trip-title').textContent = trip.name;
      const dateStr = formatTripDates(trip.startDate, trip.endDate);
      document.getElementById('checklist-trip-dates').innerHTML = dateStr
        ? `<span class="w-3.5 h-3.5 inline-flex">${SVG_ILLUSTRATIONS.calendarIcon}</span><span>${escapeHtml(dateStr)}</span>`
        : '日程未設定';
      document.getElementById('checklist-trip-memo').textContent = trip.memo || '';

      document.getElementById('share-btn-label').textContent = trip.roomId ? '共有中' : '共有';

      Sync.renderMembers();

      // 行き・帰り切り替えボタンのスタイル更新
      const isOut = state.checklistMode === 'outbound';
      const btnOut = document.getElementById('mode-btn-outbound');
      const btnRet = document.getElementById('mode-btn-return');
      const returnFilterBar = document.getElementById('return-filter-bar');

      if (isOut) {
        btnOut.className = 'py-3 px-3 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all duration-200 bg-white text-pastel-pinkDark shadow-sm ring-2 ring-pastel-pink';
        btnRet.className = 'py-3 px-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-200 text-pastel-subtext hover:text-pastel-text';
        returnFilterBar.classList.add('hidden');
      } else {
        btnRet.className = 'py-3 px-3 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all duration-200 bg-white text-emerald-700 shadow-sm ring-2 ring-pastel-mintDark';
        btnOut.className = 'py-3 px-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-200 text-pastel-subtext hover:text-pastel-text';
        returnFilterBar.classList.remove('hidden');
        updateReturnFilterButtons();
      }

      // 対象アイテム抽出（重要ルール：行きには旅行中追加を表示しない）
      const allTripItems = state.items.filter(i => i.tripId === trip.id);
      const modeItems = isOut
        ? allTripItems.filter(i => i.registrationType !== 'added_during_trip')
        : allTripItems;

      // 進捗計算
      const totalCount = modeItems.length;
      const doneCount = modeItems.filter(item => {
        const cs = state.checkStates[`${trip.id}_${item.id}`];
        return isOut ? cs?.outboundChecked : cs?.returnChecked;
      }).length;
      const percent = totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);

      document.getElementById('progress-label').innerHTML = isOut
        ? `<span class="w-4 h-4 inline-flex">${SVG_ILLUSTRATIONS.planeTakeoff}</span><span>行きの荷造り進捗</span>`
        : `<span class="w-4 h-4 inline-flex">${SVG_ILLUSTRATIONS.planeLanding}</span><span>帰りの持ち物・お土産確認</span>`;
      document.getElementById('progress-count').textContent = `${doneCount} / ${totalCount}`;
      document.getElementById('progress-percent').textContent = `${percent}%`;

      const barFill = document.getElementById('progress-bar-fill');
      barFill.style.width = `${percent}%`;
      barFill.className = isOut
        ? 'h-full rounded-full bg-gradient-to-r from-pastel-pink to-pastel-pinkDark transition-all duration-500 ease-out'
        : 'h-full rounded-full bg-gradient-to-r from-pastel-mint to-pastel-mintDark transition-all duration-500 ease-out';

      if (shop) {
        document.getElementById('progress-label').innerHTML = `<span class="w-4 h-4 inline-flex">${SVG_ILLUSTRATIONS.shopCart}</span><span>買い物の進捗</span>`;
      }

      const msgEl = document.getElementById('progress-message');
      if (totalCount === 0) {
        msgEl.innerHTML = `<span>下のボタンから${shop ? '品物' : '持ち物'}を追加しましょう</span>`;
      } else if (percent === 100 && shop) {
        msgEl.innerHTML = `<span class="w-4 h-4 inline-flex">${SVG_ILLUSTRATIONS.partyPopper}</span><span>お買い物完了！おつかれさまでした</span>`;
      } else if (percent === 100) {
        msgEl.innerHTML = isOut
          ? `<span class="w-4 h-4 inline-flex">${SVG_ILLUSTRATIONS.partyPopper}</span><span>行きの荷造り完了！忘れ物なし、いってらっしゃい！</span>`
          : `<span class="w-4 h-4 inline-flex">${SVG_ILLUSTRATIONS.partyPopper}</span><span>帰りの確認完了！お土産もバッチリ、気をつけて帰ってね！</span>`;
      } else {
        msgEl.textContent = `あと ${totalCount - doneCount} 個で完了です！`;
      }

      // フィルタリング適用
      const uncheckedOnly = document.getElementById('filter-unchecked-only').checked;
      let displayItems = [...modeItems];

      if (!isOut && state.returnFilter !== 'all') {
        displayItems = displayItems.filter(i => i.registrationType === state.returnFilter);
      }
      if (uncheckedOnly) {
        displayItems = displayItems.filter(item => {
          const cs = state.checkStates[`${trip.id}_${item.id}`];
          const checked = isOut ? cs?.outboundChecked : cs?.returnChecked;
          return !checked;
        });
      }

      // カテゴリ別に描画
      const container = document.getElementById('checklist-categories-container');

      if (modeItems.length === 0) {
        container.innerHTML = `
          <div class="bg-white rounded-3xl p-8 text-center shadow-card border border-pastel-pinkLight space-y-3">
            <div class="w-14 h-14 mx-auto bg-pastel-creamLight rounded-3xl p-3 flex items-center justify-center">${SVG_ILLUSTRATIONS.backpack}</div>
            <p class="text-sm font-black text-pastel-text">まだ${shop ? '品物' : '持ち物'}が登録されていません</p>
            <p class="text-xs text-pastel-subtext">「${shop ? '品物' : '持ち物'}を追加」または「候補から選ぶ」からリストを作成しましょう！</p>
          </div>
        `;
        return;
      }

      if (displayItems.length === 0 && uncheckedOnly) {
        container.innerHTML = `
          <div class="bg-white rounded-3xl p-8 text-center shadow-card border border-pastel-mint space-y-2">
            <div class="w-14 h-14 mx-auto bg-pastel-mintLight rounded-3xl p-3 flex items-center justify-center">${SVG_ILLUSTRATIONS.partyPopper}</div>
            <p class="text-sm font-black text-emerald-700">${shop ? 'すべて購入済みです！' : '未チェックの持ち物はすべて完了しました！'}</p>
          </div>
        `;
        return;
      }

      let html = '';
      categoriesFor(shop ? 'shopping' : 'travel').forEach(cat => {
        const catItems = displayItems.filter(i => i.categoryId === cat.id);
        if (catItems.length === 0) return;

        // カテゴリ内の未チェック数（折りたたんでいても残り数が一目で分かる仕様：第3-5節）
        const catAllModeItems = modeItems.filter(i => i.categoryId === cat.id);
        const remainingCount = catAllModeItems.filter(item => {
          const cs = state.checkStates[`${trip.id}_${item.id}`];
          return !(isOut ? cs?.outboundChecked : cs?.returnChecked);
        }).length;

        const isCollapsed = !!state.collapsedCategories[cat.id];

        html += `
          <div class="bg-white rounded-3xl shadow-card border border-gray-100 overflow-hidden">
            <!-- カテゴリヘッダー（タップで開閉） -->
            <button onclick="toggleCategory('${cat.id}')" class="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-pastel-bg/60 transition">
              <div class="flex items-center gap-2.5">
                <span class="w-8 h-8 rounded-xl flex items-center justify-center p-1.5" style="background-color: ${cat.color}66;">${getIllustrationSvg(cat.icon)}</span>
                <span class="font-black text-sm text-pastel-text">${cat.name}</span>
                <span class="text-xs font-bold text-pastel-subtext">(${catAllModeItems.length})</span>
              </div>
              <div class="flex items-center gap-2">
                ${remainingCount > 0
                  ? `<span class="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-pastel-pinkLight text-pastel-pinkDark">残り ${remainingCount}</span>`
                  : `<span class="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-pastel-mintLight text-emerald-700">✓ 完了</span>`
                }
                <span class="text-xs text-pastel-subtext transition-transform duration-200 ${isCollapsed ? '-rotate-90' : ''}">▼</span>
              </div>
            </button>

            <!-- 持ち物アイテム一覧 -->
            <div class="${isCollapsed ? 'hidden' : 'divide-y divide-gray-100 border-t border-gray-100'}">
              ${catItems.map(item => renderChecklistItemRow(trip.id, item, isOut)).join('')}
            </div>
          </div>
        `;
      });

      container.innerHTML = html;
    }

    function renderChecklistItemRow(tripId, item, isOut) {
      const cs = state.checkStates[`${tripId}_${item.id}`] || { outboundChecked: false, returnChecked: false };
      const isChecked = isOut ? cs.outboundChecked : cs.returnChecked;
      const isAddedDuringTrip = item.registrationType === 'added_during_trip';
      const cat = ALL_CATEGORIES.find(c => c.id === item.categoryId);
      const itemSvg = getIllustrationSvg(item.icon, cat ? cat.icon : 'cardboardBox');

      return `
        <div id="item-row-${item.id}" class="relative flex items-center justify-between px-4 py-3.5 transition-colors duration-200 ${isChecked ? 'bg-gray-50/80' : 'bg-white hover:bg-pastel-bg/40'}">
          <!-- タップ領域（チェック切り替え） -->
          <div onclick="toggleItemCheck('${item.id}', event)" role="button" tabindex="0" class="flex items-center gap-3.5 flex-1 min-w-0 cursor-pointer select-none pr-2">
            <!-- 大きなカスタムチェックボックス -->
            <div class="w-7 h-7 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200 ${
              isChecked
                ? (isOut ? 'bg-pastel-pinkDark text-white shadow-xs scale-105' : 'bg-pastel-mintDark text-white shadow-xs scale-105')
                : 'bg-white border-2 border-gray-300'
            }">
              ${isChecked ? '<svg class="w-4 h-4 stroke-[3.5]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"></path></svg>' : ''}
            </div>

            <!-- カスタムSVGイラストアイコン -->
            <span class="w-8 h-8 rounded-xl bg-pastel-bg p-1 flex items-center justify-center shrink-0 transition-transform ${isChecked ? 'opacity-50 grayscale-[30%]' : ''}">${itemSvg}</span>

            <!-- テキスト情報 -->
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="text-sm font-bold leading-snug break-all ${isChecked ? 'line-through text-gray-400' : 'text-pastel-text'}">
                  ${escapeHtml(item.name)}
                </span>
                ${item.quantity > 1 ? `<span class="text-[11px] font-black px-1.5 py-0.5 rounded-md ${isChecked ? 'bg-gray-200 text-gray-500' : 'bg-pastel-lavenderLight text-pastel-text'}">×${item.quantity}</span>` : ''}
                ${!isOut && isAddedDuringTrip ? `<span class="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full bg-pastel-cream text-amber-800 border border-pastel-creamDark/50"><span class="w-3 h-3 inline-flex">${SVG_ILLUSTRATIONS.giftBox}</span><span>旅行中追加</span></span>` : ''}
                ${!isOut && !isAddedDuringTrip ? `<span class="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-500">行きから持参</span>` : ''}
              </div>
              ${item.memo ? `<p class="text-[11px] text-pastel-subtext mt-0.5 truncate">${escapeHtml(item.memo)}</p>` : ''}
            </div>
          </div>

          <!-- 編集・削除ボタン -->
          <div class="flex items-center gap-1 shrink-0">
            <button onclick="openItemModal('${item.id}')" class="p-2 rounded-xl hover:bg-pastel-pinkLight/50 text-pastel-subtext" title="編集"><span class="w-4 h-4 inline-flex">${SVG_ILLUSTRATIONS.editPencil}</span></button>
            <button onclick="confirmDeleteItem('${item.id}')" class="p-2 rounded-xl hover:bg-red-50 text-pastel-subtext hover:text-red-500" title="削除"><span class="w-4 h-4 inline-flex">${SVG_ILLUSTRATIONS.trashBin}</span></button>
          </div>
        </div>
      `;
    }

    function updateReturnFilterButtons() {
      const filters = [
        { id: 'all', elId: 'rfilter-all', extra: '' },
        { id: 'initial', elId: 'rfilter-initial', extra: ' inline-flex items-center gap-1' },
        { id: 'added_during_trip', elId: 'rfilter-added', extra: ' inline-flex items-center gap-1' }
      ];
      filters.forEach(f => {
        const el = document.getElementById(f.elId);
        if (state.returnFilter === f.id) {
          el.className = 'px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap transition bg-pastel-mint text-pastel-text shadow-2xs' + f.extra;
        } else {
          el.className = 'px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition text-pastel-subtext hover:bg-gray-100' + f.extra;
        }
      });
    }

    function toggleCategory(categoryId) {
      state.collapsedCategories[categoryId] = !state.collapsedCategories[categoryId];
      renderChecklist();
    }

    function toggleAllCategories(expand) {
      ALL_CATEGORIES.forEach(c => {
        state.collapsedCategories[c.id] = !expand;
      });
      renderChecklist();
    }

    // チェック状態の切り替え（行き・帰りの完全分離＆アニメーション）
    async function toggleItemCheck(itemId, event) {
      const tripId = state.currentTripId;
      if (!tripId) return;

      const key = `${tripId}_${itemId}`;
      const existing = state.checkStates[key] || {
        id: key,
        tripId,
        itemId,
        outboundChecked: false,
        returnChecked: false
      };

      const isOut = state.checklistMode === 'outbound';
      const nextValue = isOut ? !existing.outboundChecked : !existing.returnChecked;

      const updated = {
        ...existing,
        outboundChecked: isOut ? nextValue : existing.outboundChecked,
        returnChecked: !isOut ? nextValue : existing.returnChecked
      };

      // メモリ即時反映
      state.checkStates[key] = updated;

      // チェックON時のキラキラ演出
      if (nextValue && event) {
        triggerSparkleEffect(itemId);
      }

      renderChecklist();
      Sync.pushCheck(tripId, itemId, isOut ? 'outboundChecked' : 'returnChecked', nextValue);

      // IndexedDBへ非同期永続保存
      try {
        await dbPut('checkStates', updated);
      } catch (e) {
        console.error('Failed to save check state:', e);
      }
    }

    function triggerSparkleEffect(itemId) {
      const row = document.getElementById(`item-row-${itemId}`);
      if (!row) return;
      row.classList.add('animate-pop-check');
      const sparkle = document.createElement('span');
      sparkle.innerHTML = SVG_ILLUSTRATIONS.sparkle;
      sparkle.className = 'sparkle-burst left-8 top-2 w-5 h-5 inline-flex';
      row.appendChild(sparkle);
      setTimeout(() => sparkle.remove(), 600);
    }

    // -------------------------------------------------------------------------
    // 9. 旅行の作成・編集・削除モーダル処理
    // -------------------------------------------------------------------------
    function openListTypeModal() {
      document.getElementById('modal-list-type').classList.remove('hidden');
    }

    function openTripModal(tripId = null, type = 'travel') {
      closeModal('modal-list-type');
      const trip = tripId ? state.trips.find(t => t.id === tripId) : null;
      if (tripId && !trip) return;
      if (trip) type = isShopping(trip) ? 'shopping' : 'travel';
      const shop = type === 'shopping';
      const kind = shop ? '買い物リスト' : '旅行リスト';
      const icon = trip ? SVG_ILLUSTRATIONS.editPencil : SVG_ILLUSTRATIONS[shop ? 'shopCart' : 'plane'];

      document.getElementById('modal-trip-title').innerHTML = `<span class="w-6 h-6 inline-flex">${icon}</span><span>${trip ? kind + 'を編集' : '新しい' + kind + 'を作成'}</span>`;
      document.getElementById('trip-form-id').value = trip?.id || '';
      document.getElementById('trip-form-type').value = type;
      document.getElementById('trip-form-name').value = trip?.name || '';
      document.getElementById('trip-form-start').value = trip?.startDate || '';
      document.getElementById('trip-form-end').value = trip?.endDate || '';
      document.getElementById('trip-form-memo').value = trip?.memo || '';
      document.getElementById('trip-form-name-label').textContent = shop ? 'リスト名' : '旅行名';
      document.getElementById('trip-form-name').placeholder = shop ? '例：週末のまとめ買い' : '例：沖縄2泊3日リゾート旅';
      document.getElementById('trip-form-memo').placeholder = shop ? 'お店の名前や予算など' : 'ホテル名やフライト時間、天気予報など';
      document.getElementById('trip-form-dates').classList.toggle('hidden', shop);
      document.getElementById('trip-form-open-templates').checked = true;
      document.getElementById('trip-new-template-option').classList.toggle('hidden', !!trip);
      document.getElementById('trip-form-submit').textContent = trip ? '保存する' : '作成する';

      document.getElementById('modal-trip').classList.remove('hidden');
      setTimeout(() => document.getElementById('trip-form-name').focus(), 100);
    }

    function openEditCurrentTripModal() {
      if (state.currentTripId) {
        openTripModal(state.currentTripId);
      }
    }

    async function saveTripForm(event) {
      event.preventDefault();
      const id = document.getElementById('trip-form-id').value;
      const name = document.getElementById('trip-form-name').value.trim();
      if (!name) {
        showToast('名前を入力してください', 'error');
        return;
      }

      const shop = document.getElementById('trip-form-type').value === 'shopping';
      const startDate = shop ? '' : document.getElementById('trip-form-start').value;
      const endDate = shop ? '' : document.getElementById('trip-form-end').value;
      const memo = document.getElementById('trip-form-memo').value.trim();
      const openTemplatesAfter = document.getElementById('trip-form-open-templates').checked;

      if (id) {
        const idx = state.trips.findIndex(t => t.id === id);
        if (idx !== -1) {
          const updatedTrip = { ...state.trips[idx], name, startDate, endDate, memo };
          state.trips[idx] = updatedTrip;
          Sync.pushTrip(updatedTrip);
          await dbPut('trips', updatedTrip);
          showToast('リストの情報を更新しました');
        }
        closeModal('modal-trip');
        if (state.activeTab === 'home') renderHome();
        if (state.activeTab === 'checklist') renderChecklist();
      } else {
        const newTrip = {
          id: generateId('trip'),
          name,
          startDate,
          endDate,
          memo,
          createdAt: Date.now()
        };
        if (shop) newTrip.type = 'shopping';
        state.checklistMode = 'outbound';
        state.trips.unshift(newTrip);
        state.currentTripId = newTrip.id;
        await dbPut('trips', newTrip);
        closeModal('modal-trip');
        showToast(shop ? '買い物リストを作成しました' : '旅行リストを作成しました');
        switchTab('checklist');

        if (openTemplatesAfter) {
          setTimeout(() => openTemplateSelectModal(), 250);
        }
      }
    }

    function confirmDeleteTrip(tripId) {
      const trip = state.trips.find(t => t.id === tripId);
      if (!trip) return;
      openConfirmDialog(
        'リストを削除しますか？',
        trip.roomId
          ? `「${trip.name}」をこの端末から削除し、共有から抜けます。他のメンバーのリストは残ります。`
          : `「${trip.name}」と、その中の項目がすべて削除されます。この操作は取り消せません。`,
        async () => {
          Sync.exit(tripId);
          state.trips = state.trips.filter(t => t.id !== tripId);
          await dbDelete('trips', tripId);

          // 関連する持ち物とチェック状態も削除
          const relatedItems = state.items.filter(i => i.tripId === tripId);
          for (const item of relatedItems) {
            await dbDelete('items', item.id);
            const csKey = `${tripId}_${item.id}`;
            delete state.checkStates[csKey];
            await dbDelete('checkStates', csKey);
          }
          state.items = state.items.filter(i => i.tripId !== tripId);

          if (state.currentTripId === tripId) {
            state.currentTripId = state.trips.length > 0 ? state.trips[0].id : null;
          }
          showToast('リストを削除しました');
          renderHome();
        }
      );
    }

    // -------------------------------------------------------------------------
    // 10. 持ち物の追加・編集・削除（旅行中お土産追加含む）
    // -------------------------------------------------------------------------
    function setItemFormIcon(iconKey) {
      const validKey = SVG_ILLUSTRATIONS[iconKey] ? iconKey : 'backpack';
      document.getElementById('item-form-icon').value = validKey;
      document.getElementById('item-form-icon-preview').innerHTML = SVG_ILLUSTRATIONS[validKey];
    }

    function setTplFormIcon(iconKey) {
      const validKey = SVG_ILLUSTRATIONS[iconKey] ? iconKey : 'starFavorite';
      document.getElementById('tpl-form-icon').value = validKey;
      document.getElementById('tpl-form-icon-preview').innerHTML = SVG_ILLUSTRATIONS[validKey];
    }

    // 種類に合わせてカテゴリとイラストの選択肢を入れ替える
    function populateCategorySelect(selectId, pickerId, setter, type) {
      document.getElementById(selectId).innerHTML = categoriesFor(type).map(c => `<option value="${c.id}">${c.name}</option>`).join('');
      document.getElementById(pickerId).innerHTML = (type === 'shopping' ? SHOPPING_ICONS : PICKABLE_ICONS).map(key =>
        `<button type="button" onclick="${setter}('${key}')" class="w-9 h-9 rounded-xl bg-pastel-bg hover:bg-pastel-pinkLight border border-pastel-pinkLight/60 flex items-center justify-center p-1.5 shrink-0 transition active:scale-95">${SVG_ILLUSTRATIONS[key]}</button>`
      ).join('');
    }

    function openItemModal(itemId = null, forceAddedDuringTrip = false) {
      const modal = document.getElementById('modal-item');
      const titleIcon = document.getElementById('modal-item-title-icon');
      const titleText = document.getElementById('modal-item-title-text');
      const saveFreqWrap = document.getElementById('item-save-frequent-wrap');
      document.getElementById('duplicate-warning').classList.add('hidden');
      const shop = currentType() === 'shopping';
      const noun = shop ? '品物' : '持ち物';
      populateCategorySelect('item-form-category', 'icon-quick-picker', 'setItemFormIcon', currentType());
      document.getElementById('item-reg-wrap').classList.toggle('hidden', shop);
      document.getElementById('item-name-label').textContent = `${noun}名`;
      document.getElementById('item-form-name').placeholder = shop ? '例：牛乳、トイレットペーパー' : '例：モバイルバッテリー、お土産お菓子';
      document.getElementById('item-save-frequent-label').textContent = `「よく使う${noun}候補」にも保存する`;

      if (itemId) {
        const item = state.items.find(i => i.id === itemId);
        if (!item) return;
        titleIcon.innerHTML = SVG_ILLUSTRATIONS.editPencil;
        titleText.textContent = `${noun}を編集`;
        document.getElementById('item-form-id').value = item.id;
        document.getElementById('item-form-name').value = item.name;
        setItemFormIcon(item.icon || 'cardboardBox');
        document.getElementById('item-form-category').value = item.categoryId;
        document.getElementById('item-form-qty').value = item.quantity || 1;
        document.getElementById('item-form-memo').value = item.memo || '';

        const radios = document.getElementsByName('item-reg-type');
        radios.forEach(r => { r.checked = (r.value === item.registrationType); });
        saveFreqWrap.classList.add('hidden');
      } else {
        document.getElementById('item-form-id').value = '';
        document.getElementById('item-form-name').value = '';
        document.getElementById('item-form-qty').value = 1;
        document.getElementById('item-form-memo').value = '';
        document.getElementById('item-form-save-frequent').checked = false;
        saveFreqWrap.classList.remove('hidden');

        if (forceAddedDuringTrip) {
          titleIcon.innerHTML = SVG_ILLUSTRATIONS.giftBox;
          titleText.textContent = '旅行中に増えたものを追加';
          setItemFormIcon('giftBox');
          document.getElementById('item-form-category').value = 'souvenirs';
          document.getElementsByName('item-reg-type').forEach(r => {
            r.checked = (r.value === 'added_during_trip');
          });
        } else {
          titleIcon.innerHTML = SVG_ILLUSTRATIONS[shop ? 'shopCart' : 'backpack'];
          titleText.textContent = `${noun}を追加`;
          setItemFormIcon(shop ? 'shopVegetable' : 'wallet');
          document.getElementById('item-form-category').value = categoriesFor(currentType())[0].id;
          document.getElementsByName('item-reg-type').forEach(r => {
            r.checked = (r.value === 'initial');
          });
        }
      }

      modal.classList.remove('hidden');
      setTimeout(() => document.getElementById('item-form-name').focus(), 100);
    }

    function onItemCategoryChange() {
      const catId = document.getElementById('item-form-category').value;
      const cat = ALL_CATEGORIES.find(c => c.id === catId);
      if (cat && !document.getElementById('item-form-id').value) {
        setItemFormIcon(cat.icon);
      }
    }

    function checkDuplicateWarning() {
      const id = document.getElementById('item-form-id').value;
      const name = document.getElementById('item-form-name').value.trim().toLowerCase();
      const warningEl = document.getElementById('duplicate-warning');
      if (!name) {
        warningEl.classList.add('hidden');
        return;
      }
      const exists = state.items.some(i =>
        i.tripId === state.currentTripId &&
        i.id !== id &&
        i.name.trim().toLowerCase() === name
      );
      if (exists) {
        warningEl.classList.remove('hidden');
      } else {
        warningEl.classList.add('hidden');
      }
    }

    async function saveItemForm(event) {
      event.preventDefault();
      const tripId = state.currentTripId;
      if (!tripId) return;

      const id = document.getElementById('item-form-id').value;
      const name = document.getElementById('item-form-name').value.trim();
      if (!name) {
        showToast('名前を入力してください', 'error');
        return;
      }

      const icon = document.getElementById('item-form-icon').value.trim() || 'cardboardBox';
      const categoryId = document.getElementById('item-form-category').value;
      const quantity = Math.max(1, parseInt(document.getElementById('item-form-qty').value, 10) || 1);
      const memo = document.getElementById('item-form-memo').value.trim();

      let registrationType = 'initial';
      document.getElementsByName('item-reg-type').forEach(r => {
        if (r.checked) registrationType = r.value;
      });

      if (id) {
        // 既存アイテム編集
        const idx = state.items.findIndex(i => i.id === id);
        if (idx !== -1) {
          const updatedItem = {
            ...state.items[idx],
            name, icon, categoryId, quantity, memo, registrationType
          };
          state.items[idx] = updatedItem;
          Sync.pushItem(updatedItem);
          await dbPut('items', updatedItem);
          showToast('更新しました');
        }
      } else {
        // 新規アイテム追加
        const newItemId = generateId('item');
        const newItem = {
          id: newItemId,
          tripId,
          name,
          icon,
          categoryId,
          quantity,
          memo,
          registrationType,
          createdAt: Date.now()
        };
        state.items.push(newItem);
        Sync.addItem(newItem);
        await dbPut('items', newItem);

        // チェック状態の初期生成（行き・帰りともに未チェックで独立）
        const cs = {
          id: `${tripId}_${newItemId}`,
          tripId,
          itemId: newItemId,
          outboundChecked: false,
          returnChecked: false
        };
        state.checkStates[cs.id] = cs;
        await dbPut('checkStates', cs);

        // よく使う持ち物にも保存するチェックが入っている場合
        if (document.getElementById('item-form-save-frequent').checked) {
          const newTpl = { id: generateId('tpl'), categoryId, name, icon };
          state.templates.push(newTpl);
          await dbPut('templates', newTpl);
        }

        if (registrationType === 'added_during_trip') {
          showToast('帰りのリストに未チェックで追加しました！');
          // 旅行中追加時は帰りモードに切り替えて分かりやすく表示
          state.checklistMode = 'return';
        } else {
          showToast('追加しました');
        }
      }

      // 該当カテゴリが閉じていたら開く
      state.collapsedCategories[categoryId] = false;
      closeModal('modal-item');
      renderChecklist();
    }

    function confirmDeleteItem(itemId) {
      const item = state.items.find(i => i.id === itemId);
      if (!item) return;
      openConfirmDialog(
        '削除しますか？',
        `「${item.name}」をリストから削除します。`,
        async () => {
          Sync.removeItem(state.currentTripId, itemId);
          state.items = state.items.filter(i => i.id !== itemId);
          await dbDelete('items', itemId);
          const csKey = `${state.currentTripId}_${itemId}`;
          delete state.checkStates[csKey];
          await dbDelete('checkStates', csKey);
          showToast('削除しました');
          renderChecklist();
        }
      );
    }

    // -------------------------------------------------------------------------
    // 11. 初期テンプレート・よく使う持ち物からの複数選択追加（第6章）
    // -------------------------------------------------------------------------
    function openTemplateSelectModal() {
      state.selectedTemplateIds.clear();
      updateTemplateSelectedCount();

      const container = document.getElementById('template-picker-list');
      const existingNames = new Set(
        state.items
          .filter(i => i.tripId === state.currentTripId)
          .map(i => i.name.trim().toLowerCase())
      );

      container.innerHTML = categoriesFor(currentType()).map(cat => {
        const catTemplates = state.templates.filter(t => t.categoryId === cat.id);
        if (catTemplates.length === 0) return '';

        return `
          <div class="space-y-2">
            <div class="flex items-center gap-1.5 text-xs font-black text-pastel-text">
              <span class="w-4 h-4 inline-flex">${getIllustrationSvg(cat.icon)}</span>
              <span>${cat.name}</span>
            </div>
            <div class="flex flex-wrap gap-2">
              ${catTemplates.map(tpl => {
                const alreadyAdded = existingNames.has(tpl.name.trim().toLowerCase());
                return `
                  <button type="button" id="tpl-chip-${tpl.id}" onclick="toggleTemplateChip('${tpl.id}')"
                    class="px-3 py-2 rounded-2xl border text-xs font-bold flex items-center gap-1.5 transition active:scale-95 ${
                      alreadyAdded
                        ? 'bg-gray-50 border-gray-200 text-gray-500'
                        : 'bg-pastel-bg border-pastel-pinkLight text-pastel-text hover:border-pastel-pinkDark'
                    }">
                    <span class="w-4 h-4 inline-flex shrink-0">${getIllustrationSvg(tpl.icon, cat.icon)}</span>
                    <span>${escapeHtml(tpl.name)}</span>
                    ${alreadyAdded ? '<span class="text-[10px] bg-gray-200 text-gray-600 px-1.5 rounded-full">追加済</span>' : ''}
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }).join('');

      document.getElementById('modal-templates').classList.remove('hidden');
    }

    function toggleTemplateChip(tplId) {
      const chip = document.getElementById(`tpl-chip-${tplId}`);
      if (state.selectedTemplateIds.has(tplId)) {
        state.selectedTemplateIds.delete(tplId);
        chip.classList.remove('bg-pastel-pinkLight', 'border-pastel-pinkDark', 'ring-2', 'ring-pastel-pink');
      } else {
        state.selectedTemplateIds.add(tplId);
        chip.classList.add('bg-pastel-pinkLight', 'border-pastel-pinkDark', 'ring-2', 'ring-pastel-pink');
      }
      updateTemplateSelectedCount();
    }

    function updateTemplateSelectedCount() {
      const count = state.selectedTemplateIds.size;
      document.getElementById('template-selected-count').textContent = `${count}個 選択中`;
      document.getElementById('btn-add-selected-templates').disabled = (count === 0);
    }

    async function addSelectedTemplates() {
      const tripId = state.currentTripId;
      if (!tripId || state.selectedTemplateIds.size === 0) return;

      let addedCount = 0;
      for (const tplId of state.selectedTemplateIds) {
        const tpl = state.templates.find(t => t.id === tplId);
        if (!tpl) continue;

        const newItemId = generateId('item');
        const newItem = {
          id: newItemId,
          tripId,
          name: tpl.name,
          icon: tpl.icon || 'cardboardBox',
          categoryId: tpl.categoryId,
          quantity: 1,
          memo: '',
          registrationType: 'initial',
          createdAt: Date.now()
        };
        state.items.push(newItem);
        Sync.addItem(newItem);
        await dbPut('items', newItem);

        const cs = {
          id: `${tripId}_${newItemId}`,
          tripId,
          itemId: newItemId,
          outboundChecked: false,
          returnChecked: false
        };
        state.checkStates[cs.id] = cs;
        await dbPut('checkStates', cs);
        addedCount++;
      }

      closeModal('modal-templates');
      showToast(`${addedCount}個をリストに追加しました`);
      renderChecklist();
    }

    // -------------------------------------------------------------------------
    // 12. 画面③：設定・テンプレート管理・JSONバックアップ＆復元
    // -------------------------------------------------------------------------
    function renderSettings() {
      document.getElementById('last-backup-date').textContent = state.settings.lastBackupDate || '未実施';

      ['travel', 'shopping'].forEach(type => {
        document.getElementById(`tpl-tab-${type}`).className = `py-2.5 rounded-xl text-xs font-black ${state.templateTab === type ? 'bg-white text-pastel-pinkDark shadow-sm ring-2 ring-pastel-pink' : 'text-pastel-subtext'}`;
      });

      const container = document.getElementById('settings-templates-container');
      container.innerHTML = categoriesFor(state.templateTab).map(cat => {
        const list = state.templates.filter(t => t.categoryId === cat.id);
        return `
          <div class="bg-pastel-bg rounded-2xl p-3 border border-gray-100">
            <div class="text-xs font-black text-pastel-text mb-2 flex items-center gap-1.5">
              <span class="w-4 h-4 inline-flex">${getIllustrationSvg(cat.icon)}</span>
              <span>${cat.name}</span>
              <span class="text-pastel-subtext font-normal">(${list.length})</span>
            </div>
            <div class="flex flex-wrap gap-1.5">
              ${list.map(tpl => `
                <span class="inline-flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-xl border border-pastel-pinkLight text-xs font-bold text-pastel-text">
                  <span class="w-4 h-4 inline-flex shrink-0">${getIllustrationSvg(tpl.icon, cat.icon)}</span>
                  <span>${escapeHtml(tpl.name)}</span>
                  <button onclick="deleteTemplate('${tpl.id}')" class="ml-0.5 text-gray-400 hover:text-red-500 text-[11px]" title="候補から削除">✕</button>
                </span>
              `).join('')}
              ${list.length === 0 ? '<span class="text-[11px] text-pastel-subtext">候補なし</span>' : ''}
            </div>
          </div>
        `;
      }).join('');
    }

    function setTemplateTab(type) {
      state.templateTab = type;
      renderSettings();
    }

    function openTemplateAddModal() {
      const shop = state.templateTab === 'shopping';
      populateCategorySelect('tpl-form-category', 'tpl-icon-quick-picker', 'setTplFormIcon', state.templateTab);
      document.getElementById('tpl-modal-title').textContent = shop ? 'よく買う品物の候補を追加' : 'よく使う持ち物候補を追加';
      document.getElementById('tpl-name-label').textContent = shop ? '品物名' : '持ち物名';
      document.getElementById('tpl-form-name').placeholder = shop ? '例：納豆、洗濯ネット' : '例：コンタクトレンズ、折りたたみ傘';
      document.getElementById('tpl-form-name').value = '';
      setTplFormIcon(shop ? 'shopCart' : 'starFavorite');
      document.getElementById('modal-template-add').classList.remove('hidden');
    }

    async function saveNewTemplate(event) {
      event.preventDefault();
      const name = document.getElementById('tpl-form-name').value.trim();
      if (!name) return;
      const icon = document.getElementById('tpl-form-icon').value.trim() || 'starFavorite';
      const categoryId = document.getElementById('tpl-form-category').value;

      const newTpl = { id: generateId('tpl'), categoryId, name, icon };
      state.templates.push(newTpl);
      await dbPut('templates', newTpl);

      closeModal('modal-template-add');
      showToast('候補に追加しました');
      renderSettings();
    }

    async function deleteTemplate(tplId) {
      state.templates = state.templates.filter(t => t.id !== tplId);
      await dbDelete('templates', tplId);
      showToast('候補を削除しました');
      renderSettings();
    }

    // JSONバックアップのエクスポート（第7-4節 & 第14-7節）
    async function exportBackupJson() {
      try {
        const nowStr = new Date().toLocaleString('ja-JP');
        const backupPayload = {
          appName: 'Trip Palette',
          version: '1.0',
          exportedAt: new Date().toISOString(),
          exportedAtFormatted: nowStr,
          data: {
            trips: state.trips.map(({ roomId, ...trip }) => trip),
            items: state.items,
            checkStates: Object.values(state.checkStates),
            templates: state.templates
          }
        };

        const jsonStr = JSON.stringify(backupPayload, null, 2);
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const a = document.createElement('a');
        a.href = url;
        a.download = `TripPalette_Backup_${dateStamp}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        state.settings.lastBackupDate = nowStr;
        await dbPut('settings', { key: 'lastBackupDate', value: nowStr });
        renderSettings();
        showToast('バックアップファイルを書き出しました');
      } catch (e) {
        console.error('Export failed:', e);
        showToast('バックアップの書き出しに失敗しました', 'error');
      }
    }

    // JSONバックアップファイルの検証＆インポート確認
    function handleImportFileSelect(event) {
      const file = event.target.files[0];
      event.target.value = ''; // 同じファイルを再選択できるようにリセット
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const parsed = JSON.parse(e.target.result);
          // データ構造バリデーション（第14-7節：不正なデータによって既存データが破損しないようにする）
          if (
            !parsed ||
            parsed.appName !== 'Trip Palette' ||
            !parsed.data ||
            !Array.isArray(parsed.data.trips) ||
            !Array.isArray(parsed.data.items) ||
            !Array.isArray(parsed.data.checkStates)
          ) {
            showToast('Trip Paletteの有効なバックアップファイルではありません', 'error');
            return;
          }

          state.pendingImportData = parsed;
          const previewEl = document.getElementById('import-preview-info');
          previewEl.innerHTML = `
            <div class="flex justify-between"><span class="text-pastel-subtext">作成日時：</span><span class="font-bold">${escapeHtml(parsed.exportedAtFormatted || parsed.exportedAt || '不明')}</span></div>
            <div class="flex justify-between"><span class="text-pastel-subtext">含まれるリスト数：</span><span class="font-black text-pastel-pinkDark">${parsed.data.trips.length} 件</span></div>
            <div class="flex justify-between"><span class="text-pastel-subtext">含まれる項目数：</span><span class="font-bold">${parsed.data.items.length} 個</span></div>
          `;
          document.getElementById('modal-import-confirm').classList.remove('hidden');
        } catch (err) {
          console.error('JSON parse error:', err);
          showToast('JSONファイルの読み込みに失敗しました。ファイルが破損している可能性があります。', 'error');
        }
      };
      reader.readAsText(file);
    }

    // バックアップ復元実行（overwrite: 上書き / merge: 統合）
    async function executeImport(mode) {
      const payload = state.pendingImportData;
      if (!payload || !payload.data) return;

      try {
        Sync.stopAll();
        // 統合の場合、共有中の旅行は共有先の内容を優先して取り込まない
        const sharedIds = new Set(mode === 'merge' ? state.trips.filter(t => t.roomId).map(t => t.id) : []);

        if (mode === 'overwrite') {
          await Promise.all([
            dbClear('trips'),
            dbClear('items'),
            dbClear('checkStates'),
            dbClear('templates')
          ]);
          state.trips = [];
          state.items = [];
          state.checkStates = {};
          state.templates = [];
        }

        // 買い物用の候補がない古いバックアップで上書きした場合は、初期候補を入れ直す
        if (mode === 'overwrite' && !(payload.data.templates || []).some(t => String(t?.categoryId).startsWith('shop_'))) {
          await dbPut('settings', { key: 'shoppingSeeded', value: false });
          state.settings.shoppingSeeded = false;
        }

        // 旅行データの書き込み
        for (const trip of payload.data.trips) {
          if (trip && trip.id && trip.name && !sharedIds.has(trip.id)) {
            delete trip.roomId;
            await dbPut('trips', trip);
          }
        }
        // 持ち物データの書き込み
        for (const item of payload.data.items) {
          if (item && item.id && item.tripId && item.name && !sharedIds.has(item.tripId)) {
            await dbPut('items', item);
          }
        }
        // チェック状態の書き込み
        for (const cs of payload.data.checkStates) {
          if (cs && cs.id && cs.tripId && cs.itemId && !sharedIds.has(cs.tripId)) {
            await dbPut('checkStates', cs);
          }
        }
        // テンプレートデータの書き込み
        if (Array.isArray(payload.data.templates)) {
          for (const tpl of payload.data.templates) {
            if (tpl && tpl.id && tpl.name) {
              await dbPut('templates', tpl);
            }
          }
        }

        state.pendingImportData = null;
        closeModal('modal-import-confirm');
        await loadAllData();
        Sync.startAll();
        showToast(mode === 'overwrite' ? 'データを上書き復元しました' : 'データを統合しました');
        switchTab('home');
      } catch (e) {
        console.error('Import execution error:', e);
        Sync.startAll();
        showToast('データの復元中にエラーが発生しました', 'error');
      }
    }

    // -------------------------------------------------------------------------
    // 13. ユーティリティ（モーダル制御・トースト・サニタイズ・オフライン検知）
    // -------------------------------------------------------------------------
    function closeModal(modalId) {
      document.getElementById(modalId).classList.add('hidden');
    }

    function openConfirmDialog(title, message, onConfirm) {
      document.getElementById('confirm-title').textContent = title;
      document.getElementById('confirm-message').textContent = message;
      const okBtn = document.getElementById('confirm-ok-btn');
      okBtn.onclick = async () => {
        closeModal('modal-confirm');
        await onConfirm();
      };
      document.getElementById('modal-confirm').classList.remove('hidden');
    }

    function openPwaGuideModal() {
      document.getElementById('modal-pwa-guide').classList.remove('hidden');
    }

    function showToast(message, type = 'success') {
      const container = document.getElementById('toast-container');
      const toast = document.createElement('div');
      const bgClass = type === 'error'
        ? 'bg-red-500 text-white'
        : type === 'info'
          ? 'bg-pastel-lavenderDark text-white'
          : 'bg-[#5A4A4F] text-white';

      toast.className = `${bgClass} text-xs font-bold px-4 py-3 rounded-2xl shadow-lg flex items-center gap-2 modal-enter`;
      toast.textContent = message;
      container.appendChild(toast);

      setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s';
        setTimeout(() => toast.remove(), 300);
      }, 2600);
    }

    function escapeHtml(str) {
      if (str === null || str === undefined) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function formatTripDates(start, end) {
      if (!start && !end) return '';
      const fmt = (d) => d ? d.replace(/-/g, '/') : '';
      if (start && end) return `${fmt(start)} 〜 ${fmt(end)}`;
      if (start) return `${fmt(start)} 〜`;
      return `〜 ${fmt(end)}`;
    }

    function updateOnlineStatus() {
      const banner = document.getElementById('offline-banner');
      if (!navigator.onLine) {
        banner.classList.remove('hidden');
      } else {
        banner.classList.add('hidden');
      }
    }

    // -------------------------------------------------------------------------
    // 14. アプリ起動エントリーポイント
    // -------------------------------------------------------------------------
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

    window.onload = async function () {
      try {
        hydrateStaticSvgs();
        updateOnlineStatus();
        setupPwaAssets();
        await initDatabase();
        await loadAllData();
        switchTab('home');
        Sync.startAll();
        Sync.handleInviteLink();
      } catch (err) {
        console.error('Initialization failed:', err);
        showToast('アプリの初期化に失敗しました。ブラウザの設定を確認してください。', 'error');
      }
    };

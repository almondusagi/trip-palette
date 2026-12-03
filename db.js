    // -------------------------------------------------------------------------
    // 3. IndexedDB 永続化データベース層（第7章 & 第14-5節）
    // -------------------------------------------------------------------------
    const DB_NAME = 'TripPaletteDB';
    const DB_VERSION = 1;
    let db = null;

    function initDatabase() {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
          const database = event.target.result;

          // 旅行ストア
          if (!database.objectStoreNames.contains('trips')) {
            database.createObjectStore('trips', { keyPath: 'id' });
          }
          // 持ち物ストア（tripIdでインデックス）
          if (!database.objectStoreNames.contains('items')) {
            const itemStore = database.createObjectStore('items', { keyPath: 'id' });
            itemStore.createIndex('tripId', 'tripId', { unique: false });
          }
          // チェック状態ストア（旅行単位・持ち物単位・行き帰り分離）
          // key: `${tripId}_${itemId}` -> { id, tripId, itemId, outboundChecked, returnChecked }
          if (!database.objectStoreNames.contains('checkStates')) {
            const checkStore = database.createObjectStore('checkStates', { keyPath: 'id' });
            checkStore.createIndex('tripId', 'tripId', { unique: false });
          }
          // テンプレート・よく使う持ち物ストア
          if (!database.objectStoreNames.contains('templates')) {
            database.createObjectStore('templates', { keyPath: 'id' });
          }
          // 設定ストア
          if (!database.objectStoreNames.contains('settings')) {
            database.createObjectStore('settings', { keyPath: 'key' });
          }
        };

        request.onsuccess = (event) => {
          db = event.target.result;
          resolve(db);
        };

        request.onerror = (event) => {
          console.error('IndexedDB error:', event.target.error);
          reject(event.target.error);
        };
      });
    }

    // 汎用IndexedDB操作ヘルパー
    function dbGetAll(storeName) {
      return new Promise((resolve, reject) => {
        try {
          const tx = db.transaction(storeName, 'readonly');
          const store = tx.objectStore(storeName);
          const req = store.getAll();
          req.onsuccess = () => resolve(req.result || []);
          req.onerror = () => reject(req.error);
        } catch (e) {
          reject(e);
        }
      });
    }

    function dbPut(storeName, data) {
      updateSaveStatus('saving');
      return new Promise((resolve, reject) => {
        try {
          const tx = db.transaction(storeName, 'readwrite');
          const store = tx.objectStore(storeName);
          const req = store.put(data);
          tx.oncomplete = () => {
            updateSaveStatus('saved');
            resolve(data);
          };
          tx.onerror = () => {
            updateSaveStatus('error');
            reject(tx.error);
          };
        } catch (e) {
          updateSaveStatus('error');
          reject(e);
        }
      });
    }

    function dbDelete(storeName, key) {
      updateSaveStatus('saving');
      return new Promise((resolve, reject) => {
        try {
          const tx = db.transaction(storeName, 'readwrite');
          const store = tx.objectStore(storeName);
          store.delete(key);
          tx.oncomplete = () => {
            updateSaveStatus('saved');
            resolve();
          };
          tx.onerror = () => {
            updateSaveStatus('error');
            reject(tx.error);
          };
        } catch (e) {
          updateSaveStatus('error');
          reject(e);
        }
      });
    }

    function dbClear(storeName) {
      return new Promise((resolve, reject) => {
        try {
          const tx = db.transaction(storeName, 'readwrite');
          tx.objectStore(storeName).clear();
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        } catch (e) {
          reject(e);
        }
      });
    }

    function updateSaveStatus(status) {
      const el = document.getElementById('save-status');
      const text = document.getElementById('save-status-text');
      if (!el || !text) return;
      if (status === 'saving') {
        el.className = 'text-[11px] font-bold px-2.5 py-1 rounded-full bg-pastel-cream text-amber-800 flex items-center gap-1';
        text.textContent = '保存中...';
      } else if (status === 'saved') {
        el.className = 'text-[11px] font-bold px-2.5 py-1 rounded-full bg-pastel-mintLight text-emerald-700 flex items-center gap-1';
        text.textContent = '保存済み';
      } else if (status === 'error') {
        el.className = 'text-[11px] font-bold px-2.5 py-1 rounded-full bg-red-100 text-red-700 flex items-center gap-1';
        text.textContent = '保存エラー';
        showToast('データの保存に失敗しました。空き容量を確認してください。', 'error');
      }
    }

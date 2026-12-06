const StorageDB = {
  dbName: 'OnTrackWorkspaceDB',
  dbVersion: 1,
  db: null,
  maxRevisionsPerFile: 30,

  async open() {
    if (this.db) return this.db;
    const self = this;

    return new Promise(function (resolve, reject) {
      const req = indexedDB.open(self.dbName, self.dbVersion);

      req.onupgradeneeded = function (e) {
        const db = e.target.result;

        // Store latest active draft per fileId
        if (!db.objectStoreNames.contains('drafts')) {
          db.createObjectStore('drafts', { keyPath: 'fileId' });
        }

        // Store timestamped revision snapshots indexed by fileId
        if (!db.objectStoreNames.contains('revisions')) {
          const revStore = db.createObjectStore('revisions', { keyPath: 'id', autoIncrement: true });
          revStore.createIndex('fileId', 'fileId', { unique: false });
        }
      };

      req.onsuccess = function (e) {
        self.db = e.target.result;
        resolve(self.db);
      };

      req.onerror = function (e) {
        reject(e.target.error);
      };
    });
  },

  async saveDraft(fileId, fileName, content) {
    const db = await this.open();
    return new Promise(function (resolve, reject) {
      const tx = db.transaction(['drafts'], 'readwrite');
      const store = tx.objectStore('drafts');
      store.put({
        fileId: fileId,
        fileName: fileName,
        content: content,
        updatedAt: Date.now()
      });
      tx.oncomplete = function () { resolve(); };
      tx.onerror = function (e) { reject(e.target.error); };
    });
  },

  async getDraft(fileId) {
    const db = await this.open();
    return new Promise(function (resolve, reject) {
      const tx = db.transaction(['drafts'], 'readonly');
      const store = tx.objectStore('drafts');
      const req = store.get(fileId);
      req.onsuccess = function () { resolve(req.result || null); };
      req.onerror = function (e) { reject(e.target.error); };
    });
  },

  async clearDraft(fileId) {
    const db = await this.open();
    return new Promise(function (resolve, reject) {
      const tx = db.transaction(['drafts'], 'readwrite');
      tx.objectStore('drafts').delete(fileId);
      tx.oncomplete = function () { resolve(); };
      tx.onerror = function (e) { reject(e.target.error); };
    });
  },

  async addRevision(fileId, fileName, content) {
    const self = this;
    const existing = await this.getRevisions(fileId);

    // Skip duplicate snapshot if content matches the most recent revision
    if (existing.length > 0 && existing[0].content === content) {
      return;
    }

    const db = await this.open();
    await new Promise(function (resolve, reject) {
      const tx = db.transaction(['revisions'], 'readwrite');
      const store = tx.objectStore('revisions');
      store.add({
        fileId: fileId,
        fileName: fileName,
        content: content,
        timestamp: Date.now()
      });
      tx.oncomplete = function () { resolve(); };
      tx.onerror = function (e) { reject(e.target.error); };
    });

    // Prune older revisions beyond maxRevisionsPerFile
    const updated = await this.getRevisions(fileId);
    if (updated.length > self.maxRevisionsPerFile) {
      const toDelete = updated.slice(self.maxRevisionsPerFile);
      const txDel = db.transaction(['revisions'], 'readwrite');
      const storeDel = txDel.objectStore('revisions');
      toDelete.forEach(function (rev) {
        storeDel.delete(rev.id);
      });
    }
  },

  async getRevisions(fileId) {
    const db = await this.open();
    return new Promise(function (resolve, reject) {
      const tx = db.transaction(['revisions'], 'readonly');
      const index = tx.objectStore('revisions').index('fileId');
      const req = index.getAll(IDBKeyRange.only(fileId));
      req.onsuccess = function () {
        const list = req.result || [];
        // Sort newest first
        list.sort(function (a, b) { return b.timestamp - a.timestamp; });
        resolve(list);
      };
      req.onerror = function (e) { reject(e.target.error); };
    });
  }
};


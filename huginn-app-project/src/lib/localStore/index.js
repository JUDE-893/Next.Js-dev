export class IndexedDBStore {
    constructor(dbName = "Huginn", storeName = "secrets", version = 1) {
      this.dbName = dbName;
      this.version = version;
      this.storeName = storeName;
    }
  
    /**
     * Private helper to handle the boilerplate of opening the DB
     */
    _getDB() {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open(this.dbName, this.version);
  
        request.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(this.storeName)) {
            db.createObjectStore(this.storeName);
          }
        };
  
        request.onsuccess = (e) => resolve(e.target.result);
        request.onerror = (e) => reject(e.target.error);
      });
    }
  
    /**
     * Save a key to the indexedDB
     * @param {any} value - The secret to save
     * @param {string} key - The name of the key
     * @param {Object} config - Configuration
     * @returns {Promise<void>}
     */
    async save(value, key = "master-identity-secret") {
      const db = await this._getDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(this.storeName, "readwrite");
        const store = transaction.objectStore(this.storeName);
        const request = store.put(value, key);
  
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
        transaction.oncomplete = () => db.close();
      });
    }
  
    /**
     * check if a key exists in the indexedDB
     * @param {string} key - The name of the key
     * @param {Object} config - Configuration
     * @returns {Promise<boolean>}
     */
    async exists(key = "master-identity-secret") {
      const db = await this._getDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(this.storeName, "readonly");
        const store = transaction.objectStore(this.storeName);
        const request = store.count(key);
  
        request.onsuccess = () => resolve(request.result > 0);
        request.onerror = () => reject(request.error);
        transaction.oncomplete = () => db.close();
      });
    }
  
    /**
     * Retrieve a value from the indexedDB
     * @param {string} key - The name of the key
     * @param {Object} config - Configuration
     * @returns {Promise<any>}
     */
    async get(key = "master-identity-secret") {
      const db = await this._getDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(this.storeName, "readonly");
        const store = transaction.objectStore(this.storeName);
        const request = store.get(key);
  
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
        transaction.oncomplete = () => db.close();
      });
    }
  }
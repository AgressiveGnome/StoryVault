export function openDb(name, storeName, version = 1) {
    return new Promise((resolve) => {
        const req = indexedDB.open(name, version);
        req.onupgradeneeded = (e) => {
            if (!e.target.result.objectStoreNames.contains(storeName)) {
                e.target.result.createObjectStore(storeName);
            }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
    });
}

export async function idbPut(dbName, storeName, id, file) {
    const db = await openDb(dbName, storeName);
    if (!db) return false;
    return new Promise((resolve) => {
        const tx = db.transaction(storeName, "readwrite");
        tx.objectStore(storeName).put(file, id);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
    });
}

export async function idbGet(dbName, storeName, id) {
    const db = await openDb(dbName, storeName);
    if (!db) return null;
    return new Promise((resolve) => {
        const tx = db.transaction(storeName, "readonly");
        const req = tx.objectStore(storeName).get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
    });
}

export async function idbDelete(dbName, storeName, id) {
    const db = await openDb(dbName, storeName);
    if (!db) return;
    return new Promise((resolve) => {
        const tx = db.transaction(storeName, "readwrite");
        tx.objectStore(storeName).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
    });
}

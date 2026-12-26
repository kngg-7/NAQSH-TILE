export interface StoredCustomAudio {
  name: string;
  mimeType: string;
  blob: Blob;
  updatedAtMs: number;
}

const DB_NAME = 'naqsh_tile_audio_db';
const STORE_NAME = 'custom_tracks';
const TRACK_KEY = 'user_background_music';

function openAudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Unable to open audio DB'));
  });
}

export async function saveCustomMusicFile(file: File): Promise<StoredCustomAudio> {
  const db = await openAudioDb();
  const payload: StoredCustomAudio = {
    name: file.name,
    mimeType: file.type || 'audio/mpeg',
    blob: file,
    updatedAtMs: Date.now(),
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const putReq = store.put(payload, TRACK_KEY);
    putReq.onsuccess = () => resolve(payload);
    putReq.onerror = () => reject(putReq.error ?? new Error('Failed to store custom audio'));
  });
}

export async function loadCustomMusicFile(): Promise<StoredCustomAudio | null> {
  try {
    const db = await openAudioDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const getReq = store.get(TRACK_KEY);
      getReq.onsuccess = () => {
        const res = getReq.result as StoredCustomAudio | undefined;
        resolve(res ?? null);
      };
      getReq.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function clearCustomMusicFile(): Promise<void> {
  try {
    const db = await openAudioDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const delReq = store.delete(TRACK_KEY);
      delReq.onsuccess = () => resolve();
      delReq.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

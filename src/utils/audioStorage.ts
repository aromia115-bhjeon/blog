const DB_NAME = 'bhjeon-blog-audio';
const STORE_NAME = 'audio-files';
const DB_VERSION = 1;

interface StoredAudioRecord {
  id: string;
  fileName: string;
  dataUrl: string;
}

function openAudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('이 브라우저는 IndexedDB 오디오 저장소를 지원하지 않습니다.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('오디오 DB 열기 실패'));
  });
}

export async function saveAudioRecord(
  id: string,
  fileName: string,
  dataUrl: string,
): Promise<void> {
  const db = await openAudioDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put({ id, fileName, dataUrl } satisfies StoredAudioRecord);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('오디오 저장 실패'));
    };
  });
}

export async function getAudioRecord(id: string): Promise<StoredAudioRecord | null> {
  try {
    const db = await openAudioDb();
    return await new Promise<StoredAudioRecord | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(id);
      req.onsuccess = () => {
        db.close();
        resolve((req.result as StoredAudioRecord | undefined) ?? null);
      };
      req.onerror = () => {
        db.close();
        reject(req.error ?? new Error('오디오 조회 실패'));
      };
    });
  } catch {
    return null;
  }
}

export async function deleteAudioRecord(id: string): Promise<void> {
  try {
    const db = await openAudioDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(id);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error ?? new Error('오디오 삭제 실패'));
      };
    });
  } catch {
    // Ignore cleanup failures
  }
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('오디오 파일을 읽을 수 없습니다.'));
      }
    };
    reader.onerror = () => reject(new Error('오디오 파일 읽기에 실패했습니다.'));
    reader.readAsDataURL(file);
  });
}

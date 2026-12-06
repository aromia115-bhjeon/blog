import { useEffect, useState } from 'react';

export function usePersistedState<T>(
  storageKey: string,
  initialValue: T,
  normalize?: (value: T) => T,
  onStorageError?: (message: string) => void,
) {
  const [state, setState] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return normalize ? normalize(initialValue) : initialValue;
    }
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (!saved) {
        return normalize ? normalize(initialValue) : initialValue;
      }
      const parsed = JSON.parse(saved) as T;
      if (Array.isArray(initialValue) && (!Array.isArray(parsed) || parsed.length === 0)) {
        return normalize ? normalize(initialValue) : initialValue;
      }
      return normalize ? normalize(parsed) : parsed;
    } catch {
      return normalize ? normalize(initialValue) : initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state));
    } catch (err) {
      const isQuota =
        err instanceof DOMException &&
        (err.name === 'QuotaExceededError' || err.code === 22 || err.code === 1014);
      if (isQuota) {
        onStorageError?.(
          '브라우저 저장 공간(약 5MB)을 초과하여 최근 변경 사항이 저장되지 않았습니다. 일부 이미지를 삭제하거나 외부 URL을 사용해 주세요.',
        );
      } else {
        onStorageError?.('브라우저 저장소에 데이터를 저장하지 못했습니다.');
      }
    }
  }, [storageKey, state, onStorageError]);

  return [state, setState] as const;
}

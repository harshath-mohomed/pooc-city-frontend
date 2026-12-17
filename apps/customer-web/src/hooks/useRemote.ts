import { useCallback, useEffect, useRef, useState } from 'react';

type Result<T> = { key: string; data?: T; error?: string };

/**
 * Loads data when `key` changes. `loading` is true until the answer for the
 * current key has arrived. The previous data stays in `data` while that happens.
 * Call `reload()` to load again with the same key.
 */
export function useRemote<T>(key: string, load: () => Promise<T>) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);
  const loadRef = useRef(load);
  const fullKey = `${key}#${version}`;

  useEffect(() => {
    loadRef.current = load;
  });

  useEffect(() => {
    let cancelled = false;
    loadRef.current().then(
      (data) => {
        if (!cancelled) setResult({ key: fullKey, data });
      },
      (e: unknown) => {
        if (!cancelled) {
          setResult({
            key: fullKey,
            error: e instanceof Error ? e.message : 'Something went wrong.',
          });
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [fullKey]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const current = result?.key === fullKey;
  return {
    data: result?.data,
    error: current ? result.error : undefined,
    loading: !current,
    reload,
  };
}

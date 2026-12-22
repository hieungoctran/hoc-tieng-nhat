import { useCallback, useEffect, useState } from 'react';
import { loadStrokes } from '../data/kanji';

// Stroke data for the kanji screens; `retry` loads it again after a failed download.
export function useStrokes() {
  const [data, setData] = useState<Record<string, string[]> | null>(null);
  const [error, setError] = useState(false);
  const retry = useCallback(() => { setError(false); loadStrokes().then(setData, () => setError(true)); }, []);
  useEffect(() => { loadStrokes().then(setData, () => setError(true)); }, []);
  return { data, error, retry };
}

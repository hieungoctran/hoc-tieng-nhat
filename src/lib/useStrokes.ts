import { useCallback, useEffect, useState } from 'react';
import { loadStrokes } from '../data/kanji';

// Stroke data for the kanji screens; `retry` loads it again after a failed download.
export function useStrokes(withExtra: boolean) {
  const [data, setData] = useState<Record<string, string[]> | null>(null);
  const [error, setError] = useState(false);
  const retry = useCallback(() => { setError(false); loadStrokes(withExtra).then(setData, () => setError(true)); }, [withExtra]);
  useEffect(() => { loadStrokes(withExtra).then(setData, () => setError(true)); }, [withExtra]);
  return { data, error, retry };
}

import { useEffect, useState } from 'react';
import useDebounce from '@/hooks/useDebounce';
import { aiService } from '@/services/endpoints/ai.service';

export default function useAISearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const debounced = useDebounce(query, 450);

  useEffect(() => {
    if (!debounced.trim()) {
      setResults(null);
      setError('');
      return undefined;
    }
    let alive = true;
    setLoading(true);
    aiService
      .search(debounced.trim())
      .then((r) => {
        if (!alive) return;
        setResults(r);
        setError('');
      })
      .catch((err) => {
        if (!alive) return;
        setResults(null);
        setError(err.message);
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [debounced]);

  return { query, setQuery, results, loading, error };
}

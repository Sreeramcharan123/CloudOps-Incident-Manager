import { useEffect, useState } from 'react';

/**
 * Debounce rapidly changing values (such as search text) before triggering API queries.
 */
export function useDebounce(value, delayMs = 250) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}

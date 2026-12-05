import { useEffect, useState } from 'react';

// [notice, setNotice] that clears itself after a few seconds
export function useNotice() {
  const [notice, setNotice] = useState('');
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 2800);
    return () => clearTimeout(timer);
  }, [notice]);
  return [notice, setNotice];
}

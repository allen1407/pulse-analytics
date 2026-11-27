import { useEffect, useState } from 'react';

export default function useRefreshSignal() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    function handler() {
      setTick((t) => t + 1);
    }
    window.addEventListener('pulse:refresh', handler);
    return () => window.removeEventListener('pulse:refresh', handler);
  }, []);

  return tick;
}

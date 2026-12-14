import { useEffect, useState } from 'react';
import { toDateKey } from '../lib/dates.js';

/** Today's date key, refreshed if the app stays open past midnight. */
export function useToday() {
  const [today, setToday] = useState(() => toDateKey());

  useEffect(() => {
    const refresh = () => setToday(toDateKey());
    const timer = setInterval(refresh, 60_000);
    const onVisible = () => {
      if (!document.hidden) refresh();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  return today;
}

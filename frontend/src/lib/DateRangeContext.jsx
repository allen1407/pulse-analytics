import React, { createContext, useContext, useMemo, useState } from 'react';
import { toISODate } from './format';

const DateRangeContext = createContext(null);

export const PRESETS = [
  { label: 'Last 7 days', days: 7 },
  { label: 'Last 14 days', days: 14 },
  { label: 'Last 30 days', days: 30 },
  { label: 'Last 90 days', days: 90 },
];

export function DateRangeProvider({ children }) {
  const [days, setDays] = useState(7);

  const value = useMemo(() => {
    const to = new Date();
    const from = new Date(to.getTime() - (days - 1) * 24 * 60 * 60 * 1000);
    return {
      days,
      setDays,
      from,
      to,
      fromISO: toISODate(from),
      toISO: toISODate(to),
      label: PRESETS.find((p) => p.days === days)?.label || `Last ${days} days`,
    };
  }, [days]);

  return <DateRangeContext.Provider value={value}>{children}</DateRangeContext.Provider>;
}

export function useDateRange() {
  const ctx = useContext(DateRangeContext);
  if (!ctx) throw new Error('useDateRange must be used within DateRangeProvider');
  return ctx;
}

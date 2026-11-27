import React from 'react';
import { Loader2, AlertTriangle } from 'lucide-react';

export function LoadingState({ label = 'Loading data…' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2.5 rounded-xl2 border border-line bg-white px-6 py-16 text-muted">
      <Loader2 size={22} className="animate-spin text-accent" />
      <span className="text-[13px] font-medium">{label}</span>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2.5 rounded-xl2 border border-rose-200 bg-rose-50 px-6 py-12 text-center">
      <AlertTriangle size={22} className="text-rose-500" />
      <div className="text-[14px] font-semibold text-rose-700">Something went wrong</div>
      <p className="max-w-sm text-[13px] text-rose-600">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-1 rounded-lg bg-rose-600 px-4 py-2 text-[13px] font-semibold text-white hover:bg-rose-700"
        >
          Try again
        </button>
      )}
    </div>
  );
}

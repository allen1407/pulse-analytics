import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalPages, total, onChange }) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between border-t border-line px-4 py-3">
      <span className="text-[12.5px] text-muted">
        Page {page} of {totalPages} · {total} total
      </span>
      <div className="flex items-center gap-1.5">
        <button
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-line text-ink disabled:cursor-not-allowed disabled:opacity-40 enabled:hover:bg-slate-50"
        >
          <ChevronLeft size={15} />
        </button>
        <button
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-line text-ink disabled:cursor-not-allowed disabled:opacity-40 enabled:hover:bg-slate-50"
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}

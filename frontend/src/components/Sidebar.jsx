import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Activity, Users, Flame, List, Settings as SettingsIcon, Menu, X, Zap } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: Activity, end: true },
  { to: '/sessions', label: 'Sessions', icon: Users },
  { to: '/heatmaps', label: 'Heatmaps', icon: Flame },
  { to: '/events', label: 'Events', icon: List },
  { to: '/settings', label: 'Settings', icon: SettingsIcon },
];

function SidebarContent({ onNavigate }) {
  return (
    <div className="flex h-full flex-col bg-ink text-slate-200">
      <div className="flex items-center gap-2.5 px-5 py-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent">
          <Zap size={18} className="text-white" strokeWidth={2.5} />
        </div>
        <div>
          <div className="text-[15px] font-bold leading-tight text-white">Pulse Analytics</div>
          <div className="text-[11px] leading-tight text-slate-400">Behavior insights</div>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 px-3">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition-colors ${
                isActive ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
              }`
            }
          >
            <Icon size={17} strokeWidth={2} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-accent to-cyan text-sm font-semibold text-white">
            PA
          </div>
          <div className="min-w-0">
            <div className="truncate text-[13px] font-semibold text-white">Demo Workspace</div>
            <div className="truncate text-[11.5px] text-slate-400">ShopSphere project</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Sidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="hidden w-[232px] shrink-0 md:block">
        <div className="fixed inset-y-0 left-0 w-[232px]">
          <SidebarContent />
        </div>
      </div>

      <button
        onClick={() => setOpen(true)}
        className="fixed left-4 top-4 z-30 flex h-9 w-9 items-center justify-center rounded-lg bg-ink text-white shadow-card md:hidden"
        aria-label="Open menu"
      >
        <Menu size={18} />
      </button>

      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[232px]">
            <SidebarContent onNavigate={() => setOpen(false)} />
            <button
              onClick={() => setOpen(false)}
              className="absolute right-3 top-5 text-slate-400 hover:text-white"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

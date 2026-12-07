import React from 'react';
import {
  BarChart3,
  Plane,
  Hotel,
  Palmtree,
  ServerCog,
  Users,
  ShieldCheck,
} from 'lucide-react';

export type AdminTabId =
  | 'analytics'
  | 'pnr-desk'
  | 'flight-inventory'
  | 'hotel-contracts'
  | 'holiday-cms'
  | 'gds-integrations';

interface AdminSidebarProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
}

const ADMIN_TABS: { id: AdminTabId; label: string; icon: React.ElementType }[] = [
  { id: 'analytics', label: 'Revenue & OTA Overview', icon: BarChart3 },
  { id: 'pnr-desk', label: 'Live PNR & Ticketing Desk', icon: Plane },
  { id: 'flight-inventory', label: 'Airfare & Markup Rules', icon: Users },
  { id: 'hotel-contracts', label: 'Hotel Supplier Contracts', icon: Hotel },
  { id: 'holiday-cms', label: 'Holiday Package Manager', icon: Palmtree },
  { id: 'gds-integrations', label: 'GDS & API Health Status', icon: ServerCog },
];

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  onSelectTab,
}) => {
  return (
    <aside className="bg-slate-900 text-slate-200 rounded-3xl border border-slate-800 p-5 shadow-xl space-y-5">
      <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
          <ShieldCheck className="w-4 h-4" />
          <span>Agency Backoffice</span>
        </div>
        <div className="text-sm font-bold text-white">Eszes Tours GDS Command</div>
        <div className="text-[11px] text-emerald-400 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          Amadeus + Sabre + Hotelbeds Online
        </div>
      </div>

      <nav className="space-y-1.5">
        {ADMIN_TABS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition ${
                active
                  ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/30'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
};

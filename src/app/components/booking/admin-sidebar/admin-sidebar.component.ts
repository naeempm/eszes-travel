import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideAngularModule,
  BarChart3,
  Plane,
  Hotel,
  Palmtree,
  ServerCog,
  Users,
  ShieldCheck,
} from 'lucide-angular';

export type AdminTabId =
  | 'analytics'
  | 'pnr-desk'
  | 'flight-inventory'
  | 'hotel-contracts'
  | 'holiday-cms'
  | 'gds-integrations';

@Component({
  selector: 'app-admin-sidebar',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <aside class="bg-slate-900 text-slate-200 rounded-3xl border border-slate-800 p-5 shadow-xl space-y-5">
      <div class="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
        <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
          <lucide-icon [img]="ShieldCheckIcon" class="w-4 h-4"></lucide-icon>
          <span>Agency Backoffice</span>
        </div>
        <div class="text-sm font-bold text-white">Eszes Tours GDS Command</div>
        <div class="text-[11px] text-emerald-400 flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          Amadeus + Sabre + Hotelbeds Online
        </div>
      </div>

      <nav class="space-y-1.5">
        @for (item of adminTabs; track item.id) {
          <button
            type="button"
            (click)="selectTab.emit(item.id)"
            [class]="
              'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition ' +
              (activeTab === item.id
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/30'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white')
            "
          >
            <lucide-icon [img]="item.icon" class="w-4 h-4 shrink-0"></lucide-icon>
            <span>{{ item.label }}</span>
          </button>
        }
      </nav>
    </aside>
  `,
})
export class AdminSidebarComponent {
  @Input({ required: true }) activeTab: AdminTabId = 'analytics';
  @Output() selectTab = new EventEmitter<AdminTabId>();

  readonly ShieldCheckIcon = ShieldCheck;
  readonly adminTabs: { id: AdminTabId; label: string; icon: typeof BarChart3 }[] = [
    { id: 'analytics', label: 'Revenue & OTA Overview', icon: BarChart3 },
    { id: 'pnr-desk', label: 'Live PNR & Ticketing Desk', icon: Plane },
    { id: 'flight-inventory', label: 'Airfare & Markup Rules', icon: Users },
    { id: 'hotel-contracts', label: 'Hotel Supplier Contracts', icon: Hotel },
    { id: 'holiday-cms', label: 'Holiday Package Manager', icon: Palmtree },
    { id: 'gds-integrations', label: 'GDS & API Health Status', icon: ServerCog },
  ];
}

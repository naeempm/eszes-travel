import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideAngularModule,
  LayoutDashboard,
  Plane,
  Hotel,
  Palmtree,
  CalendarClock,
  History,
  XOctagon,
  Users,
  UserCog,
  KeyRound,
  LifeBuoy,
  Award,
  LogOut,
} from 'lucide-angular';
import { TravelBookingService } from '../../../services/travel-booking.service';

export type DashboardSectionId =
  | 'overview'
  | 'my-flights'
  | 'my-hotels'
  | 'my-holidays'
  | 'upcoming'
  | 'history'
  | 'cancelled'
  | 'saved-passengers'
  | 'personal-info'
  | 'change-password'
  | 'support';

@Component({
  selector: 'app-dashboard-sidebar',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <aside class="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-sm space-y-5">
      <!-- Traveler Loyalty Card (No Profile Picture) -->
      <div class="p-4 rounded-2xl bg-gradient-to-br from-slate-900 via-brand-950 to-slate-900 text-white space-y-3">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-2xl bg-white/10 border border-sky-400/40 flex items-center justify-center text-sky-300 font-serif font-bold text-lg shrink-0">
            NP
          </div>
          <div class="min-w-0">
            <h3 class="font-bold text-white text-sm truncate">
              {{ booking.user()?.name || 'Naeem pm' }}
            </h3>
            <p class="text-[11px] text-sky-300 truncate">
              {{ booking.user()?.tier || 'Your Name Platinum Skywards' }}
            </p>
          </div>
        </div>
        <div class="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
          <span class="flex items-center gap-1 text-amber-300 font-semibold">
            <lucide-icon [img]="AwardIcon" class="w-3.5 h-3.5"></lucide-icon>
            SkyPoints Balance
          </span>
          <span class="font-mono font-bold text-white">
            {{ (booking.user()?.points || 18450).toLocaleString() }} pts
          </span>
        </div>
      </div>

      <!-- Navigation Links -->
      <nav class="space-y-1">
        @for (item of sections; track item.id) {
          <button
            type="button"
            (click)="selectSection.emit(item.id)"
            [class]="
              'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition ' +
              (activeSection === item.id
                ? 'bg-brand-600 text-white shadow-md shadow-brand-600/20'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900')
            "
          >
            <lucide-icon
              [img]="item.icon"
              [class]="'w-4 h-4 ' + (activeSection === item.id ? 'text-white' : 'text-brand-600')"
            ></lucide-icon>
            <span>{{ item.label }}</span>
          </button>
        }
      </nav>

      <!-- Sign Out Inside Profile Section -->
      <div class="pt-3 border-t border-slate-200/80">
        @if (booking.user()) {
          <button
            type="button"
            (click)="booking.logoutUser()"
            class="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/80 text-xs font-bold transition"
          >
            <lucide-icon [img]="LogOutIcon" class="w-4 h-4"></lucide-icon>
            <span>Sign Out of Account</span>
          </button>
        } @else {
          <button
            type="button"
            (click)="booking.setIsAuthModalOpen(true)"
            class="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition"
          >
            <span>Sign In to Account</span>
          </button>
        }
      </div>
    </aside>
  `,
})
export class DashboardSidebarComponent {
  @Input({ required: true }) activeSection: DashboardSectionId = 'overview';
  @Output() selectSection = new EventEmitter<DashboardSectionId>();

  readonly booking = inject(TravelBookingService);
  readonly AwardIcon = Award;
  readonly LogOutIcon = LogOut;

  readonly sections: { id: DashboardSectionId; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'my-flights', label: 'My Flights', icon: Plane },
    { id: 'my-hotels', label: 'My Hotels', icon: Hotel },
    { id: 'my-holidays', label: 'My Holiday Bookings', icon: Palmtree },
    { id: 'upcoming', label: 'Upcoming Trips', icon: CalendarClock },
    { id: 'history', label: 'Booking History', icon: History },
    { id: 'cancelled', label: 'Cancelled Bookings', icon: XOctagon },
    { id: 'saved-passengers', label: 'Saved Passengers', icon: Users },
    { id: 'personal-info', label: 'Personal Information', icon: UserCog },
    { id: 'change-password', label: 'Change Password', icon: KeyRound },
    { id: 'support', label: 'Support Requests', icon: LifeBuoy },
  ];
}

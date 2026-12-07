import React from 'react';
import {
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
} from 'lucide-react';
import { useTravelBooking } from '../../context/TravelBookingContext';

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

interface DashboardSidebarProps {
  activeSection: DashboardSectionId;
  onSelectSection: (section: DashboardSectionId) => void;
}

const SECTIONS: { id: DashboardSectionId; label: string; icon: React.ElementType }[] = [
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

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({
  activeSection,
  onSelectSection,
}) => {
  const { user, logoutUser, setIsAuthModalOpen } = useTravelBooking();

  return (
    <aside className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-sm space-y-5">
      {/* Traveler Loyalty Card (No Profile Picture) */}
      <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 via-brand-950 to-slate-900 text-white space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white/10 border border-sky-400/40 flex items-center justify-center text-sky-300 font-serif font-bold text-lg shrink-0">
            NP
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-white text-sm truncate">
              {user?.name || 'Naeem pm'}
            </h3>
            <p className="text-[11px] text-sky-300 truncate">
              {user?.tier || 'Your Name Platinum Skywards'}
            </p>
          </div>
        </div>
        <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
          <span className="flex items-center gap-1 text-amber-300 font-semibold">
            <Award className="w-3.5 h-3.5" />
            SkyPoints Balance
          </span>
          <span className="font-mono font-bold text-white">
            {(user?.points || 18450).toLocaleString()} pts
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="space-y-1">
        {SECTIONS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition ${
                active
                  ? 'bg-brand-600 text-white shadow-md shadow-brand-600/20'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-brand-600'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Sign Out Inside Profile Section */}
      <div className="pt-3 border-t border-slate-200/80">
        {user ? (
          <button
            type="button"
            onClick={logoutUser}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/80 text-xs font-bold transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out of Account</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIsAuthModalOpen(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition"
          >
            <span>Sign In to Account</span>
          </button>
        )}
      </div>
    </aside>
  );
};

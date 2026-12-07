import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Globe, Briefcase, Shield } from 'lucide-react';
import { useTravelBooking, CurrencyCode } from '../../context/TravelBookingContext';
import ValeWaitlistFooter from '../ui/vale-waitlist-footer';

export const Footer: React.FC = () => {
  const navigate = useNavigate();
  const { showToast, currency, setCurrency, bookings } = useTravelBooking();

  const activeTripsCount = bookings.filter((b) => b.status !== 'Cancelled').length;

  const handleJoin = async (email: string) => {
    await new Promise((resolve) => setTimeout(resolve, 650));
    showToast(
      'Subscribed to Eszes Travel Dispatch',
      `Private airfare alerts and seasonal Europe/Kerala deals will be sent to ${email}.`,
      'success'
    );
  };

  return (
    <footer className="bg-[var(--fc-surface)] border-t border-[var(--fc-rule)] transition-colors duration-200">
      {/* Compact Utility Strip: Location, Currency Switcher, My Trips & Backoffice */}
      <div className="bg-[var(--fc-surface-hover)] border-b border-[var(--fc-rule)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-xs text-[var(--fc-ink-muted)]">
            <span className="font-semibold text-[var(--fc-ink)]">
              Eszes Plaza, MG Road, Kochi
            </span>
            <span className="hidden sm:inline opacity-40">|</span>
            <span className="hidden sm:inline tabular-nums">
              IATA #14-3-88291 · 24/7 Air Desk: +91 484 239 8800
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-[var(--fc-surface)] px-3 py-1.5 rounded-xl border border-[var(--fc-rule-strong)] text-[var(--fc-ink)]">
              <Globe className="w-3.5 h-3.5 text-[var(--fc-accent)]" />
              <span className="text-xs text-[var(--fc-ink-muted)] font-medium">Currency:</span>
              <select
                aria-label="Select Currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="bg-transparent text-xs font-bold text-[var(--fc-ink)] focus:outline-none cursor-pointer"
              >
                <option value="USD">USD ($)</option>
                <option value="INR">INR (₹)</option>
                <option value="AED">AED</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                navigate('/dashboard');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-3.5 py-1.5 rounded-xl bg-[var(--fc-surface)] hover:bg-[var(--fc-badge-bg)] border border-[var(--fc-rule-strong)] text-xs font-semibold text-[var(--fc-ink)] transition-colors duration-150 flex items-center gap-1.5 cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5 text-[var(--fc-accent)]" />
              <span className="tabular-nums">My Trips ({activeTripsCount})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                navigate('/admin');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-3.5 py-1.5 rounded-xl bg-[var(--fc-accent)] hover:bg-[var(--fc-accent-hover)] text-[var(--fc-accent-ink)] text-xs font-semibold transition-colors duration-150 flex items-center gap-1.5 cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Backoffice Admin</span>
            </button>
          </div>
        </div>
      </div>

      {/* Painted Highland Valley Waitlist Footer */}
      <ValeWaitlistFooter
        height="min(740px, 92svh)"
        brand="Eszes Tours"
        headline="First access to private airfares"
        subline="Direct GDS fare drops and seasonal Europe, Maldives & Kerala departures."
        cta="Join the private fare list"
        placeholder="you@example.com"
        submitLabel="Join"
        doneHeadline="You're on the fare list"
        doneLabel="Added"
        contactTitle="Planning a bespoke journey?"
        contactLine="24/7 concierge in Kochi & Dubai for flights, visas, and 5★ stays."
        links={[
          { label: 'Explore Flights', href: '/flights' },
          { label: 'Contact Desk', href: '/contact' },
        ]}
        accentColor="#C84B31"
        accentHoverColor="#B03E26"
        onJoin={handleJoin}
      />

      {/* Minimal Bottom Legal Strip */}
      <div className="border-t border-[var(--fc-rule)] bg-[var(--fc-surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--fc-ink-muted)]">
          <span>
            © {new Date().getFullYear()} Eszes Tours & Travels Pvt. Ltd. · Kochi, Dubai & London
          </span>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/flights" className="hover:text-[var(--fc-ink)] transition-colors">
              Flights
            </Link>
            <Link to="/hotels" className="hover:text-[var(--fc-ink)] transition-colors">
              Hotels
            </Link>
            <Link to="/holidays" className="hover:text-[var(--fc-ink)] transition-colors">
              Holidays
            </Link>
            <Link to="/services" className="hover:text-[var(--fc-ink)] transition-colors">
              Visa & Umrah
            </Link>
            <Link to="/about" className="hover:text-[var(--fc-ink)] transition-colors">
              About & Fare Rules
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

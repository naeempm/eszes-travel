import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe, Briefcase, Shield } from 'lucide-react';
import { useTravelBooking, CurrencyCode } from '../../context/TravelBookingContext';
import PushpinTearFooter from './PushpinTearFooter';

export const Footer: React.FC = () => {
  const navigate = useNavigate();
  const { showToast, currency, setCurrency, bookings, theme } = useTravelBooking();

  const activeTripsCount = bookings.filter((b) => b.status !== 'Cancelled').length;
  const isDark = theme === 'dark';

  const handleSubscribe = (email: string) => {
    showToast(
      'Subscribed to Eszes Travel Dispatch',
      `Private airfare alerts and seasonal Europe/Kerala deals will be sent to ${email}.`,
      'success'
    );
  };

  return (
    <footer className="bg-[var(--fc-surface)] border-t border-[var(--fc-rule)] transition-colors duration-200">
      {/* Compact Utility Strip: Live GDS, Currency Switcher, Trips & Backoffice */}
      <div className="bg-[var(--fc-surface-hover)] border-b border-[var(--fc-rule)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-xs text-[var(--fc-ink-muted)]">
            <span className="font-semibold text-[var(--fc-ink)]">
              Eszes Plaza, MG Road, Kochi
            </span>
            <span className="hidden sm:inline opacity-40">|</span>
            <span className="hidden sm:inline tabular-nums">
              24/7 Air Desk: +91 484 239 8800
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

      {/* Pushpin Tear Poster Footer */}
      <PushpinTearFooter
        brand="eszes."
        name="Eszes Tours & Travels"
        logoHref="/"
        socials={[
          { icon: 'plane', label: 'Flights', href: '/flights' },
          { icon: 'globe', label: 'Holidays', href: '/holidays' },
        ]}
        email="concierge@eszestours.in"
        newsletter={{
          label: 'First-class fare drops & seasonal group dates',
          placeholder: 'you@example.com',
        }}
        status={{
          label: 'Live Multi-GDS Ticketing · Kochi & Dubai',
          href: '/contact',
        }}
        mark="IATA #14-3-88291"
        timeZone="Asia/Kolkata"
        timeLabel="COK IST"
        columns={[
          {
            title: 'bookings',
            links: [
              { label: 'Flights', href: '/flights' },
              { label: 'Hotels', href: '/hotels' },
              { label: 'Holidays', href: '/holidays' },
            ],
            cta: { label: 'trips.', href: '/dashboard' },
          },
          {
            title: 'concierge',
            links: [
              { label: 'Visa & Umrah', href: '/services?tab=visa' },
              { label: 'About Us', href: '/about' },
              { label: 'Admin Desk', href: '/admin' },
            ],
            cta: { label: 'talk.', href: '/contact' },
          },
        ]}
        chat={{ label: '24/7 desk', href: '/contact' }}
        sideLinks={[
          { icon: 'shield', label: 'privacy', href: '/about' },
          { icon: 'doc', label: 'fare rules', href: '/about' },
        ]}
        copyright={`© ${new Date().getFullYear()} Eszes Tours Pvt. Ltd.`}
        credit="kochi · dubai · london"
        handle={{ label: '@eszestours', href: '/contact' }}
        sheet="#C84B31"
        paper={isDark ? '#000000' : '#F7F4EE'}
        sheetInk="#FFFFFF"
        paperInk={isDark ? '#D95B3F' : '#C84B31'}
        seed={7}
        height="min(700px, 92svh)"
        onSubscribe={handleSubscribe}
      />
    </footer>
  );
};

import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search, Plus, Minus } from 'lucide-react';
import { useTravelBooking } from '../../context/TravelBookingContext';

interface HotelSearchWidgetProps {
  onSearch?: () => void;
}

const POPULAR_HOTEL_CITIES = [
  'Dubai',
  'Zermatt',
  'Malé & Atolls',
  'Kumarakom, Kerala',
  'Singapore',
  'Santorini',
  'Paris',
  'Bali',
  'Tokyo',
];

export const HotelSearchWidget: React.FC<HotelSearchWidgetProps> = ({ onSearch }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { hotelQuery, setHotelQuery, triggerCloudTransition, showToast } =
    useTravelBooking();

  const [isGuestsOpen, setIsGuestsOpen] = useState(false);
  const guestsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (guestsRef.current && !guestsRef.current.contains(e.target as Node)) {
        setIsGuestsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const updateRooms = (delta: number) => {
    setHotelQuery((prev) => ({
      ...prev,
      rooms: Math.max(1, Math.min(8, prev.rooms + delta)),
    }));
  };

  const updateAdults = (delta: number) => {
    setHotelQuery((prev) => ({
      ...prev,
      adults: Math.max(1, Math.min(16, prev.adults + delta)),
    }));
  };

  const updateChildren = (delta: number) => {
    setHotelQuery((prev) => ({
      ...prev,
      children: Math.max(0, Math.min(8, prev.children + delta)),
    }));
  };

  const totalGuests = hotelQuery.adults + hotelQuery.children;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) onSearch();
    if (location.pathname !== '/hotels') {
      triggerCloudTransition(
        `Curating 5★ Properties in ${hotelQuery.destination || 'Global Destinations'}...`,
        () => {
          navigate('/hotels');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      );
    } else {
      showToast(
        'Hotel Inventory Updated',
        `Displaying contracted luxury rates for ${hotelQuery.destination || 'All Destinations'}.`
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-[var(--fc-surface)] text-[var(--fc-ink)] border border-[var(--fc-rule-strong)] shadow-[var(--fc-shadow)] transition-colors duration-200"
    >
      {/* Main Architectural Ledger Grid */}
      <div className="flex flex-col lg:flex-row items-stretch divide-y lg:divide-y-0 lg:divide-x divide-[var(--fc-rule)]">
        {/* Destination */}
        <label className="flex-[1.4] min-w-0 px-5 py-4 bg-transparent hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-text">
          <span className="block text-xs font-medium text-[var(--fc-ink-muted)]">
            Destination, city or resort
          </span>
          <input
            type="text"
            value={hotelQuery.destination}
            onChange={(e) =>
              setHotelQuery((prev) => ({ ...prev, destination: e.target.value }))
            }
            placeholder="Dubai, Zermatt, Maldives"
            className="mt-1.5 w-full bg-transparent font-serif font-bold text-[var(--fc-ink)] text-xl sm:text-2xl tracking-[-0.02em] placeholder-[var(--fc-ink-muted)]/60 focus:outline-none"
          />
          <span className="block text-xs text-[var(--fc-ink-muted)] mt-1 truncate">
            Direct Hotelbeds & TBO contracts
          </span>
        </label>

        {/* Check-in */}
        <label className="flex-[0.85] min-w-0 px-5 py-4 bg-transparent hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-pointer">
          <span className="block text-xs font-medium text-[var(--fc-ink-muted)]">
            Check-in
          </span>
          <input
            type="date"
            value={hotelQuery.checkIn}
            onChange={(e) =>
              setHotelQuery((prev) => ({ ...prev, checkIn: e.target.value }))
            }
            className="mt-1.5 w-full bg-transparent font-serif font-bold text-[var(--fc-ink)] text-xl sm:text-2xl tracking-[-0.02em] tabular-nums focus:outline-none cursor-pointer"
          />
          <span className="block text-xs text-[var(--fc-ink-muted)] mt-1">From 14:00</span>
        </label>

        {/* Check-out */}
        <label className="flex-[0.85] min-w-0 px-5 py-4 bg-transparent hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-pointer">
          <span className="block text-xs font-medium text-[var(--fc-ink-muted)]">
            Check-out
          </span>
          <input
            type="date"
            min={hotelQuery.checkIn}
            value={hotelQuery.checkOut}
            onChange={(e) =>
              setHotelQuery((prev) => ({ ...prev, checkOut: e.target.value }))
            }
            className="mt-1.5 w-full bg-transparent font-serif font-bold text-[var(--fc-ink)] text-xl sm:text-2xl tracking-[-0.02em] tabular-nums focus:outline-none cursor-pointer"
          />
          <span className="block text-xs text-[var(--fc-ink-muted)] mt-1">Late check-out ready</span>
        </label>

        {/* Rooms & Guests Popover */}
        <div ref={guestsRef} className="relative flex-[1.15] min-w-0">
          <button
            type="button"
            onClick={() => setIsGuestsOpen(!isGuestsOpen)}
            className="w-full h-full text-left px-5 py-4 bg-transparent hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-pointer"
          >
            <div className="text-xs font-medium text-[var(--fc-ink-muted)]">
              Rooms & guests
            </div>
            <div className="mt-1.5 font-serif font-bold text-[var(--fc-ink)] text-xl sm:text-2xl tracking-[-0.02em] tabular-nums truncate">
              {totalGuests} {totalGuests === 1 ? 'guest' : 'guests'}, {hotelQuery.rooms}{' '}
              {hotelQuery.rooms === 1 ? 'room' : 'rooms'}
            </div>
            <div className="text-xs text-[var(--fc-ink-muted)] truncate mt-1">
              {hotelQuery.adults} {hotelQuery.adults === 1 ? 'adult' : 'adults'},{' '}
              {hotelQuery.children} {hotelQuery.children === 1 ? 'child' : 'children'}
            </div>
          </button>

          {isGuestsOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 sm:w-88 bg-[var(--fc-surface-elevated)] rounded-2xl shadow-[var(--fc-shadow)] border border-[var(--fc-rule-strong)] p-5 z-50 space-y-4 text-[var(--fc-ink)]">
              <div className="flex items-center justify-between pb-2.5 border-b border-[var(--fc-rule)]">
                <div className="text-xs font-semibold text-[var(--fc-ink)]">
                  Stay party
                </div>
                <span className="text-xs text-[var(--fc-ink-muted)]">Up to 8 rooms</span>
              </div>

              <div className="space-y-3.5">
                {/* Rooms */}
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-[var(--fc-ink)]">Rooms</div>
                    <div className="text-xs text-[var(--fc-ink-muted)]">Total rooms required</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={hotelQuery.rooms <= 1}
                      onClick={() => updateRooms(-1)}
                      className="w-8 h-8 rounded-full border border-[var(--fc-rule-strong)] flex items-center justify-center text-[var(--fc-ink)] hover:bg-[var(--fc-surface-hover)] disabled:opacity-30 transition-colors cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-6 text-center font-semibold text-sm text-[var(--fc-ink)] tabular-nums">
                      {hotelQuery.rooms}
                    </span>
                    <button
                      type="button"
                      disabled={hotelQuery.rooms >= 8}
                      onClick={() => updateRooms(1)}
                      className="w-8 h-8 rounded-full border border-[var(--fc-rule-strong)] flex items-center justify-center text-[var(--fc-ink)] hover:bg-[var(--fc-surface-hover)] disabled:opacity-30 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Adults */}
                <div className="flex items-center justify-between pt-2.5 border-t border-[var(--fc-rule)]">
                  <div>
                    <div className="text-sm font-semibold text-[var(--fc-ink)]">Adults</div>
                    <div className="text-xs text-[var(--fc-ink-muted)]">12 years and older</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={hotelQuery.adults <= 1}
                      onClick={() => updateAdults(-1)}
                      className="w-8 h-8 rounded-full border border-[var(--fc-rule-strong)] flex items-center justify-center text-[var(--fc-ink)] hover:bg-[var(--fc-surface-hover)] disabled:opacity-30 transition-colors cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-6 text-center font-semibold text-sm text-[var(--fc-ink)] tabular-nums">
                      {hotelQuery.adults}
                    </span>
                    <button
                      type="button"
                      disabled={hotelQuery.adults >= 16}
                      onClick={() => updateAdults(1)}
                      className="w-8 h-8 rounded-full border border-[var(--fc-rule-strong)] flex items-center justify-center text-[var(--fc-ink)] hover:bg-[var(--fc-surface-hover)] disabled:opacity-30 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Children */}
                <div className="flex items-center justify-between pt-2.5 border-t border-[var(--fc-rule)]">
                  <div>
                    <div className="text-sm font-semibold text-[var(--fc-ink)]">Children</div>
                    <div className="text-xs text-[var(--fc-ink-muted)]">0 to 11 years</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={hotelQuery.children <= 0}
                      onClick={() => updateChildren(-1)}
                      className="w-8 h-8 rounded-full border border-[var(--fc-rule-strong)] flex items-center justify-center text-[var(--fc-ink)] hover:bg-[var(--fc-surface-hover)] disabled:opacity-30 transition-colors cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-6 text-center font-semibold text-sm text-[var(--fc-ink)] tabular-nums">
                      {hotelQuery.children}
                    </span>
                    <button
                      type="button"
                      disabled={hotelQuery.children >= 8}
                      onClick={() => updateChildren(1)}
                      className="w-8 h-8 rounded-full border border-[var(--fc-rule-strong)] flex items-center justify-center text-[var(--fc-ink)] hover:bg-[var(--fc-surface-hover)] disabled:opacity-30 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsGuestsOpen(false)}
                className="w-full py-2.5 rounded-xl bg-[var(--fc-accent)] hover:bg-[var(--fc-accent-hover)] text-[var(--fc-accent-ink)] text-xs font-semibold transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Bar: Quick Destination Filter Chips + Primary CTA */}
      <div className="px-5 py-3.5 border-t border-[var(--fc-rule)] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-[var(--fc-ink-muted)] mr-2">
            Destinations
          </span>
          {POPULAR_HOTEL_CITIES.map((city) => {
            const isSelected =
              hotelQuery.destination.toLowerCase() === city.toLowerCase();
            return (
              <button
                key={city}
                type="button"
                onClick={() =>
                  setHotelQuery((prev) => ({ ...prev, destination: city }))
                }
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--fc-ink)] text-[var(--fc-surface)]'
                    : 'bg-transparent text-[var(--fc-ink-muted)] hover:text-[var(--fc-ink)] hover:bg-[var(--fc-badge-bg)]'
                }`}
              >
                {city}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setHotelQuery((prev) => ({ ...prev, destination: '' }))}
            className="px-3 py-1.5 rounded-full text-xs font-semibold text-[var(--fc-accent)] hover:bg-[var(--fc-badge-bg)] transition-colors duration-150 cursor-pointer"
          >
            All resorts
          </button>
        </div>

        <button
          type="submit"
          className="px-7 py-3 rounded-xl bg-[var(--fc-accent)] hover:bg-[var(--fc-accent-hover)] text-[var(--fc-accent-ink)] font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors duration-150 btn-tactile shrink-0 cursor-pointer"
        >
          <Search className="w-4 h-4" />
          <span>Search hotels</span>
        </button>
      </div>
    </form>
  );
};

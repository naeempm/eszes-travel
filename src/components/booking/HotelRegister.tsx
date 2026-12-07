import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { HotelOffer } from '../../types/travel';
import { useTravelBooking } from '../../context/TravelBookingContext';

interface HotelRegisterProps {
  hotels: HotelOffer[];
}

/**
 * Concierge register: one large photograph beside a ruled list of properties.
 * Hovering, focusing or tapping a row swaps the photograph and its caption.
 */
export const HotelRegister: React.FC<HotelRegisterProps> = ({ hotels }) => {
  const navigate = useNavigate();
  const { formatPrice, setSelectedHotel } = useTravelBooking();
  const [activeId, setActiveId] = useState<string>(hotels[0]?.id ?? '');

  const active = hotels.find((h) => h.id === activeId) || hotels[0];
  if (!active) return null;

  const stayTerms = [
    active.breakfastIncluded ? 'Breakfast included' : null,
    active.freeCancellation ? 'Free cancellation' : null,
    `Check-in from ${active.checkInTime}`,
  ].filter(Boolean) as string[];

  const openHotel = (hotel: HotelOffer) => {
    setSelectedHotel(hotel);
    navigate('/hotels');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
      {/* Photograph and caption */}
      <figure className="lg:col-span-7 lg:sticky lg:top-24 min-w-0">
        <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[var(--fc-surface-hover)]">
          {hotels.map((hotel, i) => (
            <img
              key={hotel.id}
              src={hotel.images[0]}
              alt={hotel.name}
              loading={i === 0 ? 'eager' : 'lazy'}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ease-out motion-reduce:transition-none ${
                hotel.id === active.id ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}
        </div>

        <figcaption className="mt-6 grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] gap-x-8 gap-y-5 items-end">
          <div className="min-w-0">
            <p className="text-sm text-[var(--fc-ink-muted)]">
              {active.propertyType} in {active.location}
            </p>
            <h3 className="mt-1 font-serif text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[var(--fc-ink)] leading-tight [overflow-wrap:break-word]">
              {active.name}
            </h3>
            <p className="mt-3 text-base text-[var(--fc-ink-muted)] leading-relaxed max-w-[60ch] line-clamp-3">
              {active.description}
            </p>
            <p className="mt-3 text-sm text-[var(--fc-ink)]">
              {stayTerms.join(', ')}
            </p>
          </div>

          <div className="sm:text-right">
            <p className="text-sm text-[var(--fc-ink-muted)]">From, per night</p>
            <p className="font-serif text-4xl font-bold tracking-[-0.03em] text-[var(--fc-ink)] tabular-nums leading-none mt-1">
              {formatPrice(active.pricePerNight)}
            </p>
            <button
              type="button"
              onClick={() => openHotel(active)}
              className="mt-4 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--fc-accent)] hover:bg-[var(--fc-accent-hover)] text-[var(--fc-accent-ink)] text-sm font-semibold transition-colors duration-150 btn-tactile cursor-pointer"
            >
              <span>View rooms</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </figcaption>
      </figure>

      {/* Ruled register */}
      <ul className="lg:col-span-5 border-t border-[var(--fc-rule-strong)]" aria-label="Featured hotels">
        {hotels.map((hotel) => {
          const isActive = hotel.id === active.id;
          return (
            <li key={hotel.id} className="border-b border-[var(--fc-rule)]">
              <button
                type="button"
                aria-pressed={isActive}
                onMouseEnter={() => setActiveId(hotel.id)}
                onFocus={() => setActiveId(hotel.id)}
                onClick={() => setActiveId(hotel.id)}
                className={`w-full text-left px-4 py-5 grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-[var(--fc-badge-bg)]'
                    : 'hover:bg-[var(--fc-badge-bg)]'
                }`}
              >
                <span className="min-w-0">
                  <span
                    className={`block font-serif text-xl sm:text-2xl font-bold tracking-[-0.01em] leading-snug truncate transition-colors duration-150 ${
                      isActive ? 'text-[var(--fc-ink)]' : 'text-[var(--fc-ink-muted)]'
                    }`}
                  >
                    {hotel.name}
                  </span>
                  <span className="block mt-1 text-sm text-[var(--fc-ink-muted)] truncate">
                    {hotel.city}, {hotel.country}. Rated {hotel.guestRating} by{' '}
                    {hotel.reviewCount.toLocaleString()} guests
                  </span>
                </span>
                <span className="text-base font-semibold text-[var(--fc-ink)] tabular-nums whitespace-nowrap">
                  {formatPrice(hotel.pricePerNight)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

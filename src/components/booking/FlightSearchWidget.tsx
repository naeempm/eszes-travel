import React, { useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeftRight,
  Search,
  Plus,
  Trash2,
  Check,
} from 'lucide-react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useTravelBooking } from '../../context/TravelBookingContext';
import { TripType, SpecialFareType } from '../../types/travel';
import { AirportAutocomplete } from './AirportAutocomplete';
import { PassengerSelector } from './PassengerSelector';
import { DateRangePicker } from './DateRangePicker';
import RubberSegment from '../common/RubberSegment';

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface FlightSearchWidgetProps {
  onSearch?: () => void;
  compact?: boolean;
}

const SPECIAL_FARES: { id: SpecialFareType; label: string }[] = [
  { id: 'Regular', label: 'Regular' },
  { id: 'Armed Forces', label: 'Armed forces' },
  { id: 'Senior Citizen', label: 'Senior citizen' },
  { id: 'Student', label: 'Student' },
  { id: 'Corporate', label: 'Corporate' },
];

export const FlightSearchWidget: React.FC<FlightSearchWidgetProps> = ({
  onSearch,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    flightQuery,
    setFlightQuery,
    triggerCloudTransition,
    showToast,
    theme,
  } = useTravelBooking();

  const formRef = useRef<HTMLFormElement>(null);

  useGSAP(
    () => {
      if (!formRef.current) return;

      // Single authored entrance & subtle ScrollTrigger elevation shift
      gsap.fromTo(
        formRef.current,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          ease: 'expo.out',
          clearProps: 'transform',
        }
      );

      ScrollTrigger.create({
        trigger: formRef.current,
        start: 'top bottom',
        end: 'bottom top',
        onEnter: () => {
          gsap.to(formRef.current, {
            y: 0,
            duration: 0.4,
            ease: 'expo.out',
            overwrite: 'auto',
          });
        },
      });
    },
    { scope: formRef }
  );

  const handleSwapAirports = () => {
    setFlightQuery((prev) => ({
      ...prev,
      origin: prev.destination,
      destination: prev.origin,
    }));
  };

  const handleTripTypeChange = (tripType: TripType) => {
    setFlightQuery((prev) => ({ ...prev, tripType }));
  };

  const handleAddMultiCityLeg = () => {
    if (flightQuery.multiCityLegs.length >= 4) {
      showToast(
        'Maximum 4 sectors',
        'Multi-city search supports up to 4 flight sectors.',
        'info'
      );
      return;
    }
    const lastLeg =
      flightQuery.multiCityLegs[flightQuery.multiCityLegs.length - 1];
    setFlightQuery((prev) => ({
      ...prev,
      multiCityLegs: [
        ...prev.multiCityLegs,
        {
          id: `leg-${Date.now()}`,
          origin: lastLeg ? lastLeg.destination : 'DXB',
          destination: 'LHR',
          departureDate: '2026-12-03',
        },
      ],
    }));
  };

  const handleRemoveMultiCityLeg = (id: string) => {
    if (flightQuery.multiCityLegs.length <= 2) return;
    setFlightQuery((prev) => ({
      ...prev,
      multiCityLegs: prev.multiCityLegs.filter((l) => l.id !== id),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      flightQuery.origin === flightQuery.destination &&
      flightQuery.tripType !== 'multi-city'
    ) {
      showToast(
        'Identical route',
        'Origin and destination airports must be different.',
        'error'
      );
      return;
    }
    if (onSearch) {
      onSearch();
    }
    if (location.pathname !== '/flights') {
      triggerCloudTransition(
        `Searching flights (${flightQuery.origin} to ${flightQuery.destination})`,
        () => {
          navigate('/flights');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      );
    } else {
      showToast(
        'Schedules updated',
        `Showing flights from ${flightQuery.origin} to ${flightQuery.destination} (${flightQuery.cabinClass}).`
      );
    }
  };

  const isDark = theme === 'dark';

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="rounded-2xl bg-[var(--fc-surface)] text-[var(--fc-ink)] border border-[var(--fc-rule-strong)] shadow-[var(--fc-shadow)] transition-colors duration-200"
    >
      {/* Top Bar: Trip Type RubberSegment & Direct Toggle */}
      <div className="px-5 py-3.5 border-b border-[var(--fc-rule)] flex flex-wrap items-center justify-between gap-3">
        <RubberSegment
          items={[
            { value: 'round-trip', label: 'Round trip' },
            { value: 'one-way', label: 'One way' },
            { value: 'multi-city', label: 'Multi-city' },
          ]}
          value={flightQuery.tripType}
          onChange={(val) => handleTripTypeChange(val as TripType)}
          trackColor={
            isDark ? 'rgba(245, 242, 235, 0.08)' : 'rgba(20, 19, 17, 0.07)'
          }
          thumbColor={isDark ? '#F5F2EB' : '#141311'}
          textColor={isDark ? '#F5F2EB' : '#141311'}
          activeTextColor={isDark ? '#151412' : '#F7F4EE'}
          size="sm"
          radius={999}
          inset={3}
          equalSlots={false}
          stretch={90}
          squash={3}
          speed={1}
          glide={70}
          draggable
          aria-label="Trip type"
        />

        <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--fc-ink)] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={!!flightQuery.directOnly}
            onChange={(e) =>
              setFlightQuery((prev) => ({
                ...prev,
                directOnly: e.target.checked,
              }))
            }
            className="sr-only peer"
          />
          <span className="w-4 h-4 rounded border border-[var(--fc-rule-strong)] bg-[var(--fc-badge-bg)] peer-checked:bg-[var(--fc-ink)] peer-checked:border-[var(--fc-ink)] flex items-center justify-center transition-colors duration-150">
            {flightQuery.directOnly && (
              <Check className="w-3 h-3 text-[var(--fc-surface)] stroke-[3]" />
            )}
          </span>
          <span>Direct flights only</span>
        </label>
      </div>

      {/* Main Architectural Timetable Grid (Single Surface, 1px Hairline Rules, No Nested Boxes) */}
      {flightQuery.tripType !== 'multi-city' ? (
        <div className="flex flex-col lg:flex-row items-stretch divide-y lg:divide-y-0 lg:divide-x divide-[var(--fc-rule)]">
          {/* Origin + Architectural Swap + Destination */}
          <div className="relative flex flex-col sm:flex-row items-stretch divide-y sm:divide-y-0 sm:divide-x divide-[var(--fc-rule)] flex-[1.5]">
            <AirportAutocomplete
              label="From"
              type="origin"
              value={flightQuery.origin}
              excludeCode={flightQuery.destination}
              onChange={(code) =>
                setFlightQuery((prev) => ({ ...prev, origin: code }))
              }
            />

            <button
              type="button"
              onClick={handleSwapAirports}
              className="self-center sm:absolute sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 z-10 my-1 sm:my-0 w-8 h-8 rounded-full bg-[var(--fc-surface)] hover:bg-[var(--fc-surface-hover)] border border-[var(--fc-rule-strong)] text-[var(--fc-ink)] flex items-center justify-center shadow-sm transition-transform duration-200 hover:rotate-180 active:scale-95 cursor-pointer"
              title="Swap origin and destination"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
            </button>

            <AirportAutocomplete
              label="To"
              type="destination"
              value={flightQuery.destination}
              excludeCode={flightQuery.origin}
              onChange={(code) =>
                setFlightQuery((prev) => ({ ...prev, destination: code }))
              }
            />
          </div>

          {/* Dates */}
          <DateRangePicker
            departureDate={flightQuery.departureDate}
            returnDate={flightQuery.returnDate}
            isRoundTrip={flightQuery.tripType === 'round-trip'}
            onChangeDeparture={(date) =>
              setFlightQuery((prev) => ({ ...prev, departureDate: date }))
            }
            onChangeReturn={(date) =>
              setFlightQuery((prev) => ({ ...prev, returnDate: date }))
            }
          />

          {/* Passengers & Cabin */}
          <PassengerSelector
            passengers={flightQuery.passengers}
            cabinClass={flightQuery.cabinClass}
            onChangePassengers={(passengers) =>
              setFlightQuery((prev) => ({ ...prev, passengers }))
            }
            onChangeCabin={(cabinClass) =>
              setFlightQuery((prev) => ({ ...prev, cabinClass }))
            }
          />
        </div>
      ) : (
        /* Multi-City Ledger Rows */
        <div className="divide-y divide-[var(--fc-rule)]">
          {flightQuery.multiCityLegs.map((leg, idx) => (
            <div
              key={leg.id}
              className="grid grid-cols-1 md:grid-cols-12 items-stretch divide-y md:divide-y-0 md:divide-x divide-[var(--fc-rule)]"
            >
              <div className="md:col-span-1 flex items-center px-5 py-3 text-xs font-semibold text-[var(--fc-ink-muted)]">
                Leg {idx + 1}
              </div>
              <div className="md:col-span-4">
                <AirportAutocomplete
                  label="From"
                  type="origin"
                  value={leg.origin}
                  onChange={(code) =>
                    setFlightQuery((prev) => ({
                      ...prev,
                      multiCityLegs: prev.multiCityLegs.map((l) =>
                        l.id === leg.id ? { ...l, origin: code } : l
                      ),
                    }))
                  }
                />
              </div>
              <div className="md:col-span-4">
                <AirportAutocomplete
                  label="To"
                  type="destination"
                  value={leg.destination}
                  onChange={(code) =>
                    setFlightQuery((prev) => ({
                      ...prev,
                      multiCityLegs: prev.multiCityLegs.map((l) =>
                        l.id === leg.id ? { ...l, destination: code } : l
                      ),
                    }))
                  }
                />
              </div>
              <div className="md:col-span-2">
                <label className="block h-full px-5 py-4 hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-pointer">
                  <span className="block text-xs font-medium text-[var(--fc-ink-muted)]">
                    Departure
                  </span>
                  <input
                    type="date"
                    value={leg.departureDate}
                    onChange={(e) =>
                      setFlightQuery((prev) => ({
                        ...prev,
                        multiCityLegs: prev.multiCityLegs.map((l) =>
                          l.id === leg.id
                            ? { ...l, departureDate: e.target.value }
                            : l
                        ),
                      }))
                    }
                    className="mt-1.5 w-full bg-transparent font-serif text-lg font-bold text-[var(--fc-ink)] tabular-nums focus:outline-none cursor-pointer"
                  />
                </label>
              </div>
              <div className="md:col-span-1 flex items-center justify-center p-3">
                {flightQuery.multiCityLegs.length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveMultiCityLeg(leg.id)}
                    className="p-2 rounded-lg text-[var(--fc-ink-muted)] hover:text-[var(--fc-accent)] hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-pointer"
                    title="Remove sector"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
            <button
              type="button"
              onClick={handleAddMultiCityLeg}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--fc-ink)] hover:text-[var(--fc-accent)] py-2 transition-colors duration-150 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add flight sector</span>
            </button>

            <div className="w-full sm:w-64 border border-[var(--fc-rule)] rounded-xl overflow-hidden">
              <PassengerSelector
                passengers={flightQuery.passengers}
                cabinClass={flightQuery.cabinClass}
                onChangePassengers={(passengers) =>
                  setFlightQuery((prev) => ({ ...prev, passengers }))
                }
                onChangeCabin={(cabinClass) =>
                  setFlightQuery((prev) => ({ ...prev, cabinClass }))
                }
              />
            </div>
          </div>
        </div>
      )}

      {/* Bottom Bar: Fare Type Selector + Primary Action */}
      <div className="px-5 py-3.5 border-t border-[var(--fc-rule)] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-[var(--fc-ink-muted)] mr-2">
            Fare type
          </span>
          {SPECIAL_FARES.map((sf) => {
            const active = flightQuery.specialFare === sf.id;
            return (
              <button
                key={sf.id}
                type="button"
                onClick={() =>
                  setFlightQuery((prev) => ({ ...prev, specialFare: sf.id }))
                }
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                  active
                    ? 'bg-[var(--fc-ink)] text-[var(--fc-surface)]'
                    : 'bg-transparent text-[var(--fc-ink-muted)] hover:text-[var(--fc-ink)] hover:bg-[var(--fc-badge-bg)]'
                }`}
              >
                {sf.label}
              </button>
            );
          })}
        </div>

        <button
          type="submit"
          className="px-7 py-3 rounded-xl bg-[var(--fc-accent)] hover:bg-[var(--fc-accent-hover)] text-[var(--fc-accent-ink)] font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors duration-150 btn-tactile shrink-0 cursor-pointer"
        >
          <Search className="w-4 h-4" />
          <span>Search flights</span>
        </button>
      </div>
    </form>
  );
};

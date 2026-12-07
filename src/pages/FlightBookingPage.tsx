import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plane,
  ArrowUpDown,
  ShieldCheck,
  Luggage,
  Clock,
  CheckCircle2,
  Sparkles,
  Server,
} from 'lucide-react';
import { FlightSearchWidget } from '../components/booking/FlightSearchWidget';
import { FlightResultCard } from '../components/booking/FlightResultCard';
import { FlightFilters, FlightFilterState } from '../components/booking/FlightFilters';
import { Modal } from '../components/common/Modal';
import { HorizonCloudDivider } from '../components/animations/CloudTransitionOverlay';
import { useTravelBooking } from '../context/TravelBookingContext';
import { gdsFlightService } from '../services/api/travelApiService';
import { FlightOffer, FareOption } from '../types/travel';

type SortOption = 'recommended' | 'cheapest' | 'fastest';

export const FlightBookingPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    flightQuery,
    setSelectedFlight,
    setSelectedFareOption,
    formatPrice,
    triggerCloudTransition,
  } = useTravelBooking();

  const [offers, setOffers] = useState<FlightOffer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortBy, setSortBy] = useState<SortOption>('recommended');
  const [detailModalFlight, setDetailModalFlight] = useState<FlightOffer | null>(null);

  const [filters, setFilters] = useState<FlightFilterState>({
    maxPrice: 2500,
    stops: [],
    airlines: [],
    departureSlots: [],
    refundableOnly: false,
  });

  const loadFlights = async () => {
    setIsLoading(true);
    const response = await gdsFlightService.searchFlights(flightQuery);
    setOffers(response.offers);
    setIsLoading(false);
  };

  useEffect(() => {
    loadFlights();
  }, [
    flightQuery.origin,
    flightQuery.destination,
    flightQuery.cabinClass,
    flightQuery.specialFare,
    flightQuery.directOnly,
  ]);

  const availableAirlines = useMemo(() => {
    return Array.from(new Set(offers.map((o) => o.airline)));
  }, [offers]);

  const getSlotForTime = (timeStr: string) => {
    const hour = parseInt(timeStr.split(':')[0], 10);
    if (hour < 6) return 'night';
    if (hour < 12) return 'morning';
    if (hour < 18) return 'afternoon';
    return 'evening';
  };

  const filteredAndSortedOffers = useMemo(() => {
    const filtered = offers.filter((flight) => {
      if (flight.totalPrice > filters.maxPrice) return false;
      if (filters.refundableOnly && !flight.refundable) return false;
      if (filters.stops.length > 0 && !filters.stops.includes(flight.stops)) return false;
      if (filters.airlines.length > 0 && !filters.airlines.includes(flight.airline))
        return false;
      if (filters.departureSlots.length > 0) {
        const slot = getSlotForTime(flight.departureTime);
        if (!filters.departureSlots.includes(slot)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'cheapest') return a.totalPrice - b.totalPrice;
      if (sortBy === 'fastest') return a.durationMinutes - b.durationMinutes;
      return b.recommendedScore - a.recommendedScore;
    });
  }, [offers, filters, sortBy]);

  const handleSelectFlight = (flight: FlightOffer, fareOption: FareOption) => {
    setSelectedFlight(flight);
    setSelectedFareOption(fareOption);
    triggerCloudTransition(
      `Locking ${flight.airline} (${flight.flightNumber}) Seat Inventory...`,
      () => {
        navigate('/checkout');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    );
  };

  const resetFilters = () => {
    setFilters({
      maxPrice: 2500,
      stops: [],
      airlines: [],
      departureSlots: [],
      refundableOnly: false,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header Banner */}
      <section className="relative bg-[var(--fc-surface-hover)] text-[var(--fc-ink)] border-b border-[var(--fc-rule)] pt-28 pb-14 overflow-hidden transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--fc-badge-bg)] border border-[var(--fc-rule)] text-xs font-semibold text-[var(--fc-accent)] mb-2">
                <Server className="w-3.5 h-3.5" />
                <span>Multi-GDS Aggregator: Amadeus • Sabre • Travelport Simulation</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-5xl font-bold">
                International & Domestic Flight Booking Engine
              </h1>
            </div>
            <div className="text-right hidden sm:block">
              <div className="text-xs text-slate-400">Active Sector</div>
              <div className="text-xl font-bold text-[var(--fc-accent)]">
                {flightQuery.origin} → {flightQuery.destination} ({flightQuery.cabinClass})
              </div>
            </div>
          </div>

          <FlightSearchWidget onSearch={loadFlights} />
        </div>

        <div className="absolute bottom-0 inset-x-0 z-10 pointer-events-none">
          <HorizonCloudDivider />
        </div>
      </section>

      {/* Main Results Workspace */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Filters Sidebar */}
          <div className="lg:col-span-3">
            <FlightFilters
              filters={filters}
              setFilters={setFilters}
              availableAirlines={availableAirlines}
              onReset={resetFilters}
            />
          </div>

          {/* Right Results Column */}
          <div className="lg:col-span-9 space-y-5">
            {/* Sorting & Inventory Status Bar */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
              <div className="text-sm font-bold text-slate-800">
                Showing{' '}
                <span className="text-brand-600">{filteredAndSortedOffers.length}</span>{' '}
                verified flights for{' '}
                <span className="underline decoration-brand-400">
                  {flightQuery.origin} to {flightQuery.destination}
                </span>
                {flightQuery.specialFare !== 'Regular' && (
                  <span className="ml-2 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs">
                    {flightQuery.specialFare} Fare Applied
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-400 flex items-center gap-1 mr-1">
                  <ArrowUpDown className="w-3.5 h-3.5" /> Sort:
                </span>
                {(
                  [
                    {
                      id: 'recommended',
                      label: 'Recommended',
                      sub: 'Best Score',
                    },
                    {
                      id: 'cheapest',
                      label: 'Cheapest First',
                      sub: filteredAndSortedOffers[0]
                        ? `From ${formatPrice(
                            Math.min(...offers.map((o) => o.totalPrice))
                          )}`
                        : '',
                    },
                    {
                      id: 'fastest',
                      label: 'Fastest',
                      sub: 'Shortest Duration',
                    },
                  ] as { id: SortOption; label: string; sub: string }[]
                ).map((tab) => {
                  const active = sortBy === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSortBy(tab.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                        active
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Flight Cards List */}
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-48 rounded-3xl bg-white border border-slate-200 p-6 animate-pulse flex flex-col justify-between"
                  >
                    <div className="h-5 w-48 bg-slate-200 rounded" />
                    <div className="h-12 w-full bg-slate-100 rounded-xl" />
                    <div className="h-4 w-64 bg-slate-200 rounded" />
                  </div>
                ))}
              </div>
            ) : filteredAndSortedOffers.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4">
                <Plane className="w-12 h-12 text-brand-600 mx-auto" />
                <h3 className="font-serif text-2xl font-bold text-slate-900">
                  No Flights Match Your Current Filter Rules
                </h3>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  Try increasing the maximum price slider or clearing airline and time-of-day filters.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-6 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-bold"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredAndSortedOffers.map((flight) => (
                  <FlightResultCard
                    key={flight.id}
                    flight={flight}
                    onSelectFlight={handleSelectFlight}
                    onViewDetails={(f) => setDetailModalFlight(f)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Flight Details & Fare Breakdown Modal */}
      {detailModalFlight && (
        <Modal
          isOpen={!!detailModalFlight}
          onClose={() => setDetailModalFlight(null)}
          title={`${detailModalFlight.airline} (${detailModalFlight.flightNumber}) — Sector & Fare Breakdown`}
          subtitle={`${detailModalFlight.originCity} (${detailModalFlight.origin}) → ${detailModalFlight.destinationCity} (${detailModalFlight.destination}) • ${detailModalFlight.aircraft}`}
          maxWidth="2xl"
        >
          <div className="space-y-6">
            {/* Flight Segment Card */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>GDS Provider: {detailModalFlight.gdsProvider}</span>
                <span>On-Time Reliability: {detailModalFlight.onTimeRating}%</span>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-extrabold text-slate-900">
                    {detailModalFlight.departureTime}
                  </div>
                  <div className="text-sm font-bold text-slate-700">
                    {detailModalFlight.originCity} ({detailModalFlight.origin})
                  </div>
                  <div className="text-xs text-slate-500">
                    Terminal {detailModalFlight.originTerminal}
                  </div>
                </div>

                <div className="text-center px-4">
                  <div className="text-xs font-bold text-brand-600 flex items-center justify-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {detailModalFlight.duration}
                  </div>
                  <div className="my-1 h-0.5 w-28 bg-slate-300 mx-auto" />
                  <div className="text-[11px] text-slate-500">
                    {detailModalFlight.stops === 0
                      ? 'Non-Stop Direct'
                      : detailModalFlight.layoverDuration}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-2xl font-extrabold text-slate-900">
                    {detailModalFlight.arrivalTime}
                  </div>
                  <div className="text-sm font-bold text-slate-700">
                    {detailModalFlight.destinationCity} ({detailModalFlight.destination})
                  </div>
                  <div className="text-xs text-slate-500">
                    Terminal {detailModalFlight.destinationTerminal}
                  </div>
                </div>
              </div>
            </div>

            {/* Baggage & Amenities */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl border border-slate-200 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Luggage className="w-4 h-4 text-brand-600" />
                  Baggage Allowance
                </div>
                <p className="text-sm font-semibold text-slate-800">
                  Cabin Bag: {detailModalFlight.baggage.cabin}
                </p>
                <p className="text-sm font-semibold text-slate-800">
                  Checked Bag: {detailModalFlight.baggage.checkIn}
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-brand-600" />
                  In-Flight Amenities
                </div>
                <ul className="space-y-1 text-xs text-slate-700">
                  {detailModalFlight.amenities.map((am) => (
                    <li key={am} className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{am}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Itemized Fare & Tax Breakdown */}
            <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-sky-400">
                Per-Passenger Fare & Tax Breakdown
              </div>
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-300">
                  <span>Base Airline Tariff</span>
                  <span>{formatPrice(detailModalFlight.baseFare)}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Airport UDF, PSF & Fuel Surcharge (YQ/YR)</span>
                  <span>{formatPrice(detailModalFlight.taxesAndFees)}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>IATA GDS Ticketing Fee</span>
                  <span>{formatPrice(detailModalFlight.serviceCharge)}</span>
                </div>
                <div className="pt-2 border-t border-slate-700 flex justify-between font-bold text-lg text-white">
                  <span>Total Per Traveler</span>
                  <span>{formatPrice(detailModalFlight.totalPrice)}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDetailModalFlight(null)}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const fl = detailModalFlight;
                  setDetailModalFlight(null);
                  handleSelectFlight(fl, fl.fareOptions[0]);
                }}
                className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Proceed to Passenger Checkout</span>
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

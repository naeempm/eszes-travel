import React, { useState } from 'react';
import {
  Plane,
  ChevronDown,
  ChevronUp,
  Check,
} from 'lucide-react';
import { FlightOffer, FareOption } from '../../types/travel';
import { useTravelBooking } from '../../context/TravelBookingContext';

interface FlightResultCardProps {
  flight: FlightOffer;
  onSelectFlight: (flight: FlightOffer, fareOption: FareOption) => void;
  onViewDetails: (flight: FlightOffer) => void;
}

export const FlightResultCard: React.FC<FlightResultCardProps> = ({
  flight,
  onSelectFlight,
  onViewDetails,
}) => {
  const { formatPrice, flightQuery } = useTravelBooking();
  const [showFares, setShowFares] = useState(false);
  const [chosenFare, setChosenFare] = useState<FareOption>(flight.fareOptions[0]);

  const totalPax =
    flightQuery.passengers.adults +
    flightQuery.passengers.children +
    flightQuery.passengers.infants;

  const unitTotal = flight.totalPrice + chosenFare.priceDelta;
  const grandTotal = unitTotal * Math.max(1, totalPax);

  return (
    <article className="rounded-2xl bg-[var(--fc-surface)] text-[var(--fc-ink)] border border-[var(--fc-rule-strong)] shadow-[var(--fc-shadow)] overflow-hidden transition-colors duration-200">
      {/* Main Architectural Boarding-Pass Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left 8 Columns: Flight Ledger */}
        <div className="lg:col-span-8 p-6 sm:p-7 flex flex-col justify-between gap-6">
          {/* Header: Airline & Aircraft Metadata */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--fc-rule)]">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-xs tracking-tight shrink-0"
                style={{ backgroundColor: flight.airlineColor }}
              >
                {flight.airlineCode}
              </div>
              <div>
                <h3 className="font-semibold text-[var(--fc-ink)] text-base leading-tight">
                  {flight.airline}
                </h3>
                <p className="text-xs text-[var(--fc-ink-muted)] mt-0.5 tabular-nums">
                  Flight {flight.flightNumber}, {flight.aircraft} ({flight.cabinClass})
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-3 py-1 rounded-full bg-[var(--fc-badge-bg)] border border-[var(--fc-rule)] text-[var(--fc-ink)] font-medium">
                {flight.stops === 0
                  ? 'Direct flight'
                  : `${flight.stops} stop (${flight.stopCities.join(', ')})`}
              </span>
              <span className="px-3 py-1 rounded-full bg-[var(--fc-badge-bg)] border border-[var(--fc-rule)] text-[var(--fc-ink-muted)] tabular-nums">
                {flight.seatsLeft} seats remaining
              </span>
            </div>
          </div>

          {/* Center: Monumental Origin -> Destination Timetable */}
          <div className="grid grid-cols-1 sm:grid-cols-11 items-center gap-4 py-1">
            {/* Departure */}
            <div className="sm:col-span-4 text-left">
              <div className="text-xs font-medium text-[var(--fc-ink-muted)]">
                Departure ({flight.originTerminal})
              </div>
              <div className="mt-1 flex items-baseline gap-2.5">
                <span className="font-serif text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-[var(--fc-ink)] tabular-nums leading-none">
                  {flight.origin}
                </span>
                <span className="text-lg font-semibold text-[var(--fc-ink)] tabular-nums">
                  {flight.departureTime}
                </span>
              </div>
              <div className="text-xs text-[var(--fc-ink-muted)] mt-1">
                {flight.originCity}
              </div>
            </div>

            {/* Flight Arc */}
            <div className="sm:col-span-3 flex flex-col items-center justify-center px-2">
              <div className="text-xs font-medium text-[var(--fc-ink-muted)] tabular-nums mb-2">
                {flight.duration}
              </div>
              <div className="relative w-full flex items-center">
                <div className="h-[1px] w-full bg-[var(--fc-rule-strong)]" />
                <Plane className="w-4 h-4 text-[var(--fc-accent)] mx-2 shrink-0 rotate-45" />
                <div className="h-[1px] w-full bg-[var(--fc-rule-strong)]" />
              </div>
              <div className="text-xs text-[var(--fc-ink-muted)] mt-2 text-center">
                {flight.layoverDuration ? flight.layoverDuration : 'Non-stop sector'}
              </div>
            </div>

            {/* Arrival */}
            <div className="sm:col-span-4 sm:text-right">
              <div className="text-xs font-medium text-[var(--fc-ink-muted)]">
                Arrival ({flight.destinationTerminal})
              </div>
              <div className="mt-1 flex items-baseline sm:justify-end gap-2.5">
                <span className="font-serif text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-[var(--fc-ink)] tabular-nums leading-none">
                  {flight.destination}
                </span>
                <span className="text-lg font-semibold text-[var(--fc-ink)] tabular-nums">
                  {flight.arrivalTime}
                </span>
              </div>
              <div className="text-xs text-[var(--fc-ink-muted)] mt-1">
                {flight.destinationCity}
              </div>
            </div>
          </div>

          {/* Footer Metadata Row */}
          <div className="pt-4 border-t border-[var(--fc-rule)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--fc-ink-muted)]">
            <div className="flex flex-wrap items-center gap-4">
              <span>
                Cabin bag: <strong className="text-[var(--fc-ink)]">{chosenFare.cabinBag}</strong>
              </span>
              <span>
                Check-in: <strong className="text-[var(--fc-ink)]">{chosenFare.checkInBag}</strong>
              </span>
              <span>
                Cancellation: <strong className="text-[var(--fc-ink)]">{chosenFare.cancellationFee}</strong>
              </span>
            </div>

            <button
              type="button"
              onClick={() => onViewDetails(flight)}
              className="text-xs font-semibold text-[var(--fc-ink)] underline underline-offset-4 hover:text-[var(--fc-accent)] transition-colors duration-150 cursor-pointer"
            >
              View tax & schedule breakdown
            </button>
          </div>
        </div>

        {/* Right 4 Columns: Perforated Boarding Stub */}
        <div className="lg:col-span-4 relative border-t lg:border-t-0 lg:border-l border-dashed border-[var(--fc-rule-strong)] p-6 sm:p-7 flex flex-col justify-between gap-5 bg-[var(--fc-badge-bg)]">
          {/* Top & Bottom Perforation Notches on Desktop */}
          <span
            aria-hidden="true"
            className="hidden lg:block absolute -top-2.5 -left-2.5 w-5 h-5 rounded-full bg-slate-50 dark:bg-slate-950 border border-[var(--fc-rule-strong)]"
          />
          <span
            aria-hidden="true"
            className="hidden lg:block absolute -bottom-2.5 -left-2.5 w-5 h-5 rounded-full bg-slate-50 dark:bg-slate-950 border border-[var(--fc-rule-strong)]"
          />

          <div>
            <div className="text-xs font-medium text-[var(--fc-ink-muted)]">
              {chosenFare.name} fare per passenger
            </div>
            <div className="mt-1 font-serif text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-[var(--fc-ink)] tabular-nums leading-none">
              {formatPrice(unitTotal)}
            </div>
            <div className="text-xs text-[var(--fc-ink-muted)] mt-2 tabular-nums">
              Total {formatPrice(grandTotal)} for {totalPax}{' '}
              {totalPax === 1 ? 'passenger' : 'passengers'}, taxes included
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => onSelectFlight(flight, chosenFare)}
              className="w-full py-3 px-5 rounded-xl bg-[var(--fc-accent)] hover:bg-[var(--fc-accent-hover)] text-[var(--fc-accent-ink)] text-sm font-semibold transition-colors duration-150 btn-tactile cursor-pointer"
            >
              Select flight
            </button>

            <button
              type="button"
              onClick={() => setShowFares(!showFares)}
              className="w-full py-2.5 px-4 rounded-xl border border-[var(--fc-rule-strong)] hover:bg-[var(--fc-surface-hover)] text-xs font-semibold text-[var(--fc-ink)] flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer"
            >
              <span>Compare {flight.fareOptions.length} fare tiers</span>
              {showFares ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Fare Tiers Ledger (Divided by 1px Hairlines, No Nested Boxes) */}
      {showFares && (
        <div className="border-t border-[var(--fc-rule-strong)] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--fc-rule)] bg-[var(--fc-surface)]">
          {flight.fareOptions.map((option) => {
            const isSelected = chosenFare.id === option.id;
            const optionPrice = flight.totalPrice + option.priceDelta;
            return (
              <div
                key={option.id}
                onClick={() => setChosenFare(option)}
                className={`p-5 cursor-pointer transition-colors duration-150 flex flex-col justify-between ${
                  isSelected
                    ? 'bg-[var(--fc-badge-bg)]'
                    : 'hover:bg-[var(--fc-surface-hover)]'
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-[var(--fc-ink)] text-sm">
                      {option.name}
                    </span>
                    <span className="text-2xl font-serif font-bold text-[var(--fc-ink)] tabular-nums">
                      {formatPrice(optionPrice)}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--fc-ink-muted)] mt-0.5 tabular-nums">
                    {option.cabin} class, +{option.milesEarned} miles
                  </div>

                  <ul className="mt-3.5 space-y-1.5 text-xs text-[var(--fc-ink-muted)]">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[var(--fc-ink)] shrink-0" />
                      <span>Check-in bag: {option.checkInBag}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[var(--fc-ink)] shrink-0" />
                      <span>Cancellation: {option.cancellationFee}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[var(--fc-ink)] shrink-0" />
                      <span>Date change: {option.dateChangeFee}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[var(--fc-ink)] shrink-0" />
                      <span>Seat: {option.seatSelection}</span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectFlight(flight, option);
                  }}
                  className={`mt-4 w-full py-2.5 rounded-xl text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--fc-ink)] text-[var(--fc-surface)]'
                      : 'border border-[var(--fc-rule-strong)] text-[var(--fc-ink)] hover:bg-[var(--fc-ink)] hover:text-[var(--fc-surface)]'
                  }`}
                >
                  Book {option.name}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </article>
  );
};

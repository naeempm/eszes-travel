import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plane, ArrowRight } from 'lucide-react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FlightOffer } from '../../types/travel';
import { useTravelBooking } from '../../context/TravelBookingContext';
import RubberSegment from '../common/RubberSegment';

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface MasterFlightCardProps {
  flights: FlightOffer[];
}

export const MasterFlightCard: React.FC<MasterFlightCardProps> = ({
  flights,
}) => {
  const navigate = useNavigate();
  const { formatPrice, setFlightQuery, setSelectedFlight, theme } =
    useTravelBooking();

  const [selectedId, setSelectedId] = useState<string>(flights[0]?.id ?? '');
  const cardRef = useRef<HTMLElement>(null);
  const arcPathRef = useRef<SVGPathElement>(null);
  const planeMarkerRef = useRef<SVGGElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const activeFlight =
    flights.find((f) => f.id === selectedId) || flights[0];

  // ScrollTrigger scrub for the great-circle flight path & entrance
  useGSAP(
    () => {
      if (!cardRef.current || !arcPathRef.current || !planeMarkerRef.current)
        return;

      const pathLength = arcPathRef.current.getTotalLength() || 260;
      gsap.set(arcPathRef.current, {
        strokeDasharray: pathLength,
        strokeDashoffset: pathLength * 0.35,
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: cardRef.current,
          start: 'top 85%',
          end: 'bottom 25%',
          scrub: 0.6,
        },
      });

      tl.fromTo(
        arcPathRef.current,
        { strokeDashoffset: pathLength * 0.65 },
        { strokeDashoffset: 0, ease: 'none' },
        0
      ).fromTo(
        planeMarkerRef.current,
        { x: -48, y: 8 },
        { x: 48, y: -4, ease: 'none' },
        0
      );
    },
    { scope: cardRef }
  );

  // Subtle transition when switching active route sector
  useGSAP(
    () => {
      if (!contentRef.current) return;
      gsap.fromTo(
        contentRef.current.querySelectorAll('.fc-animate-slot'),
        { y: 10, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.32,
          stagger: 0.04,
          ease: 'expo.out',
          clearProps: 'transform',
        }
      );
    },
    { dependencies: [selectedId], scope: cardRef }
  );

  if (!activeFlight) return null;

  const isDark = theme === 'dark';

  const routeItems = flights.map((f) => ({
    value: f.id,
    label: `${f.origin} to ${f.destination}`,
  }));

  return (
    <article
      ref={cardRef}
      className="rounded-2xl bg-[var(--fc-surface)] text-[var(--fc-ink)] border border-[var(--fc-rule-strong)] shadow-[var(--fc-shadow)] overflow-hidden transition-colors duration-200"
    >
      {/* Top Bar: Interactive Route Sector Selector */}
      <div className="px-5 sm:px-7 py-4 border-b border-[var(--fc-rule)] flex flex-wrap items-center justify-between gap-4">
        <div className="overflow-x-auto no-scrollbar max-w-full">
          <RubberSegment
            items={routeItems}
            value={activeFlight.id}
            onChange={(val) => setSelectedId(val)}
            trackColor={
              isDark ? 'rgba(245, 242, 235, 0.08)' : 'rgba(20, 19, 17, 0.07)'
            }
            thumbColor={isDark ? '#F5F2EB' : '#141311'}
            textColor={isDark ? '#F5F2EB' : '#141311'}
            activeTextColor={isDark ? '#151412' : '#F7F4EE'}
            size="md"
            radius={999}
            inset={3}
            equalSlots={false}
            stretch={95}
            squash={3}
            speed={1}
            glide={75}
            draggable
            aria-label="Select flight route"
          />
        </div>

        <div className="text-xs font-medium text-[var(--fc-ink-muted)] tabular-nums">
          Daily scheduled departure, {activeFlight.onTimeRating}% on-time record
        </div>
      </div>

      {/* Main Architectural Boarding-Pass Body */}
      <div
        ref={contentRef}
        className="grid grid-cols-1 lg:grid-cols-12 items-stretch"
      >
        {/* Left 8 Columns: Flight Timetable & Great-Circle Arc */}
        <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-8">
          {/* Carrier & Aircraft Row */}
          <div className="fc-animate-slot flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[var(--fc-rule)]">
            <div className="flex items-center gap-3.5">
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-xs tracking-tight shrink-0"
                style={{ backgroundColor: activeFlight.airlineColor }}
              >
                {activeFlight.airlineCode}
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-[var(--fc-ink)] leading-tight">
                  {activeFlight.airline}
                </h3>
                <p className="text-xs text-[var(--fc-ink-muted)] mt-0.5 tabular-nums">
                  Flight {activeFlight.flightNumber}, {activeFlight.aircraft}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-3 py-1 rounded-full bg-[var(--fc-badge-bg)] border border-[var(--fc-rule)] text-[var(--fc-ink)] font-medium">
                {activeFlight.stops === 0
                  ? 'Direct flight'
                  : `${activeFlight.stops} stop (${activeFlight.stopCities.join(', ')})`}
              </span>
              <span className="px-3 py-1 rounded-full bg-[var(--fc-badge-bg)] border border-[var(--fc-rule)] text-[var(--fc-ink-muted)]">
                {activeFlight.cabinClass}
              </span>
            </div>
          </div>

          {/* Monumental Origin -> Great-Circle Arc -> Destination */}
          <div className="fc-animate-slot grid grid-cols-1 sm:grid-cols-11 items-center gap-6 py-2">
            {/* Origin */}
            <div className="sm:col-span-4 text-left">
              <div className="text-xs font-medium text-[var(--fc-ink-muted)]">
                {activeFlight.originCity} ({activeFlight.originTerminal})
              </div>
              <div className="mt-1 font-serif text-5xl sm:text-6xl font-bold tracking-[-0.04em] text-[var(--fc-ink)] tabular-nums leading-none">
                {activeFlight.origin}
              </div>
              <div className="mt-2 text-base font-semibold text-[var(--fc-ink)] tabular-nums">
                Departs {activeFlight.departureTime}
              </div>
            </div>

            {/* ScrollTrigger Great-Circle Flight Arc */}
            <div className="sm:col-span-3 flex flex-col items-center justify-center">
              <div className="text-xs font-medium text-[var(--fc-ink-muted)] tabular-nums mb-1">
                {activeFlight.duration}
              </div>
              <svg
                viewBox="0 0 220 56"
                className="w-full max-w-[200px] h-14 overflow-visible"
                aria-hidden="true"
              >
                {/* Reference baseline */}
                <path
                  d="M 12 44 Q 110 4 208 44"
                  fill="none"
                  stroke="var(--fc-rule)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                {/* Scroll-scrubbed active trajectory */}
                <path
                  ref={arcPathRef}
                  d="M 12 44 Q 110 4 208 44"
                  fill="none"
                  stroke="var(--fc-accent)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <circle cx="12" cy="44" r="3.5" fill="var(--fc-ink)" />
                <circle cx="208" cy="44" r="3.5" fill="var(--fc-accent)" />
                <g ref={planeMarkerRef} transform="translate(110, 24)">
                  <circle
                    cx="0"
                    cy="0"
                    r="11"
                    fill="var(--fc-surface)"
                    stroke="var(--fc-rule-strong)"
                    strokeWidth="1"
                  />
                  <path
                    d="M-4 1 L4 0 L-4 -1 L-2 0 Z"
                    fill="var(--fc-accent)"
                    transform="scale(1.3)"
                  />
                </g>
              </svg>
              <div className="text-xs text-[var(--fc-ink-muted)] mt-0.5">
                {activeFlight.baggage.checkIn} check-in included
              </div>
            </div>

            {/* Destination */}
            <div className="sm:col-span-4 sm:text-right">
              <div className="text-xs font-medium text-[var(--fc-ink-muted)]">
                {activeFlight.destinationCity} ({activeFlight.destinationTerminal})
              </div>
              <div className="mt-1 font-serif text-5xl sm:text-6xl font-bold tracking-[-0.04em] text-[var(--fc-ink)] tabular-nums leading-none">
                {activeFlight.destination}
              </div>
              <div className="mt-2 text-base font-semibold text-[var(--fc-ink)] tabular-nums">
                Arrives {activeFlight.arrivalTime}
              </div>
            </div>
          </div>

          {/* Bottom Ledger Specs (Divided by 1px Hairlines) */}
          <div className="fc-animate-slot pt-5 border-t border-[var(--fc-rule)] grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <div className="text-[var(--fc-ink-muted)]">Cabin baggage</div>
              <div className="font-semibold text-[var(--fc-ink)] mt-0.5">
                {activeFlight.baggage.cabin}
              </div>
            </div>
            <div>
              <div className="text-[var(--fc-ink-muted)]">Checked baggage</div>
              <div className="font-semibold text-[var(--fc-ink)] mt-0.5">
                {activeFlight.baggage.checkIn}
              </div>
            </div>
            <div>
              <div className="text-[var(--fc-ink-muted)]">Ticket flexibility</div>
              <div className="font-semibold text-[var(--fc-ink)] mt-0.5">
                {activeFlight.refundable ? 'Refundable fare' : 'Date change eligible'}
              </div>
            </div>
            <div>
              <div className="text-[var(--fc-ink-muted)]">Availability</div>
              <div className="font-semibold text-[var(--fc-ink)] mt-0.5 tabular-nums">
                {activeFlight.seatsLeft} seats at this tier
              </div>
            </div>
          </div>
        </div>

        {/* Right 4 Columns: Perforated Boarding Pass Stub */}
        <div className="lg:col-span-4 relative border-t lg:border-t-0 lg:border-l border-dashed border-[var(--fc-rule-strong)] p-6 sm:p-8 flex flex-col justify-between gap-6 bg-[var(--fc-badge-bg)]">
          {/* Semicircular Boarding Pass Perforation Notches */}
          <span
            aria-hidden="true"
            className="hidden lg:block absolute -top-3 -left-3 w-6 h-6 rounded-full bg-slate-50 dark:bg-slate-950 border border-[var(--fc-rule-strong)]"
          />
          <span
            aria-hidden="true"
            className="hidden lg:block absolute -bottom-3 -left-3 w-6 h-6 rounded-full bg-slate-50 dark:bg-slate-950 border border-[var(--fc-rule-strong)]"
          />

          <div className="fc-animate-slot space-y-2">
            <div className="text-xs font-medium text-[var(--fc-ink-muted)]">
              All-inclusive fare per passenger
            </div>
            <div className="font-serif text-5xl sm:text-6xl font-bold tracking-[-0.04em] text-[var(--fc-ink)] tabular-nums leading-none">
              {formatPrice(activeFlight.totalPrice)}
            </div>
            <p className="text-xs text-[var(--fc-ink-muted)] leading-relaxed pt-1">
              Includes base fare, carrier fuel charges, and airport taxes ({formatPrice(activeFlight.taxesAndFees)}) for {activeFlight.originCity} to {activeFlight.destinationCity}.
            </p>
          </div>

          <div className="fc-animate-slot space-y-2.5">
            <button
              type="button"
              onClick={() => {
                setSelectedFlight(activeFlight);
                navigate('/checkout?type=flight');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full py-3.5 px-6 rounded-xl bg-[var(--fc-accent)] hover:bg-[var(--fc-accent-hover)] text-[var(--fc-accent-ink)] text-sm font-semibold flex items-center justify-center gap-2 transition-colors duration-150 btn-tactile cursor-pointer"
            >
              <span>Book {activeFlight.origin} to {activeFlight.destination}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setFlightQuery((prev) => ({
                  ...prev,
                  origin: activeFlight.origin,
                  destination: activeFlight.destination,
                }));
                navigate('/flights');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full py-3 px-5 rounded-xl border border-[var(--fc-rule-strong)] hover:bg-[var(--fc-surface-hover)] text-xs font-semibold text-[var(--fc-ink)] flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer"
            >
              <Plane className="w-3.5 h-3.5" />
              <span>Compare all {activeFlight.origin}–{activeFlight.destination} schedules</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

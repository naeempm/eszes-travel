import React, { useRef } from 'react';
import {
  Clock,
  Star,
  MapPin,
  Check,
  Calendar,
  ArrowRight,
  MessageSquare,
} from 'lucide-react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HolidayPackage } from '../../types/travel';
import { useTravelBooking } from '../../context/TravelBookingContext';

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface HolidayPackageCardProps {
  pkg: HolidayPackage;
  onViewItinerary: (pkg: HolidayPackage) => void;
  onBookNow: (pkg: HolidayPackage) => void;
  onEnquireNow: (pkg: HolidayPackage) => void;
}

export const HolidayPackageCard: React.FC<HolidayPackageCardProps> = ({
  pkg,
  onViewItinerary,
  onBookNow,
  onEnquireNow,
}) => {
  const { formatPrice } = useTravelBooking();
  const savings = pkg.originalPrice - pkg.price;

  const cardRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const rotateXTo = useRef<gsap.QuickToFunc | null>(null);
  const rotateYTo = useRef<gsap.QuickToFunc | null>(null);

  const { contextSafe } = useGSAP(
    () => {
      if (!cardRef.current || !imgRef.current) return;

      const mm = gsap.matchMedia();
      mm.add(
        {
          isDesktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
        },
        () => {
          gsap.fromTo(
            imgRef.current,
            { yPercent: -6, scale: 1.1 },
            {
              yPercent: 6,
              scale: 1.1,
              ease: 'none',
              scrollTrigger: {
                trigger: cardRef.current,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.8,
              },
            }
          );

          gsap.set(cardRef.current, { transformPerspective: 1000 });
          rotateXTo.current = gsap.quickTo(cardRef.current, 'rotationX', {
            duration: 0.45,
            ease: 'power3.out',
          });
          rotateYTo.current = gsap.quickTo(cardRef.current, 'rotationY', {
            duration: 0.45,
            ease: 'power3.out',
          });
        }
      );

      return () => mm.revert();
    },
    { scope: cardRef }
  );

  const handlePointerMove = contextSafe((e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || !rotateXTo.current || !rotateYTo.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const relX = gsap.utils.clamp(0, 1, (e.clientX - rect.left) / rect.width);
    const relY = gsap.utils.clamp(0, 1, (e.clientY - rect.top) / rect.height);
    const rotY = gsap.utils.mapRange(0, 1, -4, 4, relX);
    const rotX = gsap.utils.mapRange(0, 1, 4, -4, relY);
    rotateXTo.current(rotX);
    rotateYTo.current(rotY);
  });

  const handlePointerLeave = contextSafe(() => {
    if (!rotateXTo.current || !rotateYTo.current) return;
    rotateXTo.current(0);
    rotateYTo.current(0);
  });

  return (
    <div
      ref={cardRef}
      data-flip-id={pkg.id}
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      className="gsap-pkg-card bg-white dark:bg-slate-950 rounded-3xl border border-slate-200/90 dark:border-white/10 hover:border-brand-300 shadow-sm hover:shadow-xl transition-shadow overflow-hidden flex flex-col will-change-transform"
    >
      {/* Media Header */}
      <div
        onClick={() => onViewItinerary(pkg)}
        className="relative h-60 overflow-hidden cursor-pointer group"
      >
        <img
          ref={imgRef}
          src={pkg.image}
          alt={pkg.title}
          className="w-full h-full object-cover will-change-transform"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
          <span className="px-3 py-1 rounded-full bg-white text-slate-900 text-xs font-extrabold shadow">
            {pkg.tag}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-brand-600/90 backdrop-blur-md text-white text-xs font-bold">
            {pkg.region} • {pkg.category}
          </span>
        </div>

        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between text-white text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold bg-slate-950/70 backdrop-blur-md px-3 py-1 rounded-full">
            <Clock className="w-3.5 h-3.5 text-sky-400" />
            {pkg.duration}
          </span>
          <span className="inline-flex items-center gap-1 font-bold bg-amber-400 text-slate-950 px-2.5 py-1 rounded-full">
            <Star className="w-3.5 h-3.5 fill-slate-950" />
            {pkg.rating} ({pkg.reviewsCount})
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs text-brand-700 font-semibold">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {pkg.destination}
            </span>
            <span className="flex items-center gap-1 text-slate-500">
              <Calendar className="w-3.5 h-3.5 text-brand-600" />
              {pkg.nextDeparture}
            </span>
          </div>

          <h3
            onClick={() => onViewItinerary(pkg)}
            className="font-serif text-2xl font-bold text-slate-900 hover:text-brand-700 cursor-pointer leading-snug transition"
          >
            {pkg.title}
          </h3>

          <p className="text-xs text-slate-600 line-clamp-2">{pkg.subtitle}</p>

          {/* Top Inclusions Preview */}
          <ul className="pt-2 space-y-1.5">
            {pkg.inclusions.slice(0, 3).map((inc) => (
              <li
                key={inc}
                className="flex items-start gap-2 text-xs text-slate-600"
              >
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span className="truncate">{inc}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Footer Price & Buttons */}
        <div className="pt-4 border-t border-slate-100 dark:border-white/10 space-y-3">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-[11px] text-slate-400 line-through tabular-nums">
                Was {formatPrice(pkg.originalPrice)}
              </div>
              <div className="text-2xl font-serif font-extrabold text-slate-900 dark:text-white tabular-nums tracking-tight">
                {formatPrice(pkg.price)}{' '}
                <span className="text-xs font-sans font-normal text-slate-500">
                  / person
                </span>
              </div>
            </div>

            {savings > 0 && (
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 text-xs font-bold tabular-nums">
                Save {formatPrice(savings)}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onEnquireNow(pkg)}
              className="py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-brand-600 text-slate-700 dark:text-slate-300 hover:text-brand-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-all btn-tactile"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Enquire Now</span>
            </button>
            <button
              type="button"
              onClick={() => onBookNow(pkg)}
              className="py-2.5 px-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-brand-600/20 transition-all btn-tactile"
            >
              <span>Book Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => onViewItinerary(pkg)}
            className="w-full text-center text-xs font-bold text-brand-600 hover:underline pt-0.5"
          >
            View Day-by-Day Itinerary & Exclusions →
          </button>
        </div>
      </div>
    </div>
  );
};

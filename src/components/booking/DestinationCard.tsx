import React, { useRef } from 'react';
import { ArrowUpRight, Plane } from 'lucide-react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useTravelBooking } from '../../context/TravelBookingContext';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export interface DestinationItem {
  id: string;
  city: string;
  country: string;
  tagline: string;
  image: string;
  flightCode: string;
  startingFare: number;
  packagesCount: number;
  spanWide?: boolean;
  region?: 'Europe' | 'Middle East' | 'Indian Ocean' | 'India';
}

interface DestinationCardProps {
  item: DestinationItem;
  onSelect: (item: DestinationItem) => void;
}

export const DestinationCard: React.FC<DestinationCardProps> = ({
  item,
  onSelect,
}) => {
  const { formatPrice } = useTravelBooking();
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
          // ScrollTrigger scrubbed inner image depth parallax
          gsap.fromTo(
            imgRef.current,
            { yPercent: -6, scale: 1.12 },
            {
              yPercent: 6,
              scale: 1.12,
              ease: 'none',
              scrollTrigger: {
                trigger: cardRef.current,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.8,
              },
            }
          );

          // High-performance 60fps quickTo setters for 3D magnetic tilt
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
    const rotY = gsap.utils.mapRange(0, 1, -5, 5, relX);
    const rotX = gsap.utils.mapRange(0, 1, 5, -5, relY);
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
      data-flip-id={item.id}
      onClick={() => onSelect(item)}
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      className={`gsap-dest-card group relative rounded-3xl overflow-hidden cursor-pointer min-h-[320px] shadow-lg hover:shadow-[0_24px_50px_-12px_rgba(14,165,233,0.25)] border border-slate-900/10 dark:border-white/10 transition-shadow duration-500 will-change-transform ${
        item.spanWide ? 'md:col-span-2' : ''
      }`}
    >
      <img
        ref={imgRef}
        src={item.image}
        alt={item.city}
        className="absolute inset-0 w-full h-full object-cover will-change-transform"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/40 to-transparent" />

      {/* Top Badges */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
        <span className="px-3.5 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm">
          <Plane className="w-3.5 h-3.5 text-sky-300" />
          <span>{item.flightCode}</span>
        </span>
        <span className="px-3.5 py-1.5 rounded-full bg-amber-400/90 text-slate-950 text-xs font-extrabold shadow-sm">
          {item.packagesCount} Curated Tours
        </span>
      </div>

      {/* Bottom Details */}
      <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-sky-300 font-extrabold">
            {item.country}
          </p>
          <h3 className="font-serif text-3xl sm:text-4xl font-bold mt-0.5 tracking-tight">{item.city}</h3>
          <p className="text-xs text-slate-300 mt-1 max-w-md line-clamp-2 leading-relaxed">{item.tagline}</p>
        </div>

        <div className="text-right shrink-0">
          <div className="text-[10px] uppercase tracking-wider text-slate-300">Flights & Stays from</div>
          <div className="text-2xl font-serif font-extrabold text-white tabular-nums tracking-tight">
            {formatPrice(item.startingFare)}
          </div>
          <div className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-sky-300 group-hover:translate-x-1 transition-transform">
            <span>Explore 360°</span>
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>
      </div>
    </div>
  );
};

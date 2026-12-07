import React, { useState, useRef, useEffect } from 'react';
import { Plus, Minus } from 'lucide-react';
import { CabinClass, PassengerCounts } from '../../types/travel';

interface PassengerSelectorProps {
  passengers: PassengerCounts;
  cabinClass: CabinClass;
  onChangePassengers: (pax: PassengerCounts) => void;
  onChangeCabin: (cabin: CabinClass) => void;
}

const CABIN_CLASSES: CabinClass[] = [
  'Economy',
  'Premium Economy',
  'Business',
  'First Class',
];

export const PassengerSelector: React.FC<PassengerSelectorProps> = ({
  passengers,
  cabinClass,
  onChangePassengers,
  onChangeCabin,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalPassengers = passengers.adults + passengers.children + passengers.infants;

  const updateCount = (key: keyof PassengerCounts, delta: number) => {
    const next = { ...passengers, [key]: passengers[key] + delta };
    if (next.adults < 1) next.adults = 1;
    if (next.adults > 9) next.adults = 9;
    if (next.children < 0) next.children = 0;
    if (next.infants < 0) next.infants = 0;
    if (next.infants > next.adults) next.infants = next.adults;
    onChangePassengers(next);
  };

  return (
    <div ref={containerRef} className="relative flex-1 min-w-[180px]">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full h-full text-left px-5 py-4 bg-transparent hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-pointer"
      >
        <div className="text-xs font-medium text-[var(--fc-ink-muted)]">
          Passengers & cabin
        </div>
        <div className="mt-1.5 font-serif font-bold text-[var(--fc-ink)] text-xl sm:text-2xl tracking-[-0.02em] tabular-nums truncate">
          {totalPassengers} {totalPassengers === 1 ? 'passenger' : 'passengers'}
        </div>
        <div className="text-xs text-[var(--fc-ink-muted)] truncate mt-1">
          {cabinClass}
        </div>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-[var(--fc-surface-elevated)] rounded-2xl shadow-[var(--fc-shadow)] border border-[var(--fc-rule-strong)] p-5 z-50 space-y-4 text-[var(--fc-ink)]">
          <div className="space-y-3">
            {/* Adults */}
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-[var(--fc-ink)]">Adults</div>
                <div className="text-xs text-[var(--fc-ink-muted)]">12 years and older</div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={passengers.adults <= 1}
                  onClick={() => updateCount('adults', -1)}
                  className="w-8 h-8 rounded-full border border-[var(--fc-rule-strong)] flex items-center justify-center text-[var(--fc-ink)] hover:bg-[var(--fc-surface-hover)] disabled:opacity-30 transition-colors duration-150 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-5 text-center font-semibold text-sm text-[var(--fc-ink)] tabular-nums">
                  {passengers.adults}
                </span>
                <button
                  type="button"
                  onClick={() => updateCount('adults', 1)}
                  className="w-8 h-8 rounded-full border border-[var(--fc-rule-strong)] flex items-center justify-center text-[var(--fc-ink)] hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Children */}
            <div className="flex items-center justify-between pt-2.5 border-t border-[var(--fc-rule)]">
              <div>
                <div className="text-sm font-semibold text-[var(--fc-ink)]">Children</div>
                <div className="text-xs text-[var(--fc-ink-muted)]">2 to 11 years</div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={passengers.children <= 0}
                  onClick={() => updateCount('children', -1)}
                  className="w-8 h-8 rounded-full border border-[var(--fc-rule-strong)] flex items-center justify-center text-[var(--fc-ink)] hover:bg-[var(--fc-surface-hover)] disabled:opacity-30 transition-colors duration-150 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-5 text-center font-semibold text-sm text-[var(--fc-ink)] tabular-nums">
                  {passengers.children}
                </span>
                <button
                  type="button"
                  onClick={() => updateCount('children', 1)}
                  className="w-8 h-8 rounded-full border border-[var(--fc-rule-strong)] flex items-center justify-center text-[var(--fc-ink)] hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Infants */}
            <div className="flex items-center justify-between pt-2.5 border-t border-[var(--fc-rule)]">
              <div>
                <div className="text-sm font-semibold text-[var(--fc-ink)]">Infants on lap</div>
                <div className="text-xs text-[var(--fc-ink-muted)]">Under 2 years</div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={passengers.infants <= 0}
                  onClick={() => updateCount('infants', -1)}
                  className="w-8 h-8 rounded-full border border-[var(--fc-rule-strong)] flex items-center justify-center text-[var(--fc-ink)] hover:bg-[var(--fc-surface-hover)] disabled:opacity-30 transition-colors duration-150 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-5 text-center font-semibold text-sm text-[var(--fc-ink)] tabular-nums">
                  {passengers.infants}
                </span>
                <button
                  type="button"
                  onClick={() => updateCount('infants', 1)}
                  className="w-8 h-8 rounded-full border border-[var(--fc-rule-strong)] flex items-center justify-center text-[var(--fc-ink)] hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Cabin Class Selection */}
          <div className="pt-3 border-t border-[var(--fc-rule)]">
            <div className="text-xs font-medium text-[var(--fc-ink-muted)] mb-2">
              Cabin class
            </div>
            <div className="grid grid-cols-2 gap-2">
              {CABIN_CLASSES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => onChangeCabin(c)}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold text-left border transition-colors duration-150 cursor-pointer ${
                    cabinClass === c
                      ? 'bg-[var(--fc-ink)] text-[var(--fc-surface)] border-[var(--fc-ink)]'
                      : 'bg-transparent text-[var(--fc-ink)] border-[var(--fc-rule)] hover:bg-[var(--fc-surface-hover)]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="w-full py-2.5 rounded-xl bg-[var(--fc-accent)] hover:bg-[var(--fc-accent-hover)] text-[var(--fc-accent-ink)] text-xs font-semibold transition-colors duration-150 cursor-pointer"
          >
            Done
          </button>
        </div>
      )}
    </div>
  );
};

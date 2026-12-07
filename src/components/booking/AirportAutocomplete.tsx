import React, { useState, useRef, useEffect } from 'react';
import { Search } from 'lucide-react';
import { AIRPORTS } from '../../data/mockData';
import { Airport } from '../../types/travel';

interface AirportAutocompleteProps {
  label: string;
  value: string;
  onChange: (code: string) => void;
  type?: 'origin' | 'destination';
  excludeCode?: string;
}

export const AirportAutocomplete: React.FC<AirportAutocompleteProps> = ({
  label,
  value,
  onChange,
  excludeCode,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedAirport: Airport =
    AIRPORTS.find((a) => a.code === value) || AIRPORTS[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredAirports = AIRPORTS.filter((airport) => {
    if (excludeCode && airport.code === excludeCode) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      airport.code.toLowerCase().includes(q) ||
      airport.city.toLowerCase().includes(q) ||
      airport.name.toLowerCase().includes(q) ||
      airport.country.toLowerCase().includes(q)
    );
  });

  return (
    <div ref={containerRef} className="relative flex-1 min-w-0">
      <button
        type="button"
        onClick={() => {
          setIsOpen(!isOpen);
          setSearch('');
        }}
        className="w-full h-full text-left px-5 py-4 bg-transparent hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-pointer group"
      >
        <div className="text-xs font-medium text-[var(--fc-ink-muted)]">
          {label}
        </div>
        <div className="mt-1.5 flex items-baseline gap-3 min-w-0">
          <span className="font-serif text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[var(--fc-ink)] tabular-nums leading-none shrink-0">
            {selectedAirport.code}
          </span>
          <span className="text-sm sm:text-base font-semibold text-[var(--fc-ink)] truncate">
            {selectedAirport.city}
          </span>
        </div>
        <div className="text-xs text-[var(--fc-ink-muted)] truncate mt-1">
          {selectedAirport.name}, {selectedAirport.country}
        </div>
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full mt-2 w-80 sm:w-96 bg-[var(--fc-surface-elevated)] rounded-2xl shadow-[var(--fc-shadow)] border border-[var(--fc-rule-strong)] z-50 overflow-hidden text-[var(--fc-ink)]">
          <div className="p-3 border-b border-[var(--fc-rule)]">
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--fc-ink-muted)] absolute left-3 top-2.5" />
              <input
                type="text"
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="City, airport, or code (COK, DXB, ZRH)"
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--fc-badge-bg)] border border-[var(--fc-rule)] text-xs text-[var(--fc-ink)] placeholder-[var(--fc-ink-muted)] focus:outline-none focus:border-[var(--fc-accent)]"
              />
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-[var(--fc-rule)]">
            {filteredAirports.map((airport) => {
              const isSelected = airport.code === value;
              return (
                <button
                  key={airport.code}
                  type="button"
                  onClick={() => {
                    onChange(airport.code);
                    setIsOpen(false);
                  }}
                  className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-pointer ${
                    isSelected ? 'bg-[var(--fc-badge-bg)]' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--fc-ink)] truncate">
                      {airport.city}, <span className="font-normal text-[var(--fc-ink-muted)]">{airport.country}</span>
                    </div>
                    <div className="text-xs text-[var(--fc-ink-muted)] truncate mt-0.5">
                      {airport.name} ({airport.terminal})
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-[var(--fc-badge-bg)] text-[var(--fc-ink)] font-mono text-xs font-bold shrink-0 border border-[var(--fc-rule)] tabular-nums">
                    {airport.code}
                  </span>
                </button>
              );
            })}
            {filteredAirports.length === 0 && (
              <div className="p-6 text-center text-xs text-[var(--fc-ink-muted)]">
                No matching airports found. Try Dubai, Kochi, London, or Zurich.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

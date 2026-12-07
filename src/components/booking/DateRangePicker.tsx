import React from 'react';

interface DateRangePickerProps {
  departureDate: string;
  returnDate: string;
  isRoundTrip: boolean;
  onChangeDeparture: (date: string) => void;
  onChangeReturn: (date: string) => void;
  departureLabel?: string;
  returnLabel?: string;
}

export const DateRangePicker: React.FC<DateRangePickerProps> = ({
  departureDate,
  returnDate,
  isRoundTrip,
  onChangeDeparture,
  onChangeReturn,
  departureLabel = 'Departure',
  returnLabel = 'Return',
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[var(--fc-rule)] flex-1 min-w-[240px]">
      {/* Departure Date Cell */}
      <label className="block px-5 py-4 bg-transparent hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-pointer">
        <span className="block text-xs font-medium text-[var(--fc-ink-muted)]">
          {departureLabel}
        </span>
        <input
          type="date"
          value={departureDate}
          onChange={(e) => {
            const nextDep = e.target.value;
            onChangeDeparture(nextDep);
            if (returnDate && nextDep > returnDate) {
              onChangeReturn(nextDep);
            }
          }}
          className="mt-1.5 w-full bg-transparent font-serif font-bold text-[var(--fc-ink)] text-xl sm:text-2xl tracking-[-0.02em] tabular-nums focus:outline-none cursor-pointer"
        />
        <span className="block text-xs text-[var(--fc-ink-muted)] mt-1">
          Flexible calendar
        </span>
      </label>

      {/* Return Date Cell */}
      <label
        className={`block px-5 py-4 transition-colors duration-150 ${
          isRoundTrip
            ? 'bg-transparent hover:bg-[var(--fc-surface-hover)] cursor-pointer'
            : 'bg-transparent opacity-45 cursor-not-allowed'
        }`}
      >
        <span className="block text-xs font-medium text-[var(--fc-ink-muted)]">
          {returnLabel}
        </span>
        <input
          type="date"
          disabled={!isRoundTrip}
          min={departureDate}
          value={returnDate}
          onChange={(e) => onChangeReturn(e.target.value)}
          className="mt-1.5 w-full bg-transparent font-serif font-bold text-[var(--fc-ink)] text-xl sm:text-2xl tracking-[-0.02em] tabular-nums focus:outline-none disabled:cursor-not-allowed"
        />
        <span className="block text-xs text-[var(--fc-ink-muted)] mt-1">
          {isRoundTrip ? 'Round-trip return' : 'One-way sector'}
        </span>
      </label>
    </div>
  );
};

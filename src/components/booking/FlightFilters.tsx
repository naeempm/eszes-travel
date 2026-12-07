import React from 'react';
import { Filter, RotateCcw, Sun, Sunrise, Sunset, Moon } from 'lucide-react';
import { useTravelBooking } from '../../context/TravelBookingContext';

export interface FlightFilterState {
  maxPrice: number;
  stops: number[]; // e.g. [0, 1]
  airlines: string[];
  departureSlots: string[]; // 'morning' | 'afternoon' | 'evening' | 'night'
  refundableOnly: boolean;
}

interface FlightFiltersProps {
  filters: FlightFilterState;
  setFilters: React.Dispatch<React.SetStateAction<FlightFilterState>>;
  availableAirlines: string[];
  onReset: () => void;
}

export const FlightFilters: React.FC<FlightFiltersProps> = ({
  filters,
  setFilters,
  availableAirlines,
  onReset,
}) => {
  const { formatPrice } = useTravelBooking();

  const toggleStop = (stop: number) => {
    setFilters((prev) => ({
      ...prev,
      stops: prev.stops.includes(stop)
        ? prev.stops.filter((s) => s !== stop)
        : [...prev.stops, stop],
    }));
  };

  const toggleAirline = (airline: string) => {
    setFilters((prev) => ({
      ...prev,
      airlines: prev.airlines.includes(airline)
        ? prev.airlines.filter((a) => a !== airline)
        : [...prev.airlines, airline],
    }));
  };

  const toggleSlot = (slot: string) => {
    setFilters((prev) => ({
      ...prev,
      departureSlots: prev.departureSlots.includes(slot)
        ? prev.departureSlots.filter((s) => s !== slot)
        : [...prev.departureSlots, slot],
    }));
  };

  return (
    <aside className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-sm space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
        <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
          <Filter className="w-4 h-4 text-brand-600" />
          <span>Filter GDS Results</span>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="text-xs font-semibold text-brand-600 hover:text-brand-800 inline-flex items-center gap-1"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Price Range */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-700">
          <span>Max Ticket Price</span>
          <span className="text-brand-700">{formatPrice(filters.maxPrice)}</span>
        </div>
        <input
          type="range"
          min={200}
          max={2500}
          step={25}
          value={filters.maxPrice}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, maxPrice: Number(e.target.value) }))
          }
          className="w-full accent-brand-600 cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-slate-400">
          <span>{formatPrice(200)}</span>
          <span>{formatPrice(2500)}</span>
        </div>
      </div>

      {/* Stops Filter */}
      <div className="space-y-2.5 pt-4 border-t border-slate-100">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Stops
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: 0, label: 'Non-Stop' },
            { value: 1, label: '1 Stop' },
          ].map((st) => {
            const active = filters.stops.includes(st.value);
            return (
              <button
                key={st.value}
                type="button"
                onClick={() => toggleStop(st.value)}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                  active
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {st.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Departure Time Slots */}
      <div className="space-y-2.5 pt-4 border-t border-slate-100">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Departure Time
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: 'night', label: '00:00 - 06:00', sub: 'Early Bird', icon: Moon },
            { id: 'morning', label: '06:00 - 12:00', sub: 'Morning', icon: Sunrise },
            { id: 'afternoon', label: '12:00 - 18:00', sub: 'Afternoon', icon: Sun },
            { id: 'evening', label: '18:00 - 24:00', sub: 'Evening', icon: Sunset },
          ].map((slot) => {
            const Icon = slot.icon;
            const active = filters.departureSlots.includes(slot.id);
            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => toggleSlot(slot.id)}
                className={`p-2.5 rounded-xl border text-left transition ${
                  active
                    ? 'bg-brand-50 border-brand-600 text-brand-900'
                    : 'bg-slate-50 border-slate-200/80 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4 text-brand-600 mb-1" />
                <div className="text-[11px] font-bold leading-none">{slot.sub}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">{slot.label}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Refundable Toggle */}
      <div className="pt-4 border-t border-slate-100">
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-xs font-bold text-slate-700">
            Refundable Fares Only
          </span>
          <input
            type="checkbox"
            checked={filters.refundableOnly}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, refundableOnly: e.target.checked }))
            }
            className="w-4 h-4 rounded accent-brand-600"
          />
        </label>
      </div>

      {/* Airlines Filter */}
      <div className="space-y-2.5 pt-4 border-t border-slate-100">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Preferred Airlines
        </div>
        <div className="space-y-2">
          {availableAirlines.map((airline) => (
            <label
              key={airline}
              className="flex items-center justify-between text-xs font-medium text-slate-700 cursor-pointer hover:text-slate-900"
            >
              <span className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={filters.airlines.includes(airline)}
                  onChange={() => toggleAirline(airline)}
                  className="w-4 h-4 rounded accent-brand-600"
                />
                <span>{airline}</span>
              </span>
              <span className="text-[11px] text-slate-400">GDS Live</span>
            </label>
          ))}
        </div>
      </div>
    </aside>
  );
};

import React from 'react';
import { Filter, RotateCcw, Star } from 'lucide-react';
import { useTravelBooking } from '../../context/TravelBookingContext';

export interface HotelFilterState {
  maxPrice: number;
  starRatings: number[];
  minGuestRating: number;
  propertyTypes: string[];
  freeCancellationOnly: boolean;
  breakfastOnly: boolean;
}

interface HotelFiltersProps {
  filters: HotelFilterState;
  setFilters: React.Dispatch<React.SetStateAction<HotelFilterState>>;
  onReset: () => void;
}

const PROPERTY_TYPES = [
  'Luxury Resort',
  'Overwater Villa',
  'Alpine Chalet',
  'Boutique Heritage',
  'City Hotel',
];

export const HotelFilters: React.FC<HotelFiltersProps> = ({
  filters,
  setFilters,
  onReset,
}) => {
  const { formatPrice } = useTravelBooking();

  const togglePropertyType = (type: string) => {
    setFilters((prev) => ({
      ...prev,
      propertyTypes: prev.propertyTypes.includes(type)
        ? prev.propertyTypes.filter((t) => t !== type)
        : [...prev.propertyTypes, type],
    }));
  };

  return (
    <aside className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-sm space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
        <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
          <Filter className="w-4 h-4 text-brand-600" />
          <span>Filter Stays</span>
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

      {/* Price per Night */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-700">
          <span>Max Rate / Night</span>
          <span className="text-brand-700">{formatPrice(filters.maxPrice)}</span>
        </div>
        <input
          type="range"
          min={200}
          max={1500}
          step={25}
          value={filters.maxPrice}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, maxPrice: Number(e.target.value) }))
          }
          className="w-full accent-brand-600 cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-slate-400">
          <span>{formatPrice(200)}</span>
          <span>{formatPrice(1500)}</span>
        </div>
      </div>

      {/* Guest Review Score */}
      <div className="space-y-2 pt-4 border-t border-slate-100">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Minimum Guest Rating
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { score: 0, label: 'All' },
            { score: 9.0, label: '9.0+ Superb' },
            { score: 9.5, label: '9.5+ Iconic' },
          ].map((g) => (
            <button
              key={g.score}
              type="button"
              onClick={() =>
                setFilters((prev) => ({ ...prev, minGuestRating: g.score }))
              }
              className={`py-2 px-2 rounded-xl text-xs font-bold border transition ${
                filters.minGuestRating === g.score
                  ? 'bg-brand-600 text-white border-brand-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {/* Property Types */}
      <div className="space-y-2.5 pt-4 border-t border-slate-100">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Property Category
        </div>
        <div className="space-y-2">
          {PROPERTY_TYPES.map((type) => (
            <label
              key={type}
              className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={filters.propertyTypes.includes(type)}
                onChange={() => togglePropertyType(type)}
                className="w-4 h-4 rounded accent-brand-600"
              />
              <span>{type}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Star Rating */}
      <div className="space-y-2 pt-4 border-t border-slate-100">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Star Classification
        </div>
        <div className="flex gap-2">
          {[5, 4].map((star) => {
            const active = filters.starRatings.includes(star);
            return (
              <button
                key={star}
                type="button"
                onClick={() =>
                  setFilters((prev) => ({
                    ...prev,
                    starRatings: active
                      ? prev.starRatings.filter((s) => s !== star)
                      : [...prev.starRatings, star],
                  }))
                }
                className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 transition ${
                  active
                    ? 'bg-amber-400/20 border-amber-500 text-amber-900'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                <span>{star}</span>
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Free Cancellation & Breakfast */}
      <div className="space-y-3 pt-4 border-t border-slate-100">
        <label className="flex items-center justify-between text-xs font-bold text-slate-700 cursor-pointer">
          <span>Free Cancellation</span>
          <input
            type="checkbox"
            checked={filters.freeCancellationOnly}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                freeCancellationOnly: e.target.checked,
              }))
            }
            className="w-4 h-4 rounded accent-brand-600"
          />
        </label>

        <label className="flex items-center justify-between text-xs font-bold text-slate-700 cursor-pointer">
          <span>Breakfast Included</span>
          <input
            type="checkbox"
            checked={filters.breakfastOnly}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, breakfastOnly: e.target.checked }))
            }
            className="w-4 h-4 rounded accent-brand-600"
          />
        </label>
      </div>
    </aside>
  );
};

import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Filter, RotateCcw, Star } from 'lucide-angular';
import { TravelBookingService } from '../../../services/travel-booking.service';

export interface HotelFilterState {
  maxPrice: number;
  starRatings: number[];
  minGuestRating: number;
  propertyTypes: string[];
  freeCancellationOnly: boolean;
  breakfastOnly: boolean;
}

const PROPERTY_TYPES = [
  'Luxury Resort',
  'Overwater Villa',
  'Alpine Chalet',
  'Boutique Heritage',
  'City Hotel',
];

@Component({
  selector: 'app-hotel-filters',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <aside class="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-sm space-y-6">
      <div class="flex items-center justify-between border-b border-slate-100 pb-3.5">
        <div class="flex items-center gap-2 font-bold text-slate-900 text-sm">
          <lucide-icon [img]="FilterIcon" class="w-4 h-4 text-brand-600"></lucide-icon>
          <span>Filter Stays</span>
        </div>
        <button
          type="button"
          (click)="resetFilters.emit()"
          class="text-xs font-semibold text-brand-600 hover:text-brand-800 inline-flex items-center gap-1"
        >
          <lucide-icon [img]="RotateCcwIcon" class="w-3.5 h-3.5"></lucide-icon>
          <span>Reset</span>
        </button>
      </div>

      <!-- Price per Night -->
      <div class="space-y-2">
        <div class="flex items-center justify-between text-xs font-bold text-slate-700">
          <span>Max Rate / Night</span>
          <span class="text-brand-700">{{ booking.formatPrice(filters.maxPrice) }}</span>
        </div>
        <input
          type="range"
          [min]="200"
          [max]="1500"
          [step]="25"
          [value]="filters.maxPrice"
          (input)="updateMaxPrice(+$any($event.target).value)"
          class="w-full accent-brand-600 cursor-pointer"
        />
        <div class="flex justify-between text-[11px] text-slate-400">
          <span>{{ booking.formatPrice(200) }}</span>
          <span>{{ booking.formatPrice(1500) }}</span>
        </div>
      </div>

      <!-- Guest Review Score -->
      <div class="space-y-2 pt-4 border-t border-slate-100">
        <div class="text-xs font-bold uppercase tracking-wider text-slate-500">
          Minimum Guest Rating
        </div>
        <div class="grid grid-cols-3 gap-2">
          @for (g of ratingOptions; track g.score) {
            <button
              type="button"
              (click)="setMinGuestRating(g.score)"
              [class]="
                'py-2 px-2 rounded-xl text-xs font-bold border transition ' +
                (filters.minGuestRating === g.score
                  ? 'bg-brand-600 text-white border-brand-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100')
              "
            >
              {{ g.label }}
            </button>
          }
        </div>
      </div>

      <!-- Property Types -->
      <div class="space-y-2.5 pt-4 border-t border-slate-100">
        <div class="text-xs font-bold uppercase tracking-wider text-slate-500">
          Property Category
        </div>
        <div class="space-y-2">
          @for (type of propertyTypes; track type) {
            <label class="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                [checked]="filters.propertyTypes.includes(type)"
                (change)="togglePropertyType(type)"
                class="w-4 h-4 rounded accent-brand-600"
              />
              <span>{{ type }}</span>
            </label>
          }
        </div>
      </div>

      <!-- Star Rating -->
      <div class="space-y-2 pt-4 border-t border-slate-100">
        <div class="text-xs font-bold uppercase tracking-wider text-slate-500">
          Star Classification
        </div>
        <div class="flex gap-2">
          @for (star of starOptions; track star) {
            <button
              type="button"
              (click)="toggleStar(star)"
              [class]="
                'flex-1 py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 transition ' +
                (filters.starRatings.includes(star)
                  ? 'bg-amber-400/20 border-amber-500 text-amber-900'
                  : 'bg-slate-50 border-slate-200 text-slate-600')
              "
            >
              <span>{{ star }}</span>
              <lucide-icon [img]="StarIcon" class="w-3.5 h-3.5 fill-amber-400 text-amber-500"></lucide-icon>
            </button>
          }
        </div>
      </div>

      <!-- Free Cancellation & Breakfast -->
      <div class="space-y-3 pt-4 border-t border-slate-100">
        <label class="flex items-center justify-between text-xs font-bold text-slate-700 cursor-pointer">
          <span>Free Cancellation</span>
          <input
            type="checkbox"
            [checked]="filters.freeCancellationOnly"
            (change)="toggleFreeCancellation($any($event.target).checked)"
            class="w-4 h-4 rounded accent-brand-600"
          />
        </label>

        <label class="flex items-center justify-between text-xs font-bold text-slate-700 cursor-pointer">
          <span>Breakfast Included</span>
          <input
            type="checkbox"
            [checked]="filters.breakfastOnly"
            (change)="toggleBreakfast($any($event.target).checked)"
            class="w-4 h-4 rounded accent-brand-600"
          />
        </label>
      </div>
    </aside>
  `,
})
export class HotelFiltersComponent {
  @Input({ required: true }) filters!: HotelFilterState;
  @Output() filtersChange = new EventEmitter<HotelFilterState>();
  @Output() resetFilters = new EventEmitter<void>();

  readonly booking = inject(TravelBookingService);
  readonly FilterIcon = Filter;
  readonly RotateCcwIcon = RotateCcw;
  readonly StarIcon = Star;
  readonly propertyTypes = PROPERTY_TYPES;
  readonly starOptions = [5, 4];
  readonly ratingOptions = [
    { score: 0, label: 'All' },
    { score: 9.0, label: '9.0+ Superb' },
    { score: 9.5, label: '9.5+ Iconic' },
  ];

  updateMaxPrice(maxPrice: number): void {
    this.filtersChange.emit({ ...this.filters, maxPrice });
  }

  setMinGuestRating(minGuestRating: number): void {
    this.filtersChange.emit({ ...this.filters, minGuestRating });
  }

  togglePropertyType(type: string): void {
    const propertyTypes = this.filters.propertyTypes.includes(type)
      ? this.filters.propertyTypes.filter((t) => t !== type)
      : [...this.filters.propertyTypes, type];
    this.filtersChange.emit({ ...this.filters, propertyTypes });
  }

  toggleStar(star: number): void {
    const active = this.filters.starRatings.includes(star);
    const starRatings = active
      ? this.filters.starRatings.filter((s) => s !== star)
      : [...this.filters.starRatings, star];
    this.filtersChange.emit({ ...this.filters, starRatings });
  }

  toggleFreeCancellation(freeCancellationOnly: boolean): void {
    this.filtersChange.emit({ ...this.filters, freeCancellationOnly });
  }

  toggleBreakfast(breakfastOnly: boolean): void {
    this.filtersChange.emit({ ...this.filters, breakfastOnly });
  }
}

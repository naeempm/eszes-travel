import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideAngularModule,
  Filter,
  RotateCcw,
  Sun,
  Sunrise,
  Sunset,
  Moon,
} from 'lucide-angular';
import { TravelBookingService } from '../../../services/travel-booking.service';

export interface FlightFilterState {
  maxPrice: number;
  stops: number[];
  airlines: string[];
  departureSlots: string[];
  refundableOnly: boolean;
}

@Component({
  selector: 'app-flight-filters',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <aside class="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-sm space-y-6">
      <div class="flex items-center justify-between border-b border-slate-100 pb-3.5">
        <div class="flex items-center gap-2 font-bold text-slate-900 text-sm">
          <lucide-icon [img]="FilterIcon" class="w-4 h-4 text-brand-600"></lucide-icon>
          <span>Filter GDS Results</span>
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

      <!-- Price Range -->
      <div class="space-y-2">
        <div class="flex items-center justify-between text-xs font-bold text-slate-700">
          <span>Max Ticket Price</span>
          <span class="text-brand-700">{{ booking.formatPrice(filters.maxPrice) }}</span>
        </div>
        <input
          type="range"
          [min]="200"
          [max]="2500"
          [step]="25"
          [value]="filters.maxPrice"
          (input)="updateMaxPrice(+$any($event.target).value)"
          class="w-full accent-brand-600 cursor-pointer"
        />
        <div class="flex justify-between text-[11px] text-slate-400">
          <span>{{ booking.formatPrice(200) }}</span>
          <span>{{ booking.formatPrice(2500) }}</span>
        </div>
      </div>

      <!-- Stops Filter -->
      <div class="space-y-2.5 pt-4 border-t border-slate-100">
        <div class="text-xs font-bold uppercase tracking-wider text-slate-500">
          Stops
        </div>
        <div class="grid grid-cols-2 gap-2">
          @for (st of stopOptions; track st.value) {
            <button
              type="button"
              (click)="toggleStop(st.value)"
              [class]="
                'py-2 px-3 rounded-xl text-xs font-bold border transition ' +
                (filters.stops.includes(st.value)
                  ? 'bg-brand-600 text-white border-brand-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100')
              "
            >
              {{ st.label }}
            </button>
          }
        </div>
      </div>

      <!-- Departure Time Slots -->
      <div class="space-y-2.5 pt-4 border-t border-slate-100">
        <div class="text-xs font-bold uppercase tracking-wider text-slate-500">
          Departure Time
        </div>
        <div class="grid grid-cols-2 gap-2">
          @for (slot of timeSlots; track slot.id) {
            <button
              type="button"
              (click)="toggleSlot(slot.id)"
              [class]="
                'p-2.5 rounded-xl border text-left transition ' +
                (filters.departureSlots.includes(slot.id)
                  ? 'bg-brand-50 border-brand-600 text-brand-900'
                  : 'bg-slate-50 border-slate-200/80 text-slate-600 hover:bg-slate-100')
              "
            >
              <lucide-icon [img]="slot.icon" class="w-4 h-4 text-brand-600 mb-1"></lucide-icon>
              <div class="text-[11px] font-bold leading-none">{{ slot.sub }}</div>
              <div class="text-[10px] text-slate-400 mt-0.5">{{ slot.label }}</div>
            </button>
          }
        </div>
      </div>

      <!-- Refundable Toggle -->
      <div class="pt-4 border-t border-slate-100">
        <label class="flex items-center justify-between cursor-pointer">
          <span class="text-xs font-bold text-slate-700">
            Refundable Fares Only
          </span>
          <input
            type="checkbox"
            [checked]="filters.refundableOnly"
            (change)="toggleRefundable($any($event.target).checked)"
            class="w-4 h-4 rounded accent-brand-600"
          />
        </label>
      </div>

      <!-- Airlines Filter -->
      <div class="space-y-2.5 pt-4 border-t border-slate-100">
        <div class="text-xs font-bold uppercase tracking-wider text-slate-500">
          Preferred Airlines
        </div>
        <div class="space-y-2">
          @for (airline of availableAirlines; track airline) {
            <label class="flex items-center justify-between text-xs font-medium text-slate-700 cursor-pointer hover:text-slate-900">
              <span class="flex items-center gap-2">
                <input
                  type="checkbox"
                  [checked]="filters.airlines.includes(airline)"
                  (change)="toggleAirline(airline)"
                  class="w-4 h-4 rounded accent-brand-600"
                />
                <span>{{ airline }}</span>
              </span>
              <span class="text-[11px] text-slate-400">GDS Live</span>
            </label>
          }
        </div>
      </div>
    </aside>
  `,
})
export class FlightFiltersComponent {
  @Input({ required: true }) filters!: FlightFilterState;
  @Input() availableAirlines: string[] = [];
  @Output() filtersChange = new EventEmitter<FlightFilterState>();
  @Output() resetFilters = new EventEmitter<void>();

  readonly booking = inject(TravelBookingService);
  readonly FilterIcon = Filter;
  readonly RotateCcwIcon = RotateCcw;

  readonly stopOptions = [
    { value: 0, label: 'Non-Stop' },
    { value: 1, label: '1 Stop' },
  ];

  readonly timeSlots = [
    { id: 'night', label: '00:00 - 06:00', sub: 'Early Bird', icon: Moon },
    { id: 'morning', label: '06:00 - 12:00', sub: 'Morning', icon: Sunrise },
    { id: 'afternoon', label: '12:00 - 18:00', sub: 'Afternoon', icon: Sun },
    { id: 'evening', label: '18:00 - 24:00', sub: 'Evening', icon: Sunset },
  ];

  updateMaxPrice(maxPrice: number): void {
    this.filtersChange.emit({ ...this.filters, maxPrice });
  }

  toggleStop(stop: number): void {
    const stops = this.filters.stops.includes(stop)
      ? this.filters.stops.filter((s) => s !== stop)
      : [...this.filters.stops, stop];
    this.filtersChange.emit({ ...this.filters, stops });
  }

  toggleAirline(airline: string): void {
    const airlines = this.filters.airlines.includes(airline)
      ? this.filters.airlines.filter((a) => a !== airline)
      : [...this.filters.airlines, airline];
    this.filtersChange.emit({ ...this.filters, airlines });
  }

  toggleSlot(slot: string): void {
    const departureSlots = this.filters.departureSlots.includes(slot)
      ? this.filters.departureSlots.filter((s) => s !== slot)
      : [...this.filters.departureSlots, slot];
    this.filtersChange.emit({ ...this.filters, departureSlots });
  }

  toggleRefundable(refundableOnly: boolean): void {
    this.filtersChange.emit({ ...this.filters, refundableOnly });
  }
}

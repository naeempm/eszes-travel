import { Component, OnInit, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  LucideAngularModule,
  Plane,
  ArrowUpDown,
  ShieldCheck,
  Luggage,
  Clock,
  CheckCircle2,
  Sparkles,
  Server,
} from 'lucide-angular';
import { FlightSearchWidgetComponent } from '../../components/booking/flight-search-widget/flight-search-widget.component';
import { FlightResultCardComponent } from '../../components/booking/flight-result-card/flight-result-card.component';
import {
  FlightFiltersComponent,
  FlightFilterState,
} from '../../components/booking/flight-filters/flight-filters.component';
import { ModalComponent } from '../../components/common/modal/modal.component';
import { TravelBookingService } from '../../services/travel-booking.service';
import { gdsFlightService } from '../../../services/api/travelApiService';
import { FlightOffer, FareOption } from '../../../types/travel';

type SortOption = 'recommended' | 'cheapest' | 'fastest';

@Component({
  selector: 'app-flight-booking-page',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    FlightSearchWidgetComponent,
    FlightResultCardComponent,
    FlightFiltersComponent,
    ModalComponent,
  ],
  template: `
    <div class="min-h-screen bg-slate-50 pb-20">
      <!-- Header Banner -->
      <section class="relative bg-[var(--fc-surface-hover)] text-[var(--fc-ink)] border-b border-[var(--fc-rule)] pt-28 pb-14 overflow-hidden transition-colors duration-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 space-y-6">
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--fc-badge-bg)] border border-[var(--fc-rule)] text-xs font-semibold text-[var(--fc-accent)] mb-2">
                <lucide-icon [img]="ServerIcon" class="w-3.5 h-3.5"></lucide-icon>
                <span>Multi-GDS Aggregator: Amadeus • Sabre • Travelport Simulation</span>
              </div>
              <h1 class="font-serif text-3xl sm:text-5xl font-bold">
                International &amp; Domestic Flight Booking Engine
              </h1>
            </div>
            <div class="text-right hidden sm:block">
              <div class="text-xs text-slate-400">Active Sector</div>
              <div class="text-xl font-bold text-[var(--fc-accent)]">
                {{ booking.flightQuery().origin }} → {{ booking.flightQuery().destination }} ({{ booking.flightQuery().cabinClass }})
              </div>
            </div>
          </div>

          <app-flight-search-widget (searched)="loadFlights()"></app-flight-search-widget>
        </div>
      </section>

      <!-- Main Results Workspace -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <!-- Left Filters Sidebar -->
          <div class="lg:col-span-3">
            <app-flight-filters
              [filters]="filters()"
              (filtersChange)="filters.set($event)"
              [availableAirlines]="availableAirlines()"
              (resetFilters)="resetFilters()"
            ></app-flight-filters>
          </div>

          <!-- Right Results Column -->
          <div class="lg:col-span-9 space-y-5">
            <!-- Sorting & Inventory Status Bar -->
            <div class="bg-white rounded-3xl border border-slate-200/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
              <div class="text-sm font-bold text-slate-800">
                Showing
                <span class="text-brand-600">{{ filteredAndSortedOffers().length }}</span>
                verified flights for
                <span class="underline decoration-brand-400">
                  {{ booking.flightQuery().origin }} to {{ booking.flightQuery().destination }}
                </span>
                @if (booking.flightQuery().specialFare !== 'Regular') {
                  <span class="ml-2 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs">
                    {{ booking.flightQuery().specialFare }} Fare Applied
                  </span>
                }
              </div>

              <div class="flex items-center gap-2">
                <span class="text-xs font-bold text-slate-400 flex items-center gap-1 mr-1">
                  <lucide-icon [img]="ArrowUpDownIcon" class="w-3.5 h-3.5"></lucide-icon> Sort:
                </span>
                @for (tab of sortTabs; track tab.id) {
                  <button
                    type="button"
                    (click)="sortBy.set(tab.id)"
                    [class]="
                      'px-3.5 py-2 rounded-xl text-xs font-bold transition ' +
                      (sortBy() === tab.id
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200')
                    "
                  >
                    {{ tab.label }}
                  </button>
                }
              </div>
            </div>

            <!-- Flight Cards List -->
            @if (isLoading()) {
              <div class="space-y-4">
                @for (n of [1, 2, 3]; track n) {
                  <div class="h-48 rounded-3xl bg-white border border-slate-200 p-6 animate-pulse flex flex-col justify-between">
                    <div class="h-5 w-48 bg-slate-200 rounded"></div>
                    <div class="h-12 w-full bg-slate-100 rounded-xl"></div>
                    <div class="h-4 w-64 bg-slate-200 rounded"></div>
                  </div>
                }
              </div>
            } @else if (filteredAndSortedOffers().length === 0) {
              <div class="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4">
                <lucide-icon [img]="PlaneIcon" class="w-12 h-12 text-brand-600 mx-auto"></lucide-icon>
                <h3 class="font-serif text-2xl font-bold text-slate-900">
                  No Flights Match Your Current Filter Rules
                </h3>
                <p class="text-sm text-slate-500 max-w-md mx-auto">
                  Try increasing the maximum price slider or clearing airline and time-of-day filters.
                </p>
                <button
                  type="button"
                  (click)="resetFilters()"
                  class="px-6 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-bold"
                >
                  Reset All Filters
                </button>
              </div>
            } @else {
              <div class="space-y-4">
                @for (flight of filteredAndSortedOffers(); track flight.id) {
                  <app-flight-result-card
                    [flight]="flight"
                    (selectFlight)="handleSelectFlight($event.flight, $event.fareOption)"
                    (viewDetails)="detailModalFlight.set($event)"
                  ></app-flight-result-card>
                }
              </div>
            }
          </div>
        </div>
      </div>

      <!-- Flight Details & Fare Breakdown Modal -->
      @if (detailModalFlight(); as fl) {
        <app-modal
          [isOpen]="true"
          (closed)="detailModalFlight.set(null)"
          [title]="fl.airline + ' (' + fl.flightNumber + ') — Sector & Fare Breakdown'"
          [subtitle]="fl.originCity + ' (' + fl.origin + ') → ' + fl.destinationCity + ' (' + fl.destination + ') • ' + fl.aircraft"
          maxWidth="2xl"
        >
          <div class="space-y-6">
            <!-- Flight Segment Card -->
            <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
              <div class="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>GDS Provider: {{ fl.gdsProvider }}</span>
                <span>On-Time Reliability: {{ fl.onTimeRating }}%</span>
              </div>

              <div class="flex items-center justify-between">
                <div>
                  <div class="text-2xl font-extrabold text-slate-900">{{ fl.departureTime }}</div>
                  <div class="text-sm font-bold text-slate-700">{{ fl.originCity }} ({{ fl.origin }})</div>
                  <div class="text-xs text-slate-500">Terminal {{ fl.originTerminal }}</div>
                </div>

                <div class="text-center px-4">
                  <div class="text-xs font-bold text-brand-600 flex items-center justify-center gap-1">
                    <lucide-icon [img]="ClockIcon" class="w-3.5 h-3.5"></lucide-icon>
                    {{ fl.duration }}
                  </div>
                  <div class="my-1 h-0.5 w-28 bg-slate-300 mx-auto"></div>
                  <div class="text-[11px] text-slate-500">
                    {{ fl.stops === 0 ? 'Non-Stop Direct' : fl.layoverDuration }}
                  </div>
                </div>

                <div class="text-right">
                  <div class="text-2xl font-extrabold text-slate-900">{{ fl.arrivalTime }}</div>
                  <div class="text-sm font-bold text-slate-700">{{ fl.destinationCity }} ({{ fl.destination }})</div>
                  <div class="text-xs text-slate-500">Terminal {{ fl.destinationTerminal }}</div>
                </div>
              </div>
            </div>

            <!-- Baggage & Amenities -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="p-4 rounded-2xl border border-slate-200 space-y-2">
                <div class="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <lucide-icon [img]="LuggageIcon" class="w-4 h-4 text-brand-600"></lucide-icon>
                  Baggage Allowance
                </div>
                <p class="text-sm font-semibold text-slate-800">Cabin Bag: {{ fl.baggage.cabin }}</p>
                <p class="text-sm font-semibold text-slate-800">Checked Bag: {{ fl.baggage.checkIn }}</p>
              </div>

              <div class="p-4 rounded-2xl border border-slate-200 space-y-2">
                <div class="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <lucide-icon [img]="SparklesIcon" class="w-4 h-4 text-brand-600"></lucide-icon>
                  In-Flight Amenities
                </div>
                <ul class="space-y-1 text-xs text-slate-700">
                  @for (am of fl.amenities; track am) {
                    <li class="flex items-center gap-1.5">
                      <lucide-icon [img]="CheckCircle2Icon" class="w-3.5 h-3.5 text-emerald-600"></lucide-icon>
                      <span>{{ am }}</span>
                    </li>
                  }
                </ul>
              </div>
            </div>

            <!-- Itemized Fare & Tax Breakdown -->
            <div class="p-5 rounded-2xl bg-slate-900 text-white space-y-3">
              <div class="text-xs font-bold uppercase tracking-wider text-sky-400">
                Per-Passenger Fare &amp; Tax Breakdown
              </div>
              <div class="space-y-1.5 text-sm">
                <div class="flex justify-between text-slate-300">
                  <span>Base Airline Tariff</span>
                  <span>{{ booking.formatPrice(fl.baseFare) }}</span>
                </div>
                <div class="flex justify-between text-slate-300">
                  <span>Airport UDF, PSF &amp; Fuel Surcharge (YQ/YR)</span>
                  <span>{{ booking.formatPrice(fl.taxesAndFees) }}</span>
                </div>
                <div class="flex justify-between text-slate-300">
                  <span>IATA GDS Ticketing Fee</span>
                  <span>{{ booking.formatPrice(fl.serviceCharge) }}</span>
                </div>
                <div class="pt-2 border-t border-slate-700 flex justify-between font-bold text-lg text-white">
                  <span>Total Per Traveler</span>
                  <span>{{ booking.formatPrice(fl.totalPrice) }}</span>
                </div>
              </div>
            </div>

            <div class="flex justify-end gap-3">
              <button
                type="button"
                (click)="detailModalFlight.set(null)"
                class="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700"
              >
                Close
              </button>
              <button
                type="button"
                (click)="proceedFromModal(fl)"
                class="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <lucide-icon [img]="ShieldCheckIcon" class="w-4 h-4"></lucide-icon>
                <span>Proceed to Passenger Checkout</span>
              </button>
            </div>
          </div>
        </app-modal>
      }
    </div>
  `,
})
export class FlightBookingPageComponent implements OnInit {
  readonly booking = inject(TravelBookingService);
  private readonly router = inject(Router);

  readonly PlaneIcon = Plane;
  readonly ArrowUpDownIcon = ArrowUpDown;
  readonly ShieldCheckIcon = ShieldCheck;
  readonly LuggageIcon = Luggage;
  readonly ClockIcon = Clock;
  readonly CheckCircle2Icon = CheckCircle2;
  readonly SparklesIcon = Sparkles;
  readonly ServerIcon = Server;

  readonly sortTabs: { id: SortOption; label: string }[] = [
    { id: 'recommended', label: 'Recommended' },
    { id: 'cheapest', label: 'Cheapest First' },
    { id: 'fastest', label: 'Fastest' },
  ];

  readonly offers = signal<FlightOffer[]>([]);
  readonly isLoading = signal(true);
  readonly sortBy = signal<SortOption>('recommended');
  readonly detailModalFlight = signal<FlightOffer | null>(null);

  readonly filters = signal<FlightFilterState>({
    maxPrice: 2500,
    stops: [],
    airlines: [],
    departureSlots: [],
    refundableOnly: false,
  });

  readonly availableAirlines = computed(() =>
    Array.from(new Set(this.offers().map((o) => o.airline)))
  );

  readonly filteredAndSortedOffers = computed(() => {
    const f = this.filters();
    const s = this.sortBy();
    const filtered = this.offers().filter((flight) => {
      if (flight.totalPrice > f.maxPrice) return false;
      if (f.refundableOnly && !flight.refundable) return false;
      if (f.stops.length > 0 && !f.stops.includes(flight.stops)) return false;
      if (f.airlines.length > 0 && !f.airlines.includes(flight.airline)) return false;
      if (f.departureSlots.length > 0) {
        const slot = this.getSlotForTime(flight.departureTime);
        if (!f.departureSlots.includes(slot)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (s === 'cheapest') return a.totalPrice - b.totalPrice;
      if (s === 'fastest') return a.durationMinutes - b.durationMinutes;
      return b.recommendedScore - a.recommendedScore;
    });
  });

  constructor() {
    effect(() => {
      const q = this.booking.flightQuery();
      void q.origin;
      void q.destination;
      void q.cabinClass;
      void q.specialFare;
      void q.directOnly;
      this.loadFlights();
    });
  }

  ngOnInit(): void {
    this.loadFlights();
  }

  async loadFlights(): Promise<void> {
    this.isLoading.set(true);
    const response = await gdsFlightService.searchFlights(this.booking.flightQuery());
    this.offers.set(response.offers);
    this.isLoading.set(false);
  }

  private getSlotForTime(timeStr: string): string {
    const hour = parseInt(timeStr.split(':')[0], 10);
    if (hour < 6) return 'night';
    if (hour < 12) return 'morning';
    if (hour < 18) return 'afternoon';
    return 'evening';
  }

  handleSelectFlight(flight: FlightOffer, fareOption: FareOption): void {
    this.booking.setSelectedFlight(flight);
    this.booking.setSelectedFareOption(fareOption);
    this.booking.triggerCloudTransition(
      `Locking ${flight.airline} (${flight.flightNumber}) Seat Inventory...`,
      () => {
        this.router.navigate(['/checkout']);
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    );
  }

  proceedFromModal(fl: FlightOffer): void {
    this.detailModalFlight.set(null);
    this.handleSelectFlight(fl, fl.fareOptions[0]);
  }

  resetFilters(): void {
    this.filters.set({
      maxPrice: 2500,
      stops: [],
      airlines: [],
      departureSlots: [],
      refundableOnly: false,
    });
  }
}

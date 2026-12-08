import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChanges,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideAngularModule,
  Plane,
  ChevronDown,
  ChevronUp,
  Check,
} from 'lucide-angular';
import { FlightOffer, FareOption } from '../../../../types/travel';
import { TravelBookingService } from '../../../services/travel-booking.service';

@Component({
  selector: 'app-flight-result-card',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    @if (chosenFare(); as fare) {
      <article class="rounded-2xl bg-[var(--fc-surface)] text-[var(--fc-ink)] border border-[var(--fc-rule-strong)] shadow-[var(--fc-shadow)] overflow-hidden transition-colors duration-200">
        <!-- Main Architectural Boarding-Pass Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <!-- Left 8 Columns: Flight Ledger -->
          <div class="lg:col-span-8 p-6 sm:p-7 flex flex-col justify-between gap-6">
            <!-- Header: Airline & Aircraft Metadata -->
            <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--fc-rule)]">
              <div class="flex items-center gap-3">
                <div
                  class="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-xs tracking-tight shrink-0"
                  [style.background-color]="flight.airlineColor"
                >
                  {{ flight.airlineCode }}
                </div>
                <div>
                  <h3 class="font-semibold text-[var(--fc-ink)] text-base leading-tight">
                    {{ flight.airline }}
                  </h3>
                  <p class="text-xs text-[var(--fc-ink-muted)] mt-0.5 tabular-nums">
                    Flight {{ flight.flightNumber }}, {{ flight.aircraft }} ({{ flight.cabinClass }})
                  </p>
                </div>
              </div>

              <div class="flex flex-wrap items-center gap-2 text-xs">
                <span class="px-3 py-1 rounded-full bg-[var(--fc-badge-bg)] border border-[var(--fc-rule)] text-[var(--fc-ink)] font-medium">
                  {{
                    flight.stops === 0
                      ? 'Direct flight'
                      : flight.stops + ' stop (' + flight.stopCities.join(', ') + ')'
                  }}
                </span>
                <span class="px-3 py-1 rounded-full bg-[var(--fc-badge-bg)] border border-[var(--fc-rule)] text-[var(--fc-ink-muted)] tabular-nums">
                  {{ flight.seatsLeft }} seats remaining
                </span>
              </div>
            </div>

            <!-- Center: Monumental Origin -> Destination Timetable -->
            <div class="grid grid-cols-1 sm:grid-cols-11 items-center gap-4 py-1">
              <!-- Departure -->
              <div class="sm:col-span-4 text-left">
                <div class="text-xs font-medium text-[var(--fc-ink-muted)]">
                  Departure ({{ flight.originTerminal }})
                </div>
                <div class="mt-1 flex items-baseline gap-2.5">
                  <span class="font-serif text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-[var(--fc-ink)] tabular-nums leading-none">
                    {{ flight.origin }}
                  </span>
                  <span class="text-lg font-semibold text-[var(--fc-ink)] tabular-nums">
                    {{ flight.departureTime }}
                  </span>
                </div>
                <div class="text-xs text-[var(--fc-ink-muted)] mt-1">
                  {{ flight.originCity }}
                </div>
              </div>

              <!-- Flight Arc -->
              <div class="sm:col-span-3 flex flex-col items-center justify-center px-2">
                <div class="text-xs font-medium text-[var(--fc-ink-muted)] tabular-nums mb-2">
                  {{ flight.duration }}
                </div>
                <div class="relative w-full flex items-center">
                  <div class="h-[1px] w-full bg-[var(--fc-rule-strong)]"></div>
                  <lucide-icon [img]="PlaneIcon" class="w-4 h-4 text-[var(--fc-accent)] mx-2 shrink-0 rotate-45"></lucide-icon>
                  <div class="h-[1px] w-full bg-[var(--fc-rule-strong)]"></div>
                </div>
                <div class="text-xs text-[var(--fc-ink-muted)] mt-2 text-center">
                  {{ flight.layoverDuration ? flight.layoverDuration : 'Non-stop sector' }}
                </div>
              </div>

              <!-- Arrival -->
              <div class="sm:col-span-4 sm:text-right">
                <div class="text-xs font-medium text-[var(--fc-ink-muted)]">
                  Arrival ({{ flight.destinationTerminal }})
                </div>
                <div class="mt-1 flex items-baseline sm:justify-end gap-2.5">
                  <span class="font-serif text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-[var(--fc-ink)] tabular-nums leading-none">
                    {{ flight.destination }}
                  </span>
                  <span class="text-lg font-semibold text-[var(--fc-ink)] tabular-nums">
                    {{ flight.arrivalTime }}
                  </span>
                </div>
                <div class="text-xs text-[var(--fc-ink-muted)] mt-1">
                  {{ flight.destinationCity }}
                </div>
              </div>
            </div>

            <!-- Footer Metadata Row -->
            <div class="pt-4 border-t border-[var(--fc-rule)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--fc-ink-muted)]">
              <div class="flex flex-wrap items-center gap-4">
                <span>
                  Cabin bag: <strong class="text-[var(--fc-ink)]">{{ fare.cabinBag }}</strong>
                </span>
                <span>
                  Check-in: <strong class="text-[var(--fc-ink)]">{{ fare.checkInBag }}</strong>
                </span>
                <span>
                  Cancellation: <strong class="text-[var(--fc-ink)]">{{ fare.cancellationFee }}</strong>
                </span>
              </div>

              <button
                type="button"
                (click)="viewDetails.emit(flight)"
                class="text-xs font-semibold text-[var(--fc-ink)] underline underline-offset-4 hover:text-[var(--fc-accent)] transition-colors duration-150 cursor-pointer"
              >
                View tax &amp; schedule breakdown
              </button>
            </div>
          </div>

          <!-- Right 4 Columns: Perforated Boarding Stub -->
          <div class="lg:col-span-4 relative border-t lg:border-t-0 lg:border-l border-dashed border-[var(--fc-rule-strong)] p-6 sm:p-7 flex flex-col justify-between gap-5 bg-[var(--fc-badge-bg)]">
            <span
              aria-hidden="true"
              class="hidden lg:block absolute -top-2.5 -left-2.5 w-5 h-5 rounded-full bg-slate-50 dark:bg-slate-950 border border-[var(--fc-rule-strong)]"
            ></span>
            <span
              aria-hidden="true"
              class="hidden lg:block absolute -bottom-2.5 -left-2.5 w-5 h-5 rounded-full bg-slate-50 dark:bg-slate-950 border border-[var(--fc-rule-strong)]"
            ></span>

            <div>
              <div class="text-xs font-medium text-[var(--fc-ink-muted)]">
                {{ fare.name }} fare per passenger
              </div>
              <div class="mt-1 font-serif text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-[var(--fc-ink)] tabular-nums leading-none">
                {{ booking.formatPrice(unitTotal) }}
              </div>
              <div class="text-xs text-[var(--fc-ink-muted)] mt-2 tabular-nums">
                Total {{ booking.formatPrice(grandTotal) }} for {{ totalPax }}
                {{ totalPax === 1 ? 'passenger' : 'passengers' }}, taxes included
              </div>
            </div>

            <div class="flex flex-col gap-2">
              <button
                type="button"
                (click)="selectFlight.emit({ flight, fareOption: fare })"
                class="w-full py-3 px-5 rounded-xl bg-[var(--fc-accent)] hover:bg-[var(--fc-accent-hover)] text-[var(--fc-accent-ink)] text-sm font-semibold transition-colors duration-150 btn-tactile cursor-pointer"
              >
                Select flight
              </button>

              <button
                type="button"
                (click)="showFares.set(!showFares())"
                class="w-full py-2.5 px-4 rounded-xl border border-[var(--fc-rule-strong)] hover:bg-[var(--fc-surface-hover)] text-xs font-semibold text-[var(--fc-ink)] flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer"
              >
                <span>Compare {{ flight.fareOptions.length }} fare tiers</span>
                @if (showFares()) {
                  <lucide-icon [img]="ChevronUpIcon" class="w-3.5 h-3.5"></lucide-icon>
                } @else {
                  <lucide-icon [img]="ChevronDownIcon" class="w-3.5 h-3.5"></lucide-icon>
                }
              </button>
            </div>
          </div>
        </div>

        <!-- Expandable Fare Tiers Ledger -->
        @if (showFares()) {
          <div class="border-t border-[var(--fc-rule-strong)] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--fc-rule)] bg-[var(--fc-surface)]">
            @for (option of flight.fareOptions; track option.id) {
              <div
                (click)="chosenFare.set(option)"
                [class]="
                  'p-5 cursor-pointer transition-colors duration-150 flex flex-col justify-between ' +
                  (fare.id === option.id
                    ? 'bg-[var(--fc-badge-bg)]'
                    : 'hover:bg-[var(--fc-surface-hover)]')
                "
              >
                <div>
                  <div class="flex items-baseline justify-between gap-2">
                    <span class="font-semibold text-[var(--fc-ink)] text-sm">
                      {{ option.name }}
                    </span>
                    <span class="text-2xl font-serif font-bold text-[var(--fc-ink)] tabular-nums">
                      {{ booking.formatPrice(flight.totalPrice + option.priceDelta) }}
                    </span>
                  </div>
                  <div class="text-xs text-[var(--fc-ink-muted)] mt-0.5 tabular-nums">
                    {{ option.cabin }} class, +{{ option.milesEarned }} miles
                  </div>

                  <ul class="mt-3.5 space-y-1.5 text-xs text-[var(--fc-ink-muted)]">
                    <li class="flex items-center gap-2">
                      <lucide-icon [img]="CheckIcon" class="w-3.5 h-3.5 text-[var(--fc-ink)] shrink-0"></lucide-icon>
                      <span>Check-in bag: {{ option.checkInBag }}</span>
                    </li>
                    <li class="flex items-center gap-2">
                      <lucide-icon [img]="CheckIcon" class="w-3.5 h-3.5 text-[var(--fc-ink)] shrink-0"></lucide-icon>
                      <span>Cancellation: {{ option.cancellationFee }}</span>
                    </li>
                    <li class="flex items-center gap-2">
                      <lucide-icon [img]="CheckIcon" class="w-3.5 h-3.5 text-[var(--fc-ink)] shrink-0"></lucide-icon>
                      <span>Date change: {{ option.dateChangeFee }}</span>
                    </li>
                    <li class="flex items-center gap-2">
                      <lucide-icon [img]="CheckIcon" class="w-3.5 h-3.5 text-[var(--fc-ink)] shrink-0"></lucide-icon>
                      <span>Seat: {{ option.seatSelection }}</span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  (click)="$event.stopPropagation(); selectFlight.emit({ flight, fareOption: option })"
                  [class]="
                    'mt-4 w-full py-2.5 rounded-xl text-xs font-semibold transition-colors duration-150 cursor-pointer ' +
                    (fare.id === option.id
                      ? 'bg-[var(--fc-ink)] text-[var(--fc-surface)]'
                      : 'border border-[var(--fc-rule-strong)] text-[var(--fc-ink)] hover:bg-[var(--fc-ink)] hover:text-[var(--fc-surface)]')
                  "
                >
                  Book {{ option.name }}
                </button>
              </div>
            }
          </div>
        }
      </article>
    }
  `,
})
export class FlightResultCardComponent implements OnChanges {
  @Input({ required: true }) flight!: FlightOffer;
  @Output() selectFlight = new EventEmitter<{ flight: FlightOffer; fareOption: FareOption }>();
  @Output() viewDetails = new EventEmitter<FlightOffer>();

  readonly booking = inject(TravelBookingService);
  readonly PlaneIcon = Plane;
  readonly ChevronDownIcon = ChevronDown;
  readonly ChevronUpIcon = ChevronUp;
  readonly CheckIcon = Check;

  readonly showFares = signal(false);
  readonly chosenFare = signal<FareOption | null>(null);

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['flight'] && this.flight?.fareOptions?.length) {
      this.chosenFare.set(this.flight.fareOptions[0]);
    }
  }

  get totalPax(): number {
    const p = this.booking.flightQuery().passengers;
    return p.adults + p.children + p.infants;
  }

  get unitTotal(): number {
    return this.flight.totalPrice + (this.chosenFare()?.priceDelta ?? 0);
  }

  get grandTotal(): number {
    return this.unitTotal * Math.max(1, this.totalPax);
  }
}

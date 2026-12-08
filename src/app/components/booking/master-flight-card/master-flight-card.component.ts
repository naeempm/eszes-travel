import {
  Component,
  Input,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  OnChanges,
  SimpleChanges,
  Inject,
  PLATFORM_ID,
  NgZone,
  inject,
  signal,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { LucideAngularModule, Plane, ArrowRight } from 'lucide-angular';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FlightOffer } from '../../../../types/travel';
import { TravelBookingService } from '../../../services/travel-booking.service';
import {
  RubberSegmentComponent,
  RubberSegmentItem,
} from '../../common/rubber-segment/rubber-segment.component';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-master-flight-card',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, RubberSegmentComponent],
  template: `
    @if (activeFlight; as flight) {
      <article
        #cardRef
        class="rounded-2xl bg-[var(--fc-surface)] text-[var(--fc-ink)] border border-[var(--fc-rule-strong)] shadow-[var(--fc-shadow)] overflow-hidden transition-colors duration-200"
      >
        <!-- Top Bar: Interactive Route Sector Selector -->
        <div class="px-5 sm:px-7 py-4 border-b border-[var(--fc-rule)] flex flex-wrap items-center justify-between gap-4">
          <div class="overflow-x-auto no-scrollbar max-w-full">
            <app-rubber-segment
              [items]="routeItems"
              [value]="flight.id"
              (valueChange)="onSelectRoute($event.value)"
              [trackColor]="isDark ? 'rgba(245, 242, 235, 0.08)' : 'rgba(20, 19, 17, 0.07)'"
              [thumbColor]="isDark ? '#F5F2EB' : '#141311'"
              [textColor]="isDark ? '#F5F2EB' : '#141311'"
              [activeTextColor]="isDark ? '#151412' : '#F7F4EE'"
              size="md"
              [radius]="999"
              [inset]="3"
              [equalSlots]="false"
              [stretch]="95"
              [squash]="3"
              [speed]="1"
              [glide]="75"
              [draggable]="true"
              ariaLabel="Select flight route"
            ></app-rubber-segment>
          </div>

          <div class="text-xs font-medium text-[var(--fc-ink-muted)] tabular-nums">
            Daily scheduled departure, {{ flight.onTimeRating }}% on-time record
          </div>
        </div>

        <!-- Main Architectural Boarding-Pass Body -->
        <div #contentRef class="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <!-- Left 8 Columns: Flight Timetable & Great-Circle Arc -->
          <div class="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-8">
            <!-- Carrier & Aircraft Row -->
            <div class="fc-animate-slot flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[var(--fc-rule)]">
              <div class="flex items-center gap-3.5">
                <div
                  class="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-xs tracking-tight shrink-0"
                  [style.background-color]="flight.airlineColor"
                >
                  {{ flight.airlineCode }}
                </div>
                <div>
                  <h3 class="text-base sm:text-lg font-semibold text-[var(--fc-ink)] leading-tight">
                    {{ flight.airline }}
                  </h3>
                  <p class="text-xs text-[var(--fc-ink-muted)] mt-0.5 tabular-nums">
                    Flight {{ flight.flightNumber }}, {{ flight.aircraft }}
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
                <span class="px-3 py-1 rounded-full bg-[var(--fc-badge-bg)] border border-[var(--fc-rule)] text-[var(--fc-ink-muted)]">
                  {{ flight.cabinClass }}
                </span>
              </div>
            </div>

            <!-- Monumental Origin -> Great-Circle Arc -> Destination -->
            <div class="fc-animate-slot grid grid-cols-1 sm:grid-cols-11 items-center gap-6 py-2">
              <!-- Origin -->
              <div class="sm:col-span-4 text-left">
                <div class="text-xs font-medium text-[var(--fc-ink-muted)]">
                  {{ flight.originCity }} ({{ flight.originTerminal }})
                </div>
                <div class="mt-1 font-serif text-5xl sm:text-6xl font-bold tracking-[-0.04em] text-[var(--fc-ink)] tabular-nums leading-none">
                  {{ flight.origin }}
                </div>
                <div class="mt-2 text-base font-semibold text-[var(--fc-ink)] tabular-nums">
                  Departs {{ flight.departureTime }}
                </div>
              </div>

              <!-- ScrollTrigger Great-Circle Flight Arc -->
              <div class="sm:col-span-3 flex flex-col items-center justify-center">
                <div class="text-xs font-medium text-[var(--fc-ink-muted)] tabular-nums mb-1">
                  {{ flight.duration }}
                </div>
                <svg
                  viewBox="0 0 220 56"
                  class="w-full max-w-[200px] h-14 overflow-visible"
                  aria-hidden="true"
                >
                  <path
                    d="M 12 44 Q 110 4 208 44"
                    fill="none"
                    stroke="var(--fc-rule)"
                    stroke-width="1.5"
                    stroke-dasharray="4 4"
                  />
                  <path
                    #arcPathRef
                    d="M 12 44 Q 110 4 208 44"
                    fill="none"
                    stroke="var(--fc-accent)"
                    stroke-width="2"
                    stroke-linecap="round"
                  />
                  <circle cx="12" cy="44" r="3.5" fill="var(--fc-ink)" />
                  <circle cx="208" cy="44" r="3.5" fill="var(--fc-accent)" />
                  <g #planeMarkerRef transform="translate(110, 24)">
                    <circle
                      cx="0"
                      cy="0"
                      r="11"
                      fill="var(--fc-surface)"
                      stroke="var(--fc-rule-strong)"
                      stroke-width="1"
                    />
                    <path
                      d="M-4 1 L4 0 L-4 -1 L-2 0 Z"
                      fill="var(--fc-accent)"
                      transform="scale(1.3)"
                    />
                  </g>
                </svg>
                <div class="text-xs text-[var(--fc-ink-muted)] mt-0.5">
                  {{ flight.baggage.checkIn }} check-in included
                </div>
              </div>

              <!-- Destination -->
              <div class="sm:col-span-4 sm:text-right">
                <div class="text-xs font-medium text-[var(--fc-ink-muted)]">
                  {{ flight.destinationCity }} ({{ flight.destinationTerminal }})
                </div>
                <div class="mt-1 font-serif text-5xl sm:text-6xl font-bold tracking-[-0.04em] text-[var(--fc-ink)] tabular-nums leading-none">
                  {{ flight.destination }}
                </div>
                <div class="mt-2 text-base font-semibold text-[var(--fc-ink)] tabular-nums">
                  Arrives {{ flight.arrivalTime }}
                </div>
              </div>
            </div>

            <!-- Bottom Ledger Specs -->
            <div class="fc-animate-slot pt-5 border-t border-[var(--fc-rule)] grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <div class="text-[var(--fc-ink-muted)]">Cabin baggage</div>
                <div class="font-semibold text-[var(--fc-ink)] mt-0.5">
                  {{ flight.baggage.cabin }}
                </div>
              </div>
              <div>
                <div class="text-[var(--fc-ink-muted)]">Checked baggage</div>
                <div class="font-semibold text-[var(--fc-ink)] mt-0.5">
                  {{ flight.baggage.checkIn }}
                </div>
              </div>
              <div>
                <div class="text-[var(--fc-ink-muted)]">Ticket flexibility</div>
                <div class="font-semibold text-[var(--fc-ink)] mt-0.5">
                  {{ flight.refundable ? 'Refundable fare' : 'Date change eligible' }}
                </div>
              </div>
              <div>
                <div class="text-[var(--fc-ink-muted)]">Availability</div>
                <div class="font-semibold text-[var(--fc-ink)] mt-0.5 tabular-nums">
                  {{ flight.seatsLeft }} seats at this tier
                </div>
              </div>
            </div>
          </div>

          <!-- Right 4 Columns: Perforated Boarding Pass Stub -->
          <div class="lg:col-span-4 relative border-t lg:border-t-0 lg:border-l border-dashed border-[var(--fc-rule-strong)] p-6 sm:p-8 flex flex-col justify-between gap-6 bg-[var(--fc-badge-bg)]">
            <span
              aria-hidden="true"
              class="hidden lg:block absolute -top-3 -left-3 w-6 h-6 rounded-full bg-slate-50 dark:bg-slate-950 border border-[var(--fc-rule-strong)]"
            ></span>
            <span
              aria-hidden="true"
              class="hidden lg:block absolute -bottom-3 -left-3 w-6 h-6 rounded-full bg-slate-50 dark:bg-slate-950 border border-[var(--fc-rule-strong)]"
            ></span>

            <div class="fc-animate-slot space-y-2">
              <div class="text-xs font-medium text-[var(--fc-ink-muted)]">
                All-inclusive fare per passenger
              </div>
              <div class="font-serif text-5xl sm:text-6xl font-bold tracking-[-0.04em] text-[var(--fc-ink)] tabular-nums leading-none">
                {{ booking.formatPrice(flight.totalPrice) }}
              </div>
              <p class="text-xs text-[var(--fc-ink-muted)] leading-relaxed pt-1">
                Includes base fare, carrier fuel charges, and airport taxes ({{ booking.formatPrice(flight.taxesAndFees) }}) for {{ flight.originCity }} to {{ flight.destinationCity }}.
              </p>
            </div>

            <div class="fc-animate-slot space-y-2.5">
              <button
                type="button"
                (click)="bookFlight(flight)"
                class="w-full py-3.5 px-6 rounded-xl bg-[var(--fc-accent)] hover:bg-[var(--fc-accent-hover)] text-[var(--fc-accent-ink)] text-sm font-semibold flex items-center justify-center gap-2 transition-colors duration-150 btn-tactile cursor-pointer"
              >
                <span>Book {{ flight.origin }} to {{ flight.destination }}</span>
                <lucide-icon [img]="ArrowRightIcon" class="w-4 h-4"></lucide-icon>
              </button>

              <button
                type="button"
                (click)="compareSchedules(flight)"
                class="w-full py-3 px-5 rounded-xl border border-[var(--fc-rule-strong)] hover:bg-[var(--fc-surface-hover)] text-xs font-semibold text-[var(--fc-ink)] flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer"
              >
                <lucide-icon [img]="PlaneIcon" class="w-3.5 h-3.5"></lucide-icon>
                <span>Compare all {{ flight.origin }}–{{ flight.destination }} schedules</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    }
  `,
})
export class MasterFlightCardComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input({ required: true }) flights: FlightOffer[] = [];

  @ViewChild('cardRef') cardRef?: ElementRef<HTMLElement>;
  @ViewChild('arcPathRef') arcPathRef?: ElementRef<SVGPathElement>;
  @ViewChild('planeMarkerRef') planeMarkerRef?: ElementRef<SVGGElement>;
  @ViewChild('contentRef') contentRef?: ElementRef<HTMLDivElement>;

  readonly booking = inject(TravelBookingService);
  private readonly router = inject(Router);
  readonly PlaneIcon = Plane;
  readonly ArrowRightIcon = ArrowRight;

  readonly selectedId = signal<string>('');
  private gsapCtx: gsap.Context | null = null;

  constructor(
    @Inject(PLATFORM_ID) private platformId: object,
    private ngZone: NgZone
  ) {}

  get isDark(): boolean {
    return this.booking.theme() === 'dark';
  }

  get activeFlight(): FlightOffer | undefined {
    const id = this.selectedId();
    return this.flights.find((f) => f.id === id) || this.flights[0];
  }

  get routeItems(): RubberSegmentItem[] {
    return this.flights.map((f) => ({
      value: f.id,
      label: `${f.origin} to ${f.destination}`,
    }));
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['flights'] && this.flights.length && !this.selectedId()) {
      this.selectedId.set(this.flights[0].id);
    }
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (!this.cardRef?.nativeElement || !this.arcPathRef?.nativeElement || !this.planeMarkerRef?.nativeElement) {
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      this.gsapCtx = gsap.context(() => {
        const arc = this.arcPathRef!.nativeElement;
        const marker = this.planeMarkerRef!.nativeElement;
        const card = this.cardRef!.nativeElement;

        const pathLength = arc.getTotalLength() || 260;
        gsap.set(arc, {
          strokeDasharray: pathLength,
          strokeDashoffset: pathLength * 0.35,
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: 'top 85%',
            end: 'bottom 25%',
            scrub: 0.6,
          },
        });

        tl.fromTo(
          arc,
          { strokeDashoffset: pathLength * 0.65 },
          { strokeDashoffset: 0, ease: 'none' },
          0
        ).fromTo(
          marker,
          { x: -48, y: 8 },
          { x: 48, y: -4, ease: 'none' },
          0
        );
      }, this.cardRef!.nativeElement);
    });
  }

  onSelectRoute(val: string): void {
    if (this.selectedId() === val) return;
    this.selectedId.set(val);

    if (!isPlatformBrowser(this.platformId)) return;
    this.ngZone.runOutsideAngular(() => {
      requestAnimationFrame(() => {
        if (!this.contentRef?.nativeElement) return;
        gsap.fromTo(
          this.contentRef.nativeElement.querySelectorAll('.fc-animate-slot'),
          { y: 10, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.32,
            stagger: 0.04,
            ease: 'expo.out',
            clearProps: 'transform',
          }
        );
      });
    });
  }

  bookFlight(flight: FlightOffer): void {
    this.booking.setSelectedFlight(flight);
    this.router.navigate(['/checkout'], { queryParams: { type: 'flight' } });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  compareSchedules(flight: FlightOffer): void {
    this.booking.setFlightQuery((prev) => ({
      ...prev,
      origin: flight.origin,
      destination: flight.destination,
    }));
    this.router.navigate(['/flights']);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  ngOnDestroy(): void {
    this.gsapCtx?.revert();
  }
}

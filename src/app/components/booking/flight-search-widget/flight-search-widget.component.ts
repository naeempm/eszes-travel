import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  NgZone,
  OnDestroy,
  Output,
  PLATFORM_ID,
  ViewChild,
  inject,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import {
  LucideAngularModule,
  ArrowLeftRight,
  Search,
  Plus,
  Trash2,
  Check,
} from 'lucide-angular';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TravelBookingService } from '../../../services/travel-booking.service';
import { SpecialFareType, TripType } from '../../../../types/travel';
import { AirportAutocompleteComponent } from '../airport-autocomplete/airport-autocomplete.component';
import { DateRangePickerComponent } from '../date-range-picker/date-range-picker.component';
import { PassengerSelectorComponent } from '../passenger-selector/passenger-selector.component';
import { RubberSegmentComponent } from '../../common/rubber-segment/rubber-segment.component';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-flight-search-widget',
  standalone: true,
  imports: [
    LucideAngularModule,
    AirportAutocompleteComponent,
    DateRangePickerComponent,
    PassengerSelectorComponent,
    RubberSegmentComponent,
  ],
  template: `
    <form
      #formEl
      (submit)="handleSubmit($event)"
      class="rounded-2xl bg-[var(--fc-surface)] text-[var(--fc-ink)] border border-[var(--fc-rule-strong)] shadow-[var(--fc-shadow)] transition-colors duration-200"
    >
      <!-- Top Bar -->
      <div class="px-5 py-3.5 border-b border-[var(--fc-rule)] flex flex-wrap items-center justify-between gap-3">
        <app-rubber-segment
          [items]="tripTypeItems"
          [value]="booking.flightQuery().tripType"
          (valueChange)="handleTripTypeChange($event.value)"
          [trackColor]="isDark ? 'rgba(245, 242, 235, 0.08)' : 'rgba(20, 19, 17, 0.07)'"
          [thumbColor]="isDark ? '#F5F2EB' : '#141311'"
          [textColor]="isDark ? '#F5F2EB' : '#141311'"
          [activeTextColor]="isDark ? '#151412' : '#F7F4EE'"
          size="sm"
          [radius]="999"
          [inset]="3"
          [equalSlots]="false"
          [stretch]="90"
          [squash]="3"
          [speed]="1"
          [glide]="70"
          [draggable]="true"
          ariaLabel="Trip type"
        ></app-rubber-segment>

        <label class="inline-flex items-center gap-2 text-xs font-medium text-[var(--fc-ink)] cursor-pointer select-none">
          <input
            type="checkbox"
            [checked]="!!booking.flightQuery().directOnly"
            (change)="toggleDirectOnly($event)"
            class="sr-only peer"
          />
          <span class="w-4 h-4 rounded border border-[var(--fc-rule-strong)] bg-[var(--fc-badge-bg)] peer-checked:bg-[var(--fc-ink)] peer-checked:border-[var(--fc-ink)] flex items-center justify-center transition-colors duration-150">
            @if (booking.flightQuery().directOnly) {
              <lucide-icon [img]="CheckIcon" class="w-3 h-3 text-[var(--fc-surface)]"></lucide-icon>
            }
          </span>
          <span>Direct flights only</span>
        </label>
      </div>

      <!-- Main Timetable Grid -->
      @if (booking.flightQuery().tripType !== 'multi-city') {
        <div class="flex flex-col lg:flex-row items-stretch divide-y lg:divide-y-0 lg:divide-x divide-[var(--fc-rule)]">
          <div class="relative flex flex-col sm:flex-row items-stretch divide-y sm:divide-y-0 sm:divide-x divide-[var(--fc-rule)] flex-[1.5]">
            <app-airport-autocomplete
              label="From"
              [value]="booking.flightQuery().origin"
              [excludeCode]="booking.flightQuery().destination"
              (codeChange)="setOrigin($event)"
            ></app-airport-autocomplete>

            <button
              type="button"
              (click)="handleSwapAirports()"
              class="self-center sm:absolute sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 z-10 my-1 sm:my-0 w-8 h-8 rounded-full bg-[var(--fc-surface)] hover:bg-[var(--fc-surface-hover)] border border-[var(--fc-rule-strong)] text-[var(--fc-ink)] flex items-center justify-center shadow-sm transition-transform duration-200 hover:rotate-180 active:scale-95 cursor-pointer"
              title="Swap origin and destination"
            >
              <lucide-icon [img]="ArrowLeftRightIcon" class="w-3.5 h-3.5"></lucide-icon>
            </button>

            <app-airport-autocomplete
              label="To"
              [value]="booking.flightQuery().destination"
              [excludeCode]="booking.flightQuery().origin"
              (codeChange)="setDestination($event)"
            ></app-airport-autocomplete>
          </div>

          <app-date-range-picker
            [departureDate]="booking.flightQuery().departureDate"
            [returnDate]="booking.flightQuery().returnDate"
            [isRoundTrip]="booking.flightQuery().tripType === 'round-trip'"
            (departureChange)="setDepartureDate($event)"
            (returnChange)="setReturnDate($event)"
          ></app-date-range-picker>

          <app-passenger-selector
            [passengers]="booking.flightQuery().passengers"
            [cabinClass]="booking.flightQuery().cabinClass"
            (passengersChange)="setPassengers($event)"
            (cabinChange)="setCabin($event)"
          ></app-passenger-selector>
        </div>
      } @else {
        <div class="divide-y divide-[var(--fc-rule)]">
          @for (leg of booking.flightQuery().multiCityLegs; track leg.id; let idx = $index) {
            <div class="grid grid-cols-1 md:grid-cols-12 items-stretch divide-y md:divide-y-0 md:divide-x divide-[var(--fc-rule)]">
              <div class="md:col-span-1 flex items-center px-5 py-3 text-xs font-semibold text-[var(--fc-ink-muted)]">
                Leg {{ idx + 1 }}
              </div>
              <div class="md:col-span-4">
                <app-airport-autocomplete
                  label="From"
                  [value]="leg.origin"
                  (codeChange)="updateLeg(leg.id, 'origin', $event)"
                ></app-airport-autocomplete>
              </div>
              <div class="md:col-span-4">
                <app-airport-autocomplete
                  label="To"
                  [value]="leg.destination"
                  (codeChange)="updateLeg(leg.id, 'destination', $event)"
                ></app-airport-autocomplete>
              </div>
              <div class="md:col-span-2">
                <label class="block h-full px-5 py-4 hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-pointer">
                  <span class="block text-xs font-medium text-[var(--fc-ink-muted)]">Departure</span>
                  <input
                    type="date"
                    [value]="leg.departureDate"
                    (change)="onLegDateChange(leg.id, $event)"
                    class="mt-1.5 w-full bg-transparent font-serif text-lg font-bold text-[var(--fc-ink)] tabular-nums focus:outline-none cursor-pointer"
                  />
                </label>
              </div>
              <div class="md:col-span-1 flex items-center justify-center p-3">
                @if (booking.flightQuery().multiCityLegs.length > 2) {
                  <button
                    type="button"
                    (click)="handleRemoveMultiCityLeg(leg.id)"
                    class="p-2 rounded-lg text-[var(--fc-ink-muted)] hover:text-[var(--fc-accent)] hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-pointer"
                    title="Remove sector"
                  >
                    <lucide-icon [img]="Trash2Icon" class="w-4 h-4"></lucide-icon>
                  </button>
                }
              </div>
            </div>
          }

          <div class="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
            <button
              type="button"
              (click)="handleAddMultiCityLeg()"
              class="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--fc-ink)] hover:text-[var(--fc-accent)] py-2 transition-colors duration-150 cursor-pointer"
            >
              <lucide-icon [img]="PlusIcon" class="w-4 h-4"></lucide-icon>
              <span>Add flight sector</span>
            </button>

            <div class="w-full sm:w-64 border border-[var(--fc-rule)] rounded-xl overflow-hidden">
              <app-passenger-selector
                [passengers]="booking.flightQuery().passengers"
                [cabinClass]="booking.flightQuery().cabinClass"
                (passengersChange)="setPassengers($event)"
                (cabinChange)="setCabin($event)"
              ></app-passenger-selector>
            </div>
          </div>
        </div>
      }

      <!-- Bottom Bar -->
      <div class="px-5 py-3.5 border-t border-[var(--fc-rule)] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-xs font-medium text-[var(--fc-ink-muted)] mr-2">
            Fare type
          </span>
          @for (sf of specialFares; track sf.id) {
            <button
              type="button"
              (click)="setSpecialFare(sf.id)"
              [class]="
                'px-3 py-1.5 rounded-full text-xs font-semibold transition-colors duration-150 cursor-pointer ' +
                (booking.flightQuery().specialFare === sf.id
                  ? 'bg-[var(--fc-ink)] text-[var(--fc-surface)]'
                  : 'bg-transparent text-[var(--fc-ink-muted)] hover:text-[var(--fc-ink)] hover:bg-[var(--fc-badge-bg)]')
              "
            >
              {{ sf.label }}
            </button>
          }
        </div>

        <button
          type="submit"
          class="px-7 py-3 rounded-xl bg-[var(--fc-accent)] hover:bg-[var(--fc-accent-hover)] text-[var(--fc-accent-ink)] font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors duration-150 btn-tactile shrink-0 cursor-pointer"
        >
          <lucide-icon [img]="SearchIcon" class="w-4 h-4"></lucide-icon>
          <span>Search flights</span>
        </button>
      </div>
    </form>
  `,
})
export class FlightSearchWidgetComponent implements AfterViewInit, OnDestroy {
  readonly booking = inject(TravelBookingService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly ngZone = inject(NgZone);

  @Output() searched = new EventEmitter<void>();
  @ViewChild('formEl', { static: true }) formRef!: ElementRef<HTMLFormElement>;

  readonly ArrowLeftRightIcon = ArrowLeftRight;
  readonly SearchIcon = Search;
  readonly PlusIcon = Plus;
  readonly Trash2Icon = Trash2;
  readonly CheckIcon = Check;

  readonly tripTypeItems = [
    { value: 'round-trip', label: 'Round trip' },
    { value: 'one-way', label: 'One way' },
    { value: 'multi-city', label: 'Multi-city' },
  ];

  readonly specialFares: { id: SpecialFareType; label: string }[] = [
    { id: 'Regular', label: 'Regular' },
    { id: 'Armed Forces', label: 'Armed forces' },
    { id: 'Senior Citizen', label: 'Senior citizen' },
    { id: 'Student', label: 'Student' },
    { id: 'Corporate', label: 'Corporate' },
  ];

  private gsapCtx?: gsap.Context;

  get isDark(): boolean {
    return this.booking.theme() === 'dark';
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.ngZone.runOutsideAngular(() => {
      this.gsapCtx = gsap.context(() => {
        gsap.fromTo(
          this.formRef.nativeElement,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, ease: 'expo.out', clearProps: 'transform' }
        );
      }, this.formRef.nativeElement);
    });
  }

  ngOnDestroy(): void {
    this.gsapCtx?.revert();
  }

  handleTripTypeChange(val: string): void {
    this.booking.updateFlightQuery((prev) => ({ ...prev, tripType: val as TripType }));
  }

  toggleDirectOnly(e: Event): void {
    const checked = (e.target as HTMLInputElement).checked;
    this.booking.updateFlightQuery((prev) => ({ ...prev, directOnly: checked }));
  }

  setOrigin(code: string): void {
    this.booking.updateFlightQuery((prev) => ({ ...prev, origin: code }));
  }

  setDestination(code: string): void {
    this.booking.updateFlightQuery((prev) => ({ ...prev, destination: code }));
  }

  handleSwapAirports(): void {
    this.booking.updateFlightQuery((prev) => ({
      ...prev,
      origin: prev.destination,
      destination: prev.origin,
    }));
  }

  setDepartureDate(date: string): void {
    this.booking.updateFlightQuery((prev) => ({ ...prev, departureDate: date }));
  }

  setReturnDate(date: string): void {
    this.booking.updateFlightQuery((prev) => ({ ...prev, returnDate: date }));
  }

  setPassengers(passengers: any): void {
    this.booking.updateFlightQuery((prev) => ({ ...prev, passengers }));
  }

  setCabin(cabinClass: any): void {
    this.booking.updateFlightQuery((prev) => ({ ...prev, cabinClass }));
  }

  setSpecialFare(specialFare: SpecialFareType): void {
    this.booking.updateFlightQuery((prev) => ({ ...prev, specialFare }));
  }

  updateLeg(id: string, field: 'origin' | 'destination' | 'departureDate', val: string): void {
    this.booking.updateFlightQuery((prev) => ({
      ...prev,
      multiCityLegs: prev.multiCityLegs.map((l) =>
        l.id === id ? { ...l, [field]: val } : l
      ),
    }));
  }

  onLegDateChange(id: string, e: Event): void {
    this.updateLeg(id, 'departureDate', (e.target as HTMLInputElement).value);
  }

  handleAddMultiCityLeg(): void {
    const legs = this.booking.flightQuery().multiCityLegs;
    if (legs.length >= 4) {
      this.booking.showToast('Maximum 4 sectors', 'Multi-city search supports up to 4 flight sectors.', 'info');
      return;
    }
    const lastLeg = legs[legs.length - 1];
    this.booking.updateFlightQuery((prev) => ({
      ...prev,
      multiCityLegs: [
        ...prev.multiCityLegs,
        {
          id: `leg-${Date.now()}`,
          origin: lastLeg ? lastLeg.destination : 'DXB',
          destination: 'LHR',
          departureDate: '2026-12-03',
        },
      ],
    }));
  }

  handleRemoveMultiCityLeg(id: string): void {
    if (this.booking.flightQuery().multiCityLegs.length <= 2) return;
    this.booking.updateFlightQuery((prev) => ({
      ...prev,
      multiCityLegs: prev.multiCityLegs.filter((l) => l.id !== id),
    }));
  }

  handleSubmit(e: Event): void {
    e.preventDefault();
    const q = this.booking.flightQuery();
    if (q.origin === q.destination && q.tripType !== 'multi-city') {
      this.booking.showToast('Identical route', 'Origin and destination airports must be different.', 'error');
      return;
    }
    this.searched.emit();
    if (!this.router.url.startsWith('/flights')) {
      this.router.navigateByUrl('/flights');
      if (isPlatformBrowser(this.platformId)) window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      this.booking.showToast(
        'Schedules updated',
        `Showing flights from ${q.origin} to ${q.destination} (${q.cabinClass}).`
      );
    }
  }
}

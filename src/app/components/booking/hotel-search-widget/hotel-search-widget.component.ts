import {
  Component,
  EventEmitter,
  Output,
  ElementRef,
  ViewChild,
  HostListener,
  inject,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LucideAngularModule, Search, Plus, Minus } from 'lucide-angular';
import { TravelBookingService } from '../../../services/travel-booking.service';

const POPULAR_HOTEL_CITIES = [
  'Dubai',
  'Zermatt',
  'Malé & Atolls',
  'Kumarakom, Kerala',
  'Singapore',
  'Santorini',
  'Paris',
  'Bali',
  'Tokyo',
];

@Component({
  selector: 'app-hotel-search-widget',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <form
      (submit)="handleSubmit($event)"
      class="rounded-2xl bg-[var(--fc-surface)] text-[var(--fc-ink)] border border-[var(--fc-rule-strong)] shadow-[var(--fc-shadow)] transition-colors duration-200"
    >
      <!-- Main Architectural Ledger Grid -->
      <div class="flex flex-col lg:flex-row items-stretch divide-y lg:divide-y-0 lg:divide-x divide-[var(--fc-rule)]">
        <!-- Destination -->
        <label class="flex-[1.4] min-w-0 px-5 py-4 bg-transparent hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-text">
          <span class="block text-xs font-medium text-[var(--fc-ink-muted)]">
            Destination, city or resort
          </span>
          <input
            type="text"
            [value]="booking.hotelQuery().destination"
            (input)="onDestinationChange($any($event.target).value)"
            placeholder="Dubai, Zermatt, Maldives"
            class="mt-1.5 w-full bg-transparent font-serif font-bold text-[var(--fc-ink)] text-xl sm:text-2xl tracking-[-0.02em] placeholder-[var(--fc-ink-muted)]/60 focus:outline-none"
          />
          <span class="block text-xs text-[var(--fc-ink-muted)] mt-1 truncate">
            Direct Hotelbeds &amp; TBO contracts
          </span>
        </label>

        <!-- Check-in -->
        <label class="flex-[0.85] min-w-0 px-5 py-4 bg-transparent hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-pointer">
          <span class="block text-xs font-medium text-[var(--fc-ink-muted)]">
            Check-in
          </span>
          <input
            type="date"
            [value]="booking.hotelQuery().checkIn"
            (input)="onCheckInChange($any($event.target).value)"
            class="mt-1.5 w-full bg-transparent font-serif font-bold text-[var(--fc-ink)] text-xl sm:text-2xl tracking-[-0.02em] tabular-nums focus:outline-none cursor-pointer"
          />
          <span class="block text-xs text-[var(--fc-ink-muted)] mt-1">From 14:00</span>
        </label>

        <!-- Check-out -->
        <label class="flex-[0.85] min-w-0 px-5 py-4 bg-transparent hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-pointer">
          <span class="block text-xs font-medium text-[var(--fc-ink-muted)]">
            Check-out
          </span>
          <input
            type="date"
            [min]="booking.hotelQuery().checkIn"
            [value]="booking.hotelQuery().checkOut"
            (input)="onCheckOutChange($any($event.target).value)"
            class="mt-1.5 w-full bg-transparent font-serif font-bold text-[var(--fc-ink)] text-xl sm:text-2xl tracking-[-0.02em] tabular-nums focus:outline-none cursor-pointer"
          />
          <span class="block text-xs text-[var(--fc-ink-muted)] mt-1">Late check-out ready</span>
        </label>

        <!-- Rooms & Guests Popover -->
        <div #guestsRef class="relative flex-[1.15] min-w-0">
          <button
            type="button"
            (click)="isGuestsOpen.set(!isGuestsOpen())"
            class="w-full h-full text-left px-5 py-4 bg-transparent hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-pointer"
          >
            <div class="text-xs font-medium text-[var(--fc-ink-muted)]">
              Rooms &amp; guests
            </div>
            <div class="mt-1.5 font-serif font-bold text-[var(--fc-ink)] text-xl sm:text-2xl tracking-[-0.02em] tabular-nums truncate">
              {{ totalGuests() }} {{ totalGuests() === 1 ? 'guest' : 'guests' }}, {{ booking.hotelQuery().rooms }}
              {{ booking.hotelQuery().rooms === 1 ? 'room' : 'rooms' }}
            </div>
            <div class="text-xs text-[var(--fc-ink-muted)] truncate mt-1">
              {{ booking.hotelQuery().adults }} {{ booking.hotelQuery().adults === 1 ? 'adult' : 'adults' }},
              {{ booking.hotelQuery().children }} {{ booking.hotelQuery().children === 1 ? 'child' : 'children' }}
            </div>
          </button>

          @if (isGuestsOpen()) {
            <div class="absolute right-0 top-full mt-2 w-80 sm:w-88 bg-[var(--fc-surface-elevated)] rounded-2xl shadow-[var(--fc-shadow)] border border-[var(--fc-rule-strong)] p-5 z-50 space-y-4 text-[var(--fc-ink)]">
              <div class="flex items-center justify-between pb-2.5 border-b border-[var(--fc-rule)]">
                <div class="text-xs font-semibold text-[var(--fc-ink)]">
                  Stay party
                </div>
                <span class="text-xs text-[var(--fc-ink-muted)]">Up to 8 rooms</span>
              </div>

              <div class="space-y-3.5">
                <!-- Rooms -->
                <div class="flex items-center justify-between">
                  <div>
                    <div class="text-sm font-semibold text-[var(--fc-ink)]">Rooms</div>
                    <div class="text-xs text-[var(--fc-ink-muted)]">Total rooms required</div>
                  </div>
                  <div class="flex items-center gap-3">
                    <button
                      type="button"
                      [disabled]="booking.hotelQuery().rooms <= 1"
                      (click)="updateRooms(-1)"
                      class="w-8 h-8 rounded-full border border-[var(--fc-rule-strong)] flex items-center justify-center text-[var(--fc-ink)] hover:bg-[var(--fc-surface-hover)] disabled:opacity-30 transition-colors cursor-pointer"
                    >
                      <lucide-icon [img]="MinusIcon" class="w-3.5 h-3.5"></lucide-icon>
                    </button>
                    <span class="w-6 text-center font-semibold text-sm text-[var(--fc-ink)] tabular-nums">
                      {{ booking.hotelQuery().rooms }}
                    </span>
                    <button
                      type="button"
                      [disabled]="booking.hotelQuery().rooms >= 8"
                      (click)="updateRooms(1)"
                      class="w-8 h-8 rounded-full border border-[var(--fc-rule-strong)] flex items-center justify-center text-[var(--fc-ink)] hover:bg-[var(--fc-surface-hover)] disabled:opacity-30 transition-colors cursor-pointer"
                    >
                      <lucide-icon [img]="PlusIcon" class="w-3.5 h-3.5"></lucide-icon>
                    </button>
                  </div>
                </div>

                <!-- Adults -->
                <div class="flex items-center justify-between pt-2.5 border-t border-[var(--fc-rule)]">
                  <div>
                    <div class="text-sm font-semibold text-[var(--fc-ink)]">Adults</div>
                    <div class="text-xs text-[var(--fc-ink-muted)]">12 years and older</div>
                  </div>
                  <div class="flex items-center gap-3">
                    <button
                      type="button"
                      [disabled]="booking.hotelQuery().adults <= 1"
                      (click)="updateAdults(-1)"
                      class="w-8 h-8 rounded-full border border-[var(--fc-rule-strong)] flex items-center justify-center text-[var(--fc-ink)] hover:bg-[var(--fc-surface-hover)] disabled:opacity-30 transition-colors cursor-pointer"
                    >
                      <lucide-icon [img]="MinusIcon" class="w-3.5 h-3.5"></lucide-icon>
                    </button>
                    <span class="w-6 text-center font-semibold text-sm text-[var(--fc-ink)] tabular-nums">
                      {{ booking.hotelQuery().adults }}
                    </span>
                    <button
                      type="button"
                      [disabled]="booking.hotelQuery().adults >= 16"
                      (click)="updateAdults(1)"
                      class="w-8 h-8 rounded-full border border-[var(--fc-rule-strong)] flex items-center justify-center text-[var(--fc-ink)] hover:bg-[var(--fc-surface-hover)] disabled:opacity-30 transition-colors cursor-pointer"
                    >
                      <lucide-icon [img]="PlusIcon" class="w-3.5 h-3.5"></lucide-icon>
                    </button>
                  </div>
                </div>

                <!-- Children -->
                <div class="flex items-center justify-between pt-2.5 border-t border-[var(--fc-rule)]">
                  <div>
                    <div class="text-sm font-semibold text-[var(--fc-ink)]">Children</div>
                    <div class="text-xs text-[var(--fc-ink-muted)]">0 to 11 years</div>
                  </div>
                  <div class="flex items-center gap-3">
                    <button
                      type="button"
                      [disabled]="booking.hotelQuery().children <= 0"
                      (click)="updateChildren(-1)"
                      class="w-8 h-8 rounded-full border border-[var(--fc-rule-strong)] flex items-center justify-center text-[var(--fc-ink)] hover:bg-[var(--fc-surface-hover)] disabled:opacity-30 transition-colors cursor-pointer"
                    >
                      <lucide-icon [img]="MinusIcon" class="w-3.5 h-3.5"></lucide-icon>
                    </button>
                    <span class="w-6 text-center font-semibold text-sm text-[var(--fc-ink)] tabular-nums">
                      {{ booking.hotelQuery().children }}
                    </span>
                    <button
                      type="button"
                      [disabled]="booking.hotelQuery().children >= 8"
                      (click)="updateChildren(1)"
                      class="w-8 h-8 rounded-full border border-[var(--fc-rule-strong)] flex items-center justify-center text-[var(--fc-ink)] hover:bg-[var(--fc-surface-hover)] disabled:opacity-30 transition-colors cursor-pointer"
                    >
                      <lucide-icon [img]="PlusIcon" class="w-3.5 h-3.5"></lucide-icon>
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="button"
                (click)="isGuestsOpen.set(false)"
                class="w-full py-2.5 rounded-xl bg-[var(--fc-accent)] hover:bg-[var(--fc-accent-hover)] text-[var(--fc-accent-ink)] text-xs font-semibold transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          }
        </div>
      </div>

      <!-- Bottom Bar: Quick Destination Filter Chips + Primary CTA -->
      <div class="px-5 py-3.5 border-t border-[var(--fc-rule)] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-xs font-medium text-[var(--fc-ink-muted)] mr-2">
            Destinations
          </span>
          @for (city of popularHotelCities; track city) {
            <button
              type="button"
              (click)="onDestinationChange(city)"
              [class]="
                'px-3 py-1.5 rounded-full text-xs font-semibold transition-colors duration-150 cursor-pointer ' +
                (booking.hotelQuery().destination.toLowerCase() === city.toLowerCase()
                  ? 'bg-[var(--fc-ink)] text-[var(--fc-surface)]'
                  : 'bg-transparent text-[var(--fc-ink-muted)] hover:text-[var(--fc-ink)] hover:bg-[var(--fc-badge-bg)]')
              "
            >
              {{ city }}
            </button>
          }
          <button
            type="button"
            (click)="onDestinationChange('')"
            class="px-3 py-1.5 rounded-full text-xs font-semibold text-[var(--fc-accent)] hover:bg-[var(--fc-badge-bg)] transition-colors duration-150 cursor-pointer"
          >
            All resorts
          </button>
        </div>

        <button
          type="submit"
          class="px-7 py-3 rounded-xl bg-[var(--fc-accent)] hover:bg-[var(--fc-accent-hover)] text-[var(--fc-accent-ink)] font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors duration-150 btn-tactile shrink-0 cursor-pointer"
        >
          <lucide-icon [img]="SearchIcon" class="w-4 h-4"></lucide-icon>
          <span>Search hotels</span>
        </button>
      </div>
    </form>
  `,
})
export class HotelSearchWidgetComponent {
  @Output() searched = new EventEmitter<void>();
  @ViewChild('guestsRef') guestsRef?: ElementRef<HTMLDivElement>;

  readonly booking = inject(TravelBookingService);
  private readonly router = inject(Router);

  readonly SearchIcon = Search;
  readonly PlusIcon = Plus;
  readonly MinusIcon = Minus;
  readonly popularHotelCities = POPULAR_HOTEL_CITIES;

  readonly isGuestsOpen = signal(false);
  readonly totalGuests = computed(
    () => this.booking.hotelQuery().adults + this.booking.hotelQuery().children
  );

  @HostListener('document:mousedown', ['$event'])
  onDocumentMouseDown(event: MouseEvent): void {
    if (
      this.isGuestsOpen() &&
      this.guestsRef?.nativeElement &&
      !this.guestsRef.nativeElement.contains(event.target as Node)
    ) {
      this.isGuestsOpen.set(false);
    }
  }

  onDestinationChange(destination: string): void {
    this.booking.setHotelQuery((prev) => ({ ...prev, destination }));
  }

  onCheckInChange(checkIn: string): void {
    this.booking.setHotelQuery((prev) => ({ ...prev, checkIn }));
  }

  onCheckOutChange(checkOut: string): void {
    this.booking.setHotelQuery((prev) => ({ ...prev, checkOut }));
  }

  updateRooms(delta: number): void {
    this.booking.setHotelQuery((prev) => ({
      ...prev,
      rooms: Math.max(1, Math.min(8, prev.rooms + delta)),
    }));
  }

  updateAdults(delta: number): void {
    this.booking.setHotelQuery((prev) => ({
      ...prev,
      adults: Math.max(1, Math.min(16, prev.adults + delta)),
    }));
  }

  updateChildren(delta: number): void {
    this.booking.setHotelQuery((prev) => ({
      ...prev,
      children: Math.max(0, Math.min(8, prev.children + delta)),
    }));
  }

  handleSubmit(e: Event): void {
    e.preventDefault();
    this.searched.emit();
    const q = this.booking.hotelQuery();
    if (!this.router.url.startsWith('/hotels')) {
      this.booking.triggerCloudTransition(
        `Curating 5★ Properties in ${q.destination || 'Global Destinations'}...`,
        () => {
          this.router.navigate(['/hotels']);
          if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }
      );
    } else {
      this.booking.showToast(
        'Hotel Inventory Updated',
        `Displaying contracted luxury rates for ${q.destination || 'All Destinations'}.`
      );
    }
  }
}

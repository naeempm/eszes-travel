import { Component, Input, OnChanges, SimpleChanges, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LucideAngularModule, ArrowRight } from 'lucide-angular';
import { HotelOffer } from '../../../../types/travel';
import { TravelBookingService } from '../../../services/travel-booking.service';

@Component({
  selector: 'app-hotel-register',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    @if (active; as activeHotel) {
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <!-- Photograph and caption -->
        <figure class="lg:col-span-7 lg:sticky lg:top-24 min-w-0">
          <div class="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[var(--fc-surface-hover)]">
            @for (hotel of hotels; track hotel.id; let i = $index) {
              <img
                [src]="hotel.images[0]"
                [alt]="hotel.name"
                [attr.loading]="i === 0 ? 'eager' : 'lazy'"
                [class]="
                  'absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ease-out motion-reduce:transition-none ' +
                  (hotel.id === activeHotel.id ? 'opacity-100' : 'opacity-0')
                "
              />
            }
          </div>

          <figcaption class="mt-6 grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] gap-x-8 gap-y-5 items-end">
            <div class="min-w-0">
              <p class="text-sm text-[var(--fc-ink-muted)]">
                {{ activeHotel.propertyType }} in {{ activeHotel.location }}
              </p>
              <h3 class="mt-1 font-serif text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[var(--fc-ink)] leading-tight [overflow-wrap:break-word]">
                {{ activeHotel.name }}
              </h3>
              <p class="mt-3 text-base text-[var(--fc-ink-muted)] leading-relaxed max-w-[60ch] line-clamp-3">
                {{ activeHotel.description }}
              </p>
              <p class="mt-3 text-sm text-[var(--fc-ink)]">
                {{ getStayTerms(activeHotel).join(', ') }}
              </p>
            </div>

            <div class="sm:text-right">
              <p class="text-sm text-[var(--fc-ink-muted)]">From, per night</p>
              <p class="font-serif text-4xl font-bold tracking-[-0.03em] text-[var(--fc-ink)] tabular-nums leading-none mt-1">
                {{ booking.formatPrice(activeHotel.pricePerNight) }}
              </p>
              <button
                type="button"
                (click)="openHotel(activeHotel)"
                class="mt-4 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--fc-accent)] hover:bg-[var(--fc-accent-hover)] text-[var(--fc-accent-ink)] text-sm font-semibold transition-colors duration-150 btn-tactile cursor-pointer"
              >
                <span>View rooms</span>
                <lucide-icon [img]="ArrowRightIcon" class="w-4 h-4"></lucide-icon>
              </button>
            </div>
          </figcaption>
        </figure>

        <!-- Ruled register -->
        <ul class="lg:col-span-5 border-t border-[var(--fc-rule-strong)]" aria-label="Featured hotels">
          @for (hotel of hotels; track hotel.id) {
            <li class="border-b border-[var(--fc-rule)]">
              <button
                type="button"
                [attr.aria-pressed]="hotel.id === activeHotel.id"
                (mouseenter)="activeId.set(hotel.id)"
                (focus)="activeId.set(hotel.id)"
                (click)="activeId.set(hotel.id)"
                [class]="
                  'w-full text-left px-4 py-5 grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 transition-colors duration-150 cursor-pointer ' +
                  (hotel.id === activeHotel.id
                    ? 'bg-[var(--fc-badge-bg)]'
                    : 'hover:bg-[var(--fc-badge-bg)]')
                "
              >
                <span class="min-w-0">
                  <span
                    [class]="
                      'block font-serif text-xl sm:text-2xl font-bold tracking-[-0.01em] leading-snug truncate transition-colors duration-150 ' +
                      (hotel.id === activeHotel.id
                        ? 'text-[var(--fc-ink)]'
                        : 'text-[var(--fc-ink-muted)]')
                    "
                  >
                    {{ hotel.name }}
                  </span>
                  <span class="block mt-1 text-sm text-[var(--fc-ink-muted)] truncate">
                    {{ hotel.city }}, {{ hotel.country }}. Rated {{ hotel.guestRating }} by
                    {{ hotel.reviewCount.toLocaleString() }} guests
                  </span>
                </span>
                <span class="text-base font-semibold text-[var(--fc-ink)] tabular-nums whitespace-nowrap">
                  {{ booking.formatPrice(hotel.pricePerNight) }}
                </span>
              </button>
            </li>
          }
        </ul>
      </div>
    }
  `,
})
export class HotelRegisterComponent implements OnChanges {
  @Input({ required: true }) hotels: HotelOffer[] = [];

  readonly booking = inject(TravelBookingService);
  private readonly router = inject(Router);
  readonly ArrowRightIcon = ArrowRight;

  readonly activeId = signal<string>('');

  get active(): HotelOffer | undefined {
    return this.hotels.find((h) => h.id === this.activeId()) || this.hotels[0];
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['hotels'] && this.hotels.length && !this.activeId()) {
      this.activeId.set(this.hotels[0].id);
    }
  }

  getStayTerms(hotel: HotelOffer): string[] {
    return [
      hotel.breakfastIncluded ? 'Breakfast included' : null,
      hotel.freeCancellation ? 'Free cancellation' : null,
      `Check-in from ${hotel.checkInTime}`,
    ].filter(Boolean) as string[];
  }

  openHotel(hotel: HotelOffer): void {
    this.booking.setSelectedHotel(hotel);
    this.router.navigate(['/hotels']);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}

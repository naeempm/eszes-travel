import { Component, OnInit, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  LucideAngularModule,
  Hotel,
  Star,
  MapPin,
  Coffee,
  ShieldCheck,
  Check,
  BedDouble,
  Maximize2,
  Users,
  Sparkles,
} from 'lucide-angular';
import { HotelSearchWidgetComponent } from '../../components/booking/hotel-search-widget/hotel-search-widget.component';
import { HotelCardComponent } from '../../components/booking/hotel-card/hotel-card.component';
import {
  HotelFiltersComponent,
  HotelFilterState,
} from '../../components/booking/hotel-filters/hotel-filters.component';
import { ModalComponent } from '../../components/common/modal/modal.component';
import { TravelBookingService } from '../../services/travel-booking.service';
import {
  hotelSupplierService,
  bookingAndPaymentService,
} from '../../../services/api/travelApiService';
import { HotelOffer, HotelRoomType, BookingRecord } from '../../../types/travel';

@Component({
  selector: 'app-hotel-booking-page',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    HotelSearchWidgetComponent,
    HotelCardComponent,
    HotelFiltersComponent,
    ModalComponent,
  ],
  template: `
    <div class="min-h-screen bg-slate-50 pb-20">
      <!-- Header Banner -->
      <section class="relative bg-[var(--fc-surface-hover)] text-[var(--fc-ink)] border-b border-[var(--fc-rule)] pt-28 pb-14 overflow-hidden transition-colors duration-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 space-y-6">
          <div>
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--fc-badge-bg)] border border-[var(--fc-rule)] text-xs font-semibold text-[var(--fc-accent)] mb-2">
              <lucide-icon [img]="SparklesIcon" class="w-3.5 h-3.5"></lucide-icon>
              <span>Direct Hotelbeds, Expedia Rapid &amp; TBO Luxury Contracts</span>
            </span>
            <h1 class="font-serif text-3xl sm:text-5xl font-bold">
              Luxury Hotels, Overwater Villas &amp; Alpine Chalets
            </h1>
          </div>

          <app-hotel-search-widget (searched)="loadHotels()"></app-hotel-search-widget>
        </div>
      </section>

      <!-- Main Content -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <!-- Left Filters -->
          <div class="lg:col-span-3">
            <app-hotel-filters
              [filters]="filters()"
              (filtersChange)="filters.set($event)"
              (resetFilters)="resetFilters()"
            ></app-hotel-filters>
          </div>

          <!-- Right Hotel Results -->
          <div class="lg:col-span-9 space-y-5">
            <div class="bg-white rounded-3xl border border-slate-200/90 p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
              <div class="text-sm font-bold text-slate-800">
                Found <span class="text-brand-600">{{ filteredHotels().length }}</span>
                contracted properties for
                <span class="underline decoration-brand-400">
                  {{ booking.hotelQuery().destination || 'All Global Destinations' }}
                </span>
                ({{ nights() }} {{ nights() === 1 ? 'night' : 'nights' }})
              </div>
              <div class="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                Includes Eszes VIP Welcome &amp; Late Check-Out Priority
              </div>
            </div>

            @if (isLoading()) {
              <div class="space-y-4">
                @for (n of [1, 2]; track n) {
                  <div class="h-64 rounded-3xl bg-white border border-slate-200 p-6 animate-pulse"></div>
                }
              </div>
            } @else if (filteredHotels().length === 0) {
              <div class="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4">
                <lucide-icon [img]="HotelIcon" class="w-12 h-12 text-brand-600 mx-auto"></lucide-icon>
                <h3 class="font-serif text-2xl font-bold text-slate-900">
                  No Properties Match Your Current Filters
                </h3>
                <button
                  type="button"
                  (click)="resetFilters()"
                  class="px-6 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-bold"
                >
                  Reset Filters
                </button>
              </div>
            } @else {
              <div class="space-y-5">
                @for (hotel of filteredHotels(); track hotel.id) {
                  <app-hotel-card
                    [hotel]="hotel"
                    [nights]="nights()"
                    (viewDetails)="openHotelDetails($event)"
                    (bookNow)="openHotelDetails($event)"
                  ></app-hotel-card>
                }
              </div>
            }
          </div>
        </div>
      </div>

      <!-- Hotel Details, Room Selection & Instant Reservation Modal -->
      @if (activeHotelModal(); as hotelModal) {
        <app-modal
          [isOpen]="true"
          (closed)="activeHotelModal.set(null)"
          [title]="hotelModal.name"
          [subtitle]="hotelModal.location + ' • ' + hotelModal.city + ', ' + hotelModal.country"
          maxWidth="4xl"
        >
          <div class="space-y-6">
            <!-- Photo Strip -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
              @for (img of hotelModal.images; track img; let i = $index) {
                <img
                  [src]="img"
                  [alt]="hotelModal.name + ' ' + (i + 1)"
                  class="w-full h-44 object-cover rounded-2xl"
                />
              }
            </div>

            <!-- Highlights & Description -->
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div class="lg:col-span-7 space-y-3">
                <div class="flex items-center gap-2">
                  <div class="flex text-amber-400">
                    @for (i of range(hotelModal.starRating); track i) {
                      <lucide-icon [img]="StarIcon" class="w-4 h-4 fill-amber-400"></lucide-icon>
                    }
                  </div>
                  <span class="text-xs font-bold text-brand-700">
                    {{ hotelModal.reviewLabel }} ({{ hotelModal.guestRating }}/10)
                  </span>
                </div>
                <p class="text-sm text-slate-700 leading-relaxed">{{ hotelModal.description }}</p>
                <div class="space-y-1.5 pt-1">
                  @for (hl of hotelModal.highlights; track hl) {
                    <div class="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                      <lucide-icon [img]="CheckIcon" class="w-4 h-4 text-emerald-600 shrink-0"></lucide-icon>
                      <span>{{ hl }}</span>
                    </div>
                  }
                </div>
              </div>

              <div class="lg:col-span-5 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <div class="font-bold text-slate-900 uppercase tracking-wider">
                  Stay Policy &amp; Coordinates
                </div>
                <p class="text-slate-600 flex items-center gap-1.5">
                  <lucide-icon [img]="MapPinIcon" class="w-3.5 h-3.5 text-brand-600"></lucide-icon>
                  {{ hotelModal.distanceFromCenter }}
                </p>
                <p class="text-slate-600">
                  Check-In: <strong>{{ hotelModal.checkInTime }}</strong> • Check-Out:
                  <strong>{{ hotelModal.checkOutTime }}</strong>
                </p>
                <div class="flex flex-wrap gap-1.5 pt-2">
                  @for (a of hotelModal.amenities; track a) {
                    <span class="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] font-medium">
                      {{ a }}
                    </span>
                  }
                </div>
              </div>
            </div>

            <!-- Room Selection Grid -->
            <div class="space-y-3">
              <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500">
                Step 1: Select Your Room / Suite Category
              </h4>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                @for (rm of hotelModal.rooms; track rm.id) {
                  <div
                    (click)="chosenRoom.set(rm)"
                    [class]="
                      'p-4 rounded-2xl border-2 cursor-pointer transition flex flex-col justify-between ' +
                      (chosenRoom()?.id === rm.id
                        ? 'border-brand-600 bg-brand-50/40 shadow-md'
                        : 'border-slate-200 hover:border-brand-300')
                    "
                  >
                    <div class="space-y-2">
                      <div class="flex items-start justify-between gap-2">
                        <h5 class="font-bold text-slate-900 text-sm">{{ rm.name }}</h5>
                        <span class="font-serif font-extrabold text-lg text-brand-700 shrink-0">
                          {{ booking.formatPrice(rm.pricePerNight) }}
                          <span class="text-[10px] font-sans font-normal text-slate-500">/nt</span>
                        </span>
                      </div>

                      <div class="flex flex-wrap gap-3 text-xs text-slate-600">
                        <span class="inline-flex items-center gap-1">
                          <lucide-icon [img]="Maximize2Icon" class="w-3.5 h-3.5 text-brand-600"></lucide-icon>
                          {{ rm.sizeSqm }} m²
                        </span>
                        <span class="inline-flex items-center gap-1">
                          <lucide-icon [img]="BedDoubleIcon" class="w-3.5 h-3.5 text-brand-600"></lucide-icon>
                          {{ rm.bedType }}
                        </span>
                        <span class="inline-flex items-center gap-1">
                          <lucide-icon [img]="UsersIcon" class="w-3.5 h-3.5 text-brand-600"></lucide-icon>
                          Max {{ rm.maxGuests }}
                        </span>
                      </div>

                      <div class="flex flex-wrap gap-1.5 pt-1">
                        @for (am of rm.amenities; track am) {
                          <span class="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px]">
                            {{ am }}
                          </span>
                        }
                      </div>
                    </div>

                    <div class="pt-3 mt-3 border-t border-slate-200/70 flex items-center justify-between text-xs">
                      <span class="text-emerald-700 font-semibold flex items-center gap-1">
                        <lucide-icon [img]="CoffeeIcon" class="w-3.5 h-3.5"></lucide-icon>
                        {{ rm.breakfastIncluded ? 'Breakfast Included' : 'Room Only' }}
                      </span>
                      <span class="font-bold text-brand-700">
                        {{ chosenRoom()?.id === rm.id ? '✓ Selected' : 'Click to Select' }}
                      </span>
                    </div>
                  </div>
                }
              </div>
            </div>

            <!-- Instant Guest Confirmation Form -->
            @if (chosenRoom(); as rm) {
              <form
                (submit)="handleConfirmRoomBooking($event)"
                class="p-5 rounded-2xl bg-slate-900 text-white space-y-4"
              >
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span class="text-xs font-bold uppercase tracking-wider text-sky-400">
                      Step 2: Instant Hotelbeds Voucher Issuance
                    </span>
                    <h4 class="font-serif text-xl font-bold">
                      Confirm {{ rm.name }} ({{ nights() }} Nights)
                    </h4>
                  </div>
                  <div class="text-right">
                    <div class="text-xs text-slate-400">Total incl. Taxes</div>
                    <div class="text-2xl font-serif font-extrabold text-amber-300">
                      {{
                        booking.formatPrice(
                          (rm.pricePerNight + hotelModal.taxesPerNight) *
                            nights() *
                            booking.hotelQuery().rooms
                        )
                      }}
                    </div>
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-slate-900">
                  <div>
                    <label class="block text-[11px] font-bold uppercase text-slate-300 mb-1">
                      Primary Guest Name *
                    </label>
                    <input
                      type="text"
                      required
                      [value]="guestName()"
                      (input)="guestName.set($any($event.target).value)"
                      class="w-full px-3.5 py-2 rounded-xl text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label class="block text-[11px] font-bold uppercase text-slate-300 mb-1">
                      Confirmation Email *
                    </label>
                    <input
                      type="email"
                      required
                      [value]="guestEmail()"
                      (input)="guestEmail.set($any($event.target).value)"
                      class="w-full px-3.5 py-2 rounded-xl text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label class="block text-[11px] font-bold uppercase text-slate-300 mb-1">
                      Special Concierge Request
                    </label>
                    <input
                      type="text"
                      [value]="specialRequest()"
                      (input)="specialRequest.set($any($event.target).value)"
                      class="w-full px-3.5 py-2 rounded-xl text-xs font-semibold"
                    />
                  </div>
                </div>

                <div class="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    (click)="activeHotelModal.set(null)"
                    class="px-4 py-2.5 rounded-xl bg-white/10 text-white text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    class="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 shadow-lg"
                  >
                    <lucide-icon [img]="ShieldCheckIcon" class="w-4 h-4"></lucide-icon>
                    <span>Issue Confirmed Hotel Voucher</span>
                  </button>
                </div>
              </form>
            }
          </div>
        </app-modal>
      }
    </div>
  `,
})
export class HotelBookingPageComponent implements OnInit {
  readonly booking = inject(TravelBookingService);
  private readonly router = inject(Router);

  readonly HotelIcon = Hotel;
  readonly StarIcon = Star;
  readonly MapPinIcon = MapPin;
  readonly CoffeeIcon = Coffee;
  readonly ShieldCheckIcon = ShieldCheck;
  readonly CheckIcon = Check;
  readonly BedDoubleIcon = BedDouble;
  readonly Maximize2Icon = Maximize2;
  readonly UsersIcon = Users;
  readonly SparklesIcon = Sparkles;

  readonly hotels = signal<HotelOffer[]>([]);
  readonly isLoading = signal(true);
  readonly activeHotelModal = signal<HotelOffer | null>(null);
  readonly chosenRoom = signal<HotelRoomType | null>(null);
  readonly guestName = signal(this.booking.user()?.name || 'Mr. Naeem pm');
  readonly guestEmail = signal(this.booking.user()?.email || 'naeem.pm@eszestours.in');
  readonly specialRequest = signal('High floor, quiet wing, early check-in if available');

  readonly filters = signal<HotelFilterState>({
    maxPrice: 1500,
    starRatings: [],
    minGuestRating: 0,
    propertyTypes: [],
    freeCancellationOnly: false,
    breakfastOnly: false,
  });

  readonly nights = computed(() => {
    const q = this.booking.hotelQuery();
    const start = new Date(q.checkIn);
    const end = new Date(q.checkOut);
    const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 4;
  });

  readonly filteredHotels = computed(() => {
    const f = this.filters();
    return this.hotels().filter((h) => {
      if (h.pricePerNight > f.maxPrice) return false;
      if (f.minGuestRating > 0 && h.guestRating < f.minGuestRating) return false;
      if (f.starRatings.length > 0 && !f.starRatings.includes(h.starRating)) return false;
      if (f.propertyTypes.length > 0 && !f.propertyTypes.includes(h.propertyType)) return false;
      if (f.freeCancellationOnly && !h.freeCancellation) return false;
      if (f.breakfastOnly && !h.breakfastIncluded) return false;
      return true;
    });
  });

  constructor() {
    effect(() => {
      void this.booking.hotelQuery().destination;
      this.loadHotels();
    });
  }

  ngOnInit(): void {
    this.loadHotels();
  }

  range(n: number): number[] {
    return Array.from({ length: n }, (_, i) => i);
  }

  async loadHotels(): Promise<void> {
    this.isLoading.set(true);
    const res = await hotelSupplierService.searchHotels(this.booking.hotelQuery());
    this.hotels.set(res.hotels);
    this.isLoading.set(false);
  }

  resetFilters(): void {
    this.filters.set({
      maxPrice: 1500,
      starRatings: [],
      minGuestRating: 0,
      propertyTypes: [],
      freeCancellationOnly: false,
      breakfastOnly: false,
    });
  }

  openHotelDetails(hotel: HotelOffer): void {
    this.booking.setSelectedHotel(hotel);
    this.activeHotelModal.set(hotel);
    this.chosenRoom.set(hotel.rooms[0]);
  }

  handleConfirmRoomBooking(e: Event): void {
    e.preventDefault();
    const modal = this.activeHotelModal();
    const room = this.chosenRoom();
    if (!modal || !room) return;

    const q = this.booking.hotelQuery();
    const n = this.nights();
    const pnr = bookingAndPaymentService.generatePnr();
    const totalRoomRate =
      (room.pricePerNight + modal.taxesPerNight) * n * Math.max(1, q.rooms);

    const newBooking: BookingRecord = {
      id: `BK-HTL-${Math.floor(1000 + Math.random() * 9000)}`,
      pnr,
      type: 'hotel',
      status: 'Confirmed',
      title: modal.name,
      subtitle: `${room.name} • ${n} Nights (${q.rooms} Room)`,
      createdAt: new Date().toISOString().slice(0, 10),
      travelDate: q.checkIn,
      returnDate: q.checkOut,
      passengersCount: q.adults + q.children,
      primaryPassenger: this.guestName(),
      contactEmail: this.guestEmail(),
      contactPhone: '+91 98470 44210',
      totalAmount: totalRoomRate,
      taxesAmount: modal.taxesPerNight * n * q.rooms,
      paymentMethod: 'Guaranteed Hotelbeds Voucher •••• 4829',
      gdsReference: `${modal.supplier.toUpperCase()}-${pnr}`,
      details: {
        roomType: room.name,
        boardBasis: room.breakfastIncluded ? 'Breakfast Included' : 'Room Only',
        checkIn: `${q.checkIn} (${modal.checkInTime})`,
        checkOut: `${q.checkOut} (${modal.checkOutTime})`,
        specialRequest: this.specialRequest(),
      },
    };

    this.booking.setSelectedRoom(room);
    this.booking.addBooking(newBooking);
    this.activeHotelModal.set(null);
    this.booking.triggerCloudTransition('Issuing Luxury Resort Confirmation Voucher...', () => {
      this.router.navigate(['/dashboard']);
    });
  }
}

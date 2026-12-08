import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideAngularModule,
  Star,
  MapPin,
  Coffee,
  ShieldCheck,
  Sparkles,
  Check,
  ArrowRight,
  BedDouble,
} from 'lucide-angular';
import { HotelOffer } from '../../../../types/travel';
import { TravelBookingService } from '../../../services/travel-booking.service';

@Component({
  selector: 'app-hotel-card',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="bg-white rounded-3xl border border-slate-200/90 hover:border-brand-300 shadow-sm hover:shadow-xl transition-all overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      <!-- Image Gallery Preview -->
      <div class="lg:col-span-4 relative min-h-[240px] lg:min-h-full overflow-hidden group">
        <img
          [src]="hotel.images[0]"
          [alt]="hotel.name"
          class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-slate-950/30"></div>

        <div class="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5">
          <span class="px-3 py-1 rounded-full bg-slate-900/85 backdrop-blur-md text-white text-xs font-bold">
            {{ hotel.propertyType }}
          </span>
          <span class="px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold flex items-center gap-1">
            <lucide-icon [img]="SparklesIcon" class="w-3 h-3"></lucide-icon> {{ hotel.supplier }}
          </span>
        </div>

        <div class="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between text-white">
          <div class="flex items-center gap-0.5 text-amber-400">
            @for (i of starsArray; track i) {
              <lucide-icon [img]="StarIcon" class="w-4 h-4 fill-amber-400"></lucide-icon>
            }
          </div>
          <span class="text-xs font-semibold bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-full">
            {{ hotel.rooms.length }} Room Categories
          </span>
        </div>
      </div>

      <!-- Middle Details -->
      <div class="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between space-y-4">
        <div class="space-y-2">
          <div class="flex items-center gap-2 text-xs text-brand-700 font-semibold">
            <lucide-icon [img]="MapPinIcon" class="w-3.5 h-3.5 shrink-0"></lucide-icon>
            <span>
              {{ hotel.location }} • {{ hotel.city }}, {{ hotel.country }}
            </span>
          </div>

          <h3 class="font-serif text-2xl font-bold text-slate-900 leading-snug">
            {{ hotel.name }}
          </h3>

          <p class="text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {{ hotel.description }}
          </p>

          <!-- Featured Room Type -->
          <div class="pt-1 flex items-center gap-2 text-xs font-bold text-slate-800">
            <lucide-icon [img]="BedDoubleIcon" class="w-4 h-4 text-brand-600 shrink-0"></lucide-icon>
            <span>Lead Category: {{ hotel.rooms[0].name }}</span>
          </div>
        </div>

        <!-- Amenities Pills -->
        <div class="space-y-3">
          <div class="flex flex-wrap gap-1.5">
            @for (amenity of hotel.amenities.slice(0, 5); track amenity) {
              <span class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-medium">
                {{ amenity }}
              </span>
            }
          </div>

          <div class="flex flex-wrap items-center gap-3 text-xs font-semibold pt-2 border-t border-slate-100">
            @if (hotel.breakfastIncluded) {
              <span class="inline-flex items-center gap-1.5 text-emerald-700">
                <lucide-icon [img]="CoffeeIcon" class="w-3.5 h-3.5"></lucide-icon>
                Gourmet Breakfast Included
              </span>
            }
            @if (hotel.freeCancellation) {
              <span class="inline-flex items-center gap-1.5 text-emerald-700">
                <lucide-icon [img]="ShieldCheckIcon" class="w-3.5 h-3.5"></lucide-icon>
                Free Cancellation before Check-In
              </span>
            } @else {
              <span class="text-amber-700">Special Non-Refundable Contract</span>
            }
          </div>
        </div>
      </div>

      <!-- Right Pricing & CTAs -->
      <div class="lg:col-span-3 p-5 sm:p-6 bg-slate-50/70 border-t lg:border-t-0 lg:border-l border-slate-100 flex flex-col justify-between">
        <!-- Guest Rating -->
        <div class="flex items-center justify-between lg:justify-end gap-2.5">
          <div class="text-left lg:text-right">
            <div class="text-xs font-extrabold text-slate-900">
              {{ hotel.reviewLabel }}
            </div>
            <div class="text-[11px] text-slate-500">
              {{ hotel.reviewCount.toLocaleString() }} verified guests
            </div>
          </div>
          <div class="w-11 h-11 rounded-2xl bg-brand-600 text-white font-extrabold text-sm flex items-center justify-center shadow-md">
            {{ hotel.guestRating }}
          </div>
        </div>

        <!-- Price Breakdown -->
        <div class="my-4 lg:text-right">
          <div class="text-[11px] font-semibold text-emerald-700 inline-flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-md mb-1">
            <lucide-icon [img]="CheckIcon" class="w-3 h-3"></lucide-icon> Contracted OTA Rate
          </div>
          <div class="text-xs text-slate-500">Price per night</div>
          <div class="text-3xl font-serif font-extrabold text-slate-900">
            {{ booking.formatPrice(hotel.pricePerNight) }}
          </div>
          <div class="text-[11px] text-slate-500 mt-0.5">
            +{{ booking.formatPrice(hotel.taxesPerNight) }} taxes/night • Total
            <strong class="text-slate-800">{{ booking.formatPrice(totalPrice) }}</strong> ({{ totalNights }}
            {{ totalNights === 1 ? 'night' : 'nights' }})
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="space-y-2">
          <button
            type="button"
            (click)="bookNow.emit(hotel)"
            class="w-full py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-brand-600/20 transition"
          >
            <span>Select Room &amp; Book</span>
            <lucide-icon [img]="ArrowRightIcon" class="w-4 h-4"></lucide-icon>
          </button>
          <button
            type="button"
            (click)="viewDetails.emit(hotel)"
            class="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 text-xs font-bold transition"
          >
            View Details &amp; Rooms
          </button>
        </div>
      </div>
    </div>
  `,
})
export class HotelCardComponent {
  @Input({ required: true }) hotel!: HotelOffer;
  @Input() nights = 1;
  @Output() viewDetails = new EventEmitter<HotelOffer>();
  @Output() bookNow = new EventEmitter<HotelOffer>();

  readonly booking = inject(TravelBookingService);
  readonly StarIcon = Star;
  readonly MapPinIcon = MapPin;
  readonly CoffeeIcon = Coffee;
  readonly ShieldCheckIcon = ShieldCheck;
  readonly SparklesIcon = Sparkles;
  readonly CheckIcon = Check;
  readonly ArrowRightIcon = ArrowRight;
  readonly BedDoubleIcon = BedDouble;

  get starsArray(): number[] {
    return Array.from({ length: this.hotel?.starRating ?? 0 }, (_, i) => i);
  }

  get totalNights(): number {
    return Math.max(1, this.nights);
  }

  get totalPrice(): number {
    return (
      (this.hotel.pricePerNight + this.hotel.taxesPerNight) *
      this.totalNights *
      Math.max(1, this.booking.hotelQuery().rooms)
    );
  }
}

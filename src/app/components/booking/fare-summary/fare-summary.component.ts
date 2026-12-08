import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideAngularModule,
  ShieldCheck,
  Tag,
  Plane,
  Luggage,
  Sparkles,
} from 'lucide-angular';
import { TravelBookingService } from '../../../services/travel-booking.service';
import { PROMOTIONAL_OFFERS } from '../../../../data/mockData';

@Component({
  selector: 'app-fare-summary',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm space-y-5">
      <!-- Selected Flight Header -->
      <div class="pb-4 border-b border-slate-100 space-y-2">
        <div class="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-brand-700">
          <span class="flex items-center gap-1.5">
            <lucide-icon [img]="PlaneIcon" class="w-4 h-4"></lucide-icon>
            Live GDS Fare Summary
          </span>
          <span class="px-2 py-0.5 rounded bg-slate-900 text-white font-mono text-[10px]">
            {{ booking.selectedFlight().gdsProvider }}
          </span>
        </div>

        <div class="flex items-center justify-between">
          <div>
            <h4 class="font-bold text-slate-900 text-base">
              {{ booking.selectedFlight().origin }} → {{ booking.selectedFlight().destination }}
            </h4>
            <p class="text-xs text-slate-500">
              {{ booking.selectedFlight().airline }} ({{ booking.selectedFlight().flightNumber }}) •
              {{ booking.selectedFareOption().name }}
            </p>
          </div>
          <div class="text-right text-xs font-semibold text-slate-600">
            <div>{{ booking.flightQuery().departureDate }}</div>
            <div>
              {{ booking.selectedFlight().departureTime }} – {{ booking.selectedFlight().arrivalTime }}
            </div>
          </div>
        </div>

        <div class="flex items-center gap-3 text-[11px] text-slate-600 bg-slate-50 px-3 py-2 rounded-xl">
          <lucide-icon [img]="LuggageIcon" class="w-4 h-4 text-brand-600 shrink-0"></lucide-icon>
          <span>
            Baggage Included: <strong>{{ booking.selectedFareOption().cabinBag }}</strong> Cabin +
            <strong>{{ booking.selectedFareOption().checkInBag }}</strong> Check-In
          </span>
        </div>
      </div>

      <!-- Line-Item Fare Breakdown -->
      <div class="space-y-2.5 text-sm">
        <div class="flex justify-between text-slate-600">
          <span>
            Base Airfare ({{ totalPax }} {{ totalPax === 1 ? 'Traveler' : 'Travelers' }} ×
            {{ booking.selectedFareOption().name }})
          </span>
          <span class="font-semibold text-slate-900">
            {{ booking.formatPrice(baseFareTotal) }}
          </span>
        </div>

        <div class="flex justify-between text-slate-600">
          <span>Airline Fuel Surcharge, UDF &amp; Airport Taxes</span>
          <span class="font-semibold text-slate-900">{{ booking.formatPrice(taxesTotal) }}</span>
        </div>

        <div class="flex justify-between text-slate-600">
          <span>IATA GDS Issuance &amp; Service Fee</span>
          <span class="font-semibold text-slate-900">
            {{ booking.formatPrice(serviceFeeTotal) }}
          </span>
        </div>

        @if (addonsTotal > 0) {
          <div class="flex justify-between text-brand-700 bg-brand-50/70 px-3 py-1.5 rounded-xl text-xs font-semibold">
            <span>Selected Travel Add-ons &amp; Protection</span>
            <span>+{{ booking.formatPrice(addonsTotal) }}</span>
          </div>
        }

        @if (booking.appliedPromo(); as promo) {
          <div class="flex justify-between text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl text-xs font-bold">
            <span class="flex items-center gap-1">
              <lucide-icon [img]="SparklesIcon" class="w-3.5 h-3.5"></lucide-icon>
              Promo ({{ promo.code }})
            </span>
            <span>-{{ booking.formatPrice(promo.discountUsd) }}</span>
          </div>
        }
      </div>

      <!-- Promo Code Input -->
      <form (submit)="handleApplyPromo($event)" class="pt-3 border-t border-slate-100">
        <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
          Apply Eszes Promo Code
        </label>
        <div class="flex gap-2">
          <div class="relative flex-1">
            <lucide-icon [img]="TagIcon" class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3"></lucide-icon>
            <input
              type="text"
              [value]="promoInput()"
              (input)="promoInput.set($any($event.target).value)"
              placeholder="ESZESSKY"
              class="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs font-bold uppercase focus:outline-none focus:border-brand-600"
            />
          </div>
          <button
            type="submit"
            class="px-4 py-2 rounded-xl bg-[var(--fc-accent)] hover:bg-[var(--fc-accent-hover)] text-[var(--fc-accent-ink)] text-xs font-semibold transition-colors duration-150 cursor-pointer"
          >
            Apply
          </button>
        </div>
      </form>

      <!-- Final Total -->
      <div class="pt-4 border-t-2 border-slate-100 flex items-end justify-between">
        <div>
          <div class="text-xs font-bold uppercase tracking-wider text-slate-400">
            Final Payable Total
          </div>
          <div class="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 mt-0.5">
            <lucide-icon [img]="ShieldCheckIcon" class="w-3.5 h-3.5"></lucide-icon>
            No Hidden Payment Gateway Markup
          </div>
        </div>
        <div class="text-3xl font-serif font-extrabold text-slate-900">
          {{ booking.formatPrice(finalTotal) }}
        </div>
      </div>
    </div>
  `,
})
export class FareSummaryComponent {
  readonly booking = inject(TravelBookingService);

  readonly ShieldCheckIcon = ShieldCheck;
  readonly TagIcon = Tag;
  readonly PlaneIcon = Plane;
  readonly LuggageIcon = Luggage;
  readonly SparklesIcon = Sparkles;

  readonly promoInput = signal(this.booking.appliedPromo()?.code || '');

  get totalPax(): number {
    const p = this.booking.flightQuery().passengers;
    return Math.max(1, p.adults + p.children + p.infants);
  }

  get baseFareTotal(): number {
    return (
      (this.booking.selectedFlight().baseFare + this.booking.selectedFareOption().priceDelta) *
      this.totalPax
    );
  }

  get taxesTotal(): number {
    return this.booking.selectedFlight().taxesAndFees * this.totalPax;
  }

  get serviceFeeTotal(): number {
    return this.booking.selectedFlight().serviceCharge * this.totalPax;
  }

  get addonsTotal(): number {
    const a = this.booking.bookingAddons();
    const pax = this.totalPax;
    return (
      (a.travelInsurance ? 24 * pax : 0) +
      (a.airportTransfer ? 55 : 0) +
      (a.loungeAccess ? 38 * pax : 0) +
      (a.fastTrackSecurity ? 19 * pax : 0) +
      (a.zeroCancellationProtection ? 32 * pax : 0)
    );
  }

  get finalTotal(): number {
    const discount = this.booking.appliedPromo()?.discountUsd ?? 0;
    return Math.max(
      50,
      this.baseFareTotal + this.taxesTotal + this.serviceFeeTotal + this.addonsTotal - discount
    );
  }

  handleApplyPromo(e: Event): void {
    e.preventDefault();
    const code = this.promoInput().trim().toUpperCase();
    const matched = PROMOTIONAL_OFFERS.find((p) => p.code === code);
    if (matched) {
      this.booking.setAppliedPromo({ code: matched.code, discountUsd: matched.discountValue });
      this.booking.showToast(
        `Promo Code ${matched.code} Applied!`,
        `You saved ${this.booking.formatPrice(matched.discountValue)} on your booking.`
      );
    } else if (code === 'ESZES50') {
      this.booking.setAppliedPromo({ code: 'ESZES50', discountUsd: 50 });
      this.booking.showToast(
        'Promo Code ESZES50 Applied!',
        `You saved ${this.booking.formatPrice(50)}.`
      );
    } else {
      this.booking.showToast(
        'Invalid Promo Code',
        'Try ESZESSKY ($65 off) or ALPINE250 ($125 off).',
        'warning'
      );
    }
  }
}

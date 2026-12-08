import { Component, OnInit, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  LucideAngularModule,
  Plane,
  ShieldCheck,
  Mail,
  Phone,
  Building2,
  Luggage,
  Car,
  Coffee,
  Zap,
  CheckCircle2,
  CreditCard,
  Smartphone,
  Landmark,
  Printer,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Check,
} from 'lucide-angular';
import { BookingStepperComponent } from '../../components/booking/booking-stepper/booking-stepper.component';
import { FareSummaryComponent } from '../../components/booking/fare-summary/fare-summary.component';
import { PassengerFormComponent } from '../../components/booking/passenger-form/passenger-form.component';
import { StatusBadgeComponent } from '../../components/common/status-badge/status-badge.component';
import { TravelBookingService } from '../../services/travel-booking.service';
import { PassengerDetail, BookingRecord, BookingAddons } from '../../../types/travel';
import { bookingAndPaymentService } from '../../../services/api/travelApiService';

@Component({
  selector: 'app-checkout-page',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    BookingStepperComponent,
    FareSummaryComponent,
    PassengerFormComponent,
    StatusBadgeComponent,
  ],
  template: `
    <div class="min-h-screen bg-slate-50 pt-28 pb-14">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <!-- Top Header -->
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span class="text-xs font-extrabold uppercase tracking-[0.2em] text-brand-600">
              IATA GDS Express Checkout
            </span>
            <h1 class="font-serif text-3xl sm:text-4xl font-bold text-slate-900">
              {{ step() === 7 ? 'Booking Confirmed & E-Ticket Issued' : 'Complete Your Flight Reservation' }}
            </h1>
          </div>
          @if (step() < 7) {
            <button
              type="button"
              (click)="navigateTo('/flights')"
              class="text-xs font-bold text-slate-600 hover:text-brand-600 inline-flex items-center gap-1.5"
            >
              <lucide-icon [img]="ArrowLeftIcon" class="w-4 h-4"></lucide-icon>
              <span>Change Selected Flight</span>
            </button>
          }
        </div>

        <!-- 7-Step Progress Stepper -->
        <app-booking-stepper
          [currentStep]="step()"
          (stepClick)="step.set($event)"
        ></app-booking-stepper>

        <!-- Main Content Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <!-- Left 8 Columns: Active Checkout Step -->
          <div class="lg:col-span-8 space-y-6">
            <!-- STEP 1 -->
            @if (step() === 1) {
              <div class="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-6">
                <div class="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <span class="text-xs font-bold uppercase tracking-wider text-brand-600">
                      Step 1 of 7 • Verify Flight &amp; Fare Family
                    </span>
                    <h2 class="font-serif text-2xl font-bold text-slate-900 mt-0.5">
                      {{ booking.selectedFlight().originCity }} ({{ booking.selectedFlight().origin }}) to
                      {{ booking.selectedFlight().destinationCity }} ({{ booking.selectedFlight().destination }})
                    </h2>
                  </div>
                  <span class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                    Live GDS Inventory Locked
                  </span>
                </div>

                <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div class="flex items-center gap-3.5">
                    <div
                      class="w-12 h-12 rounded-2xl text-white font-extrabold flex items-center justify-center"
                      [style.background-color]="booking.selectedFlight().airlineColor"
                    >
                      {{ booking.selectedFlight().airlineCode }}
                    </div>
                    <div>
                      <div class="font-bold text-slate-900">
                        {{ booking.selectedFlight().airline }} • {{ booking.selectedFlight().flightNumber }}
                      </div>
                      <div class="text-xs text-slate-500">
                        {{ booking.selectedFlight().aircraft }} • Departure {{ booking.flightQuery().departureDate }}
                      </div>
                    </div>
                  </div>
                  <div class="flex items-center gap-6">
                    <div>
                      <div class="text-xl font-extrabold text-slate-900">
                        {{ booking.selectedFlight().departureTime }}
                      </div>
                      <div class="text-xs text-slate-500">{{ booking.selectedFlight().origin }}</div>
                    </div>
                    <lucide-icon [img]="PlaneIcon" class="w-4 h-4 text-brand-600 rotate-45"></lucide-icon>
                    <div class="text-right">
                      <div class="text-xl font-extrabold text-slate-900">
                        {{ booking.selectedFlight().arrivalTime }}
                      </div>
                      <div class="text-xs text-slate-500">{{ booking.selectedFlight().destination }}</div>
                    </div>
                  </div>
                </div>

                <div class="space-y-3">
                  <h3 class="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Choose Your Fare Family
                  </h3>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    @for (fare of booking.selectedFlight().fareOptions; track fare.id) {
                      <div
                        (click)="booking.setSelectedFareOption(fare)"
                        [class]="
                          'p-4 rounded-2xl border-2 cursor-pointer transition ' +
                          (booking.selectedFareOption().id === fare.id
                            ? 'border-brand-600 bg-brand-50/40 shadow-sm'
                            : 'border-slate-200 hover:border-brand-300')
                        "
                      >
                        <div class="flex items-center justify-between">
                          <span class="font-bold text-sm text-slate-900">{{ fare.name }}</span>
                          <span class="font-serif font-extrabold text-brand-700">
                            {{ booking.formatPrice(booking.selectedFlight().totalPrice + fare.priceDelta) }}
                          </span>
                        </div>
                        <ul class="mt-3 space-y-1 text-xs text-slate-600">
                          <li>• Baggage: {{ fare.checkInBag }}</li>
                          <li>• Cancellation: {{ fare.cancellationFee }}</li>
                          <li>• Changes: {{ fare.dateChangeFee }}</li>
                        </ul>
                      </div>
                    }
                  </div>
                </div>

                <div class="flex justify-end pt-2">
                  <button
                    type="button"
                    (click)="handleNextStep()"
                    class="px-7 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-brand-600/20"
                  >
                    <span>Continue to Passenger Details</span>
                    <lucide-icon [img]="ArrowRightIcon" class="w-4 h-4"></lucide-icon>
                  </button>
                </div>
              </div>
            }

            <!-- STEP 2 -->
            @if (step() === 2) {
              <div class="space-y-5">
                <div class="bg-white rounded-3xl border border-slate-200/90 p-5 flex items-center justify-between">
                  <div>
                    <span class="text-xs font-bold uppercase tracking-wider text-brand-600">
                      Step 2 of 7 • Traveler Manifest
                    </span>
                    <h2 class="font-serif text-2xl font-bold text-slate-900">
                      Passenger Information ({{ passengers().length }} {{ passengers().length === 1 ? 'Traveler' : 'Travelers' }})
                    </h2>
                  </div>
                  <span class="text-xs text-slate-500 hidden sm:inline">
                    Click any Saved Traveler chip to auto-fill passport details
                  </span>
                </div>

                @for (pax of passengers(); track pax.id; let idx = $index) {
                  <app-passenger-form
                    [index]="idx"
                    [passenger]="pax"
                    [savedPassengers]="booking.savedPassengers()"
                    [errors]="errors()[idx] || {}"
                    (passengerChange)="updatePassenger(idx, $event)"
                  ></app-passenger-form>
                }

                <div class="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    (click)="step.set(1)"
                    class="px-5 py-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 flex items-center gap-1.5"
                  >
                    <lucide-icon [img]="ArrowLeftIcon" class="w-4 h-4"></lucide-icon>
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    (click)="handleNextStep()"
                    class="px-7 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-brand-600/20"
                  >
                    <span>Continue to Contact Details</span>
                    <lucide-icon [img]="ArrowRightIcon" class="w-4 h-4"></lucide-icon>
                  </button>
                </div>
              </div>
            }

            <!-- STEP 3 -->
            @if (step() === 3) {
              <div class="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-6">
                <div>
                  <span class="text-xs font-bold uppercase tracking-wider text-brand-600">
                    Step 3 of 7 • E-Ticket Delivery &amp; Tax Invoice
                  </span>
                  <h2 class="font-serif text-2xl font-bold text-slate-900 mt-0.5">
                    Contact Information
                  </h2>
                  <p class="text-xs text-slate-500">
                    Your live GDS PNR, e-Ticket PDF, and gate alerts will be sent to these coordinates.
                  </p>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      Primary Email Address *
                    </label>
                    <div class="relative">
                      <lucide-icon [img]="MailIcon" class="w-4 h-4 text-slate-400 absolute left-3.5 top-3"></lucide-icon>
                      <input
                        type="email"
                        required
                        [value]="contactEmail()"
                        (input)="contactEmail.set($any($event.target).value)"
                        class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                      />
                    </div>
                  </div>

                  <div>
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      Mobile / WhatsApp Number *
                    </label>
                    <div class="relative">
                      <lucide-icon [img]="PhoneIcon" class="w-4 h-4 text-slate-400 absolute left-3.5 top-3"></lucide-icon>
                      <input
                        type="tel"
                        required
                        [value]="contactPhone()"
                        (input)="contactPhone.set($any($event.target).value)"
                        class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                      />
                    </div>
                  </div>

                  <div class="sm:col-span-2">
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      Emergency Contact Number
                    </label>
                    <input
                      type="tel"
                      [value]="emergencyContact()"
                      (input)="emergencyContact.set($any($event.target).value)"
                      class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                    />
                  </div>
                </div>

                <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                  <label class="flex items-center justify-between cursor-pointer">
                    <span class="flex items-center gap-2 text-sm font-bold text-slate-800">
                      <lucide-icon [img]="Building2Icon" class="w-4 h-4 text-brand-600"></lucide-icon>
                      Add Corporate GST / VAT Details for Tax Invoice Credit
                    </span>
                    <input
                      type="checkbox"
                      [checked]="enableGst()"
                      (change)="enableGst.set($any($event.target).checked)"
                      class="w-4 h-4 rounded accent-brand-600"
                    />
                  </label>

                  @if (enableGst()) {
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
                      <div>
                        <label class="block text-xs font-bold text-slate-600 mb-1">
                          GST Registration Number
                        </label>
                        <input
                          type="text"
                          [value]="gstNumber()"
                          (input)="gstNumber.set($any($event.target).value)"
                          class="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label class="block text-xs font-bold text-slate-600 mb-1">
                          Registered Company Name
                        </label>
                        <input
                          type="text"
                          [value]="companyName()"
                          (input)="companyName.set($any($event.target).value)"
                          class="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                        />
                      </div>
                    </div>
                  }
                </div>

                <div class="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    (click)="step.set(2)"
                    class="px-5 py-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 flex items-center gap-1.5"
                  >
                    <lucide-icon [img]="ArrowLeftIcon" class="w-4 h-4"></lucide-icon>
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    (click)="handleNextStep()"
                    class="px-7 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-brand-600/20"
                  >
                    <span>Continue to Add-ons &amp; Seats</span>
                    <lucide-icon [img]="ArrowRightIcon" class="w-4 h-4"></lucide-icon>
                  </button>
                </div>
              </div>
            }

            <!-- STEP 4 -->
            @if (step() === 4) {
              <div class="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-6">
                <div>
                  <span class="text-xs font-bold uppercase tracking-wider text-brand-600">
                    Step 4 of 7 • Customize Your Journey
                  </span>
                  <h2 class="font-serif text-2xl font-bold text-slate-900 mt-0.5">
                    Add-ons, Seat Selection &amp; Protection
                  </h2>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  @for (item of addonCards; track item.key) {
                    <div
                      (click)="toggleAddon(item.key)"
                      [class]="
                        'p-4 rounded-2xl border-2 cursor-pointer transition flex items-start justify-between gap-3 ' +
                        (booking.bookingAddons()[item.key]
                          ? 'border-brand-600 bg-brand-50/40'
                          : 'border-slate-200 hover:border-brand-300')
                      "
                    >
                      <div class="flex items-start gap-3">
                        <div class="w-10 h-10 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center shrink-0">
                          <lucide-icon [img]="item.icon" class="w-5 h-5"></lucide-icon>
                        </div>
                        <div>
                          <div class="font-bold text-sm text-slate-900">{{ item.title }}</div>
                          <p class="text-xs text-slate-500 mt-0.5">{{ item.desc }}</p>
                          <div class="text-xs font-extrabold text-brand-700 mt-1.5">
                            +{{ booking.formatPrice(item.perPax ? item.unitPrice * totalPax : item.unitPrice) }}
                          </div>
                        </div>
                      </div>
                      <div
                        [class]="
                          'w-6 h-6 rounded-full flex items-center justify-center border shrink-0 ' +
                          (booking.bookingAddons()[item.key]
                            ? 'bg-brand-600 border-brand-600 text-white'
                            : 'border-slate-300')
                        "
                      >
                        @if (booking.bookingAddons()[item.key]) {
                          <lucide-icon [img]="CheckIcon" class="w-3.5 h-3.5"></lucide-icon>
                        }
                      </div>
                    </div>
                  }
                </div>

                <div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div class="flex items-center justify-between">
                    <div class="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                      <lucide-icon [img]="LuggageIcon" class="w-4 h-4 text-brand-600"></lucide-icon>
                      Assigned Aircraft Cabin Seats ({{ booking.selectedFlight().aircraft }})
                    </div>
                    <span class="text-xs text-emerald-700 font-semibold">Complimentary Seat Lock</span>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    @for (p of passengers(); track p.id; let idx = $index) {
                      <div class="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between">
                        <div class="text-xs font-bold text-slate-800 truncate">
                          {{ p.firstName }} {{ p.lastName }}
                        </div>
                        <select
                          [value]="p.seatNumber"
                          (change)="updateSeat(idx, $any($event.target).value)"
                          class="text-xs font-mono font-bold bg-brand-50 text-brand-800 px-2 py-1 rounded border border-brand-200"
                        >
                          @for (seat of seatOptions; track seat) {
                            <option [value]="seat">Seat {{ seat }}</option>
                          }
                        </select>
                      </div>
                    }
                  </div>
                </div>

                <div class="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    (click)="step.set(3)"
                    class="px-5 py-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 flex items-center gap-1.5"
                  >
                    <lucide-icon [img]="ArrowLeftIcon" class="w-4 h-4"></lucide-icon>
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    (click)="handleNextStep()"
                    class="px-7 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-brand-600/20"
                  >
                    <span>Review Complete Booking</span>
                    <lucide-icon [img]="ArrowRightIcon" class="w-4 h-4"></lucide-icon>
                  </button>
                </div>
              </div>
            }

            <!-- STEP 5 -->
            @if (step() === 5) {
              <div class="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-6">
                <div>
                  <span class="text-xs font-bold uppercase tracking-wider text-brand-600">
                    Step 5 of 7 • Final Verification Before Ticketing
                  </span>
                  <h2 class="font-serif text-2xl font-bold text-slate-900 mt-0.5">
                    Review Itinerary &amp; Passenger Manifest
                  </h2>
                </div>

                <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div class="font-bold text-slate-900 text-sm">
                    {{ booking.selectedFlight().airline }} ({{ booking.selectedFlight().flightNumber }}) —
                    {{ booking.selectedFareOption().name }}
                  </div>
                  <div class="text-slate-600">
                    Route: <strong>{{ booking.selectedFlight().originCity }} ({{ booking.selectedFlight().origin }})</strong>
                    at {{ booking.selectedFlight().departureTime }} →
                    <strong>{{ booking.selectedFlight().destinationCity }} ({{ booking.selectedFlight().destination }})</strong>
                    at {{ booking.selectedFlight().arrivalTime }} • Date: {{ booking.flightQuery().departureDate }}
                  </div>
                  <div class="text-slate-600">
                    Baggage: {{ booking.selectedFareOption().checkInBag }} Check-in | Cancellation:
                    {{ booking.selectedFareOption().cancellationFee }}
                  </div>
                </div>

                <div class="space-y-2">
                  <h3 class="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Verified Travelers
                  </h3>
                  <div class="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                    @for (p of passengers(); track p.id; let i = $index) {
                      <div class="p-3.5 bg-white flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div>
                          <span class="font-bold text-slate-900">
                            {{ i + 1 }}. {{ p.title }} {{ p.firstName }} {{ p.lastName }}
                          </span>
                          <span class="text-slate-500"> ({{ p.type }})</span>
                        </div>
                        <div class="font-mono text-slate-600">
                          Passport: <strong>{{ p.passportNumber }}</strong> • Seat:
                          <strong>{{ p.seatNumber }}</strong> • {{ p.mealPreference }}
                        </div>
                      </div>
                    }
                  </div>
                </div>

                <div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-3">
                  <lucide-icon [img]="CheckCircle2Icon" class="w-5 h-5 text-emerald-600 shrink-0"></lucide-icon>
                  <span>
                    I confirm that all passport names match government travel documents and accept
                    the IATA fare rules.
                  </span>
                </div>

                <div class="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    (click)="step.set(4)"
                    class="px-5 py-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 flex items-center gap-1.5"
                  >
                    <lucide-icon [img]="ArrowLeftIcon" class="w-4 h-4"></lucide-icon>
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    (click)="handleNextStep()"
                    class="px-7 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-brand-600/20"
                  >
                    <span>Proceed to Secure Payment</span>
                    <lucide-icon [img]="ArrowRightIcon" class="w-4 h-4"></lucide-icon>
                  </button>
                </div>
              </div>
            }

            <!-- STEP 6 -->
            @if (step() === 6) {
              <form
                (submit)="handleCompletePayment($event)"
                class="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-6"
              >
                <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <div>
                    <span class="text-xs font-bold uppercase tracking-wider text-brand-600">
                      Step 6 of 7 • Sandbox Payment Gateway
                    </span>
                    <h2 class="font-serif text-2xl font-bold text-slate-900 mt-0.5">
                      Authorize Payment ({{ booking.formatPrice(finalTotal) }})
                    </h2>
                  </div>
                  <span class="px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold">
                    Mock Payment Mode — Do Not Enter Real Cards
                  </span>
                </div>

                <div class="grid grid-cols-3 gap-3">
                  @for (m of paymentMethods; track m.id) {
                    <button
                      type="button"
                      (click)="paymentMethod.set(m.id)"
                      [class]="
                        'p-3.5 rounded-2xl border-2 text-xs font-bold flex flex-col items-center gap-1.5 transition ' +
                        (paymentMethod() === m.id
                          ? 'border-brand-600 bg-brand-50 text-brand-900'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50')
                      "
                    >
                      <lucide-icon [img]="m.icon" class="w-5 h-5 text-brand-600"></lucide-icon>
                      <span>{{ m.label }}</span>
                    </button>
                  }
                </div>

                @if (paymentMethod() === 'card') {
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div class="sm:col-span-2">
                      <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                        Name on Card (Mock)
                      </label>
                      <input
                        type="text"
                        [value]="cardHolder()"
                        (input)="cardHolder.set($any($event.target).value)"
                        class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                      />
                    </div>
                    <div class="sm:col-span-2">
                      <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                        Simulated Card Number
                      </label>
                      <input
                        type="text"
                        [value]="cardNumber()"
                        (input)="cardNumber.set($any($event.target).value)"
                        class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                        Expiry
                      </label>
                      <input
                        type="text"
                        [value]="cardExpiry()"
                        (input)="cardExpiry.set($any($event.target).value)"
                        class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                        Mock CVV
                      </label>
                      <input
                        type="password"
                        [value]="cardCvv()"
                        (input)="cardCvv.set($any($event.target).value)"
                        class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono text-sm font-bold"
                      />
                    </div>
                  </div>
                }

                @if (paymentMethod() === 'upi') {
                  <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <label class="block text-xs font-bold uppercase tracking-wider text-slate-600">
                      Enter Virtual Payment Address (VPA)
                    </label>
                    <input
                      type="text"
                      [value]="upiId()"
                      (input)="upiId.set($any($event.target).value)"
                      class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold"
                    />
                  </div>
                }

                @if (paymentMethod() === 'netbanking') {
                  <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs text-slate-700">
                    <div class="font-bold text-slate-900">
                      Selected Bank: HDFC Corporate / Federal Bank NRI Desk
                    </div>
                    <p>Instant GDS PNR release upon simulated bank authorization.</p>
                  </div>
                }

                <div class="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    (click)="step.set(5)"
                    class="px-5 py-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 flex items-center gap-1.5"
                  >
                    <lucide-icon [img]="ArrowLeftIcon" class="w-4 h-4"></lucide-icon>
                    <span>Back</span>
                  </button>
                  <button
                    type="submit"
                    [disabled]="isProcessingPayment()"
                    class="px-8 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center gap-2 shadow-xl shadow-emerald-600/25 disabled:opacity-60"
                  >
                    <lucide-icon [img]="ShieldCheckIcon" class="w-5 h-5"></lucide-icon>
                    <span>
                      {{
                        isProcessingPayment()
                          ? 'Issuing GDS PNR & E-Tickets...'
                          : 'Authorize ' + booking.formatPrice(finalTotal) + ' & Issue Ticket'
                      }}
                    </span>
                  </button>
                </div>
              </form>
            }

            <!-- STEP 7 -->
            @if (step() === 7 && confirmedBooking(); as cb) {
              <div class="bg-white rounded-3xl border-2 border-emerald-500/40 p-6 sm:p-8 shadow-xl space-y-6">
                <div class="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6">
                  <div class="flex items-center gap-4">
                    <div class="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/30">
                      <lucide-icon [img]="CheckCircle2Icon" class="w-8 h-8"></lucide-icon>
                    </div>
                    <div>
                      <div class="flex items-center gap-2">
                        <app-status-badge status="Confirmed"></app-status-badge>
                        <span class="text-xs font-mono font-bold text-slate-500">Ref #{{ cb.id }}</span>
                      </div>
                      <h2 class="font-serif text-3xl font-bold text-slate-900 mt-1">
                        E-Ticket Issued! Airline PNR: {{ cb.pnr }}
                      </h2>
                    </div>
                  </div>

                  <button
                    type="button"
                    (click)="printPage()"
                    class="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5"
                  >
                    <lucide-icon [img]="PrinterIcon" class="w-4 h-4"></lucide-icon>
                    <span>Print E-Ticket Receipt</span>
                  </button>
                </div>

                <div class="rounded-3xl bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 text-white p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div class="md:col-span-8 space-y-3">
                    <div class="text-xs uppercase tracking-widest text-sky-400 font-bold">
                      {{ cb.subtitle }}
                    </div>
                    <div class="text-2xl sm:text-3xl font-serif font-bold">{{ cb.title }}</div>
                    <div class="flex flex-wrap gap-4 text-xs text-slate-300">
                      <span>Departure Date: <strong>{{ cb.travelDate }}</strong></span>
                      <span>
                        Time:
                        <strong>
                          {{ booking.selectedFlight().departureTime }} – {{ booking.selectedFlight().arrivalTime }}
                        </strong>
                      </span>
                      <span>Baggage: <strong>{{ cb.details['baggage'] }}</strong></span>
                    </div>
                  </div>
                  <div class="md:col-span-4 md:border-l border-white/15 md:pl-6 text-left md:text-right space-y-1">
                    <div class="text-[11px] uppercase tracking-wider text-slate-400">
                      GDS Record Locator
                    </div>
                    <div class="font-mono text-3xl font-extrabold text-amber-300 tracking-wider">
                      {{ cb.pnr }}
                    </div>
                    <div class="text-xs text-emerald-400 font-semibold">
                      Paid: {{ booking.formatPrice(cb.totalAmount) }}
                    </div>
                  </div>
                </div>

                <div class="space-y-2">
                  <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Passenger Manifest &amp; E-Ticket Numbers
                  </h4>
                  <div class="divide-y divide-slate-100 border border-slate-200 rounded-2xl">
                    @for (p of passengers(); track p.id; let idx = $index) {
                      <div class="p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div class="font-bold text-slate-900">
                          {{ p.title }} {{ p.firstName }} {{ p.lastName }} ({{ p.type }}) — Seat {{ p.seatNumber }}
                        </div>
                        <div class="font-mono font-semibold text-brand-700">
                          e-Ticket #{{ cb.details['eTicketNumbers'][idx] }}
                        </div>
                      </div>
                    }
                  </div>
                </div>

                <div class="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    (click)="goDashboard()"
                    class="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-brand-600/25"
                  >
                    <span>View in Customer Dashboard (My Flights)</span>
                    <lucide-icon [img]="ArrowRightIcon" class="w-4 h-4"></lucide-icon>
                  </button>
                  <button
                    type="button"
                    (click)="navigateTo('/hotels')"
                    class="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
                  >
                    Book Hotel in {{ booking.selectedFlight().destinationCity }} →
                  </button>
                </div>
              </div>
            }
          </div>

          <!-- Right 4 Columns: Live Fare Summary -->
          <div class="lg:col-span-4 sticky top-24">
            <app-fare-summary></app-fare-summary>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class CheckoutPageComponent implements OnInit {
  readonly booking = inject(TravelBookingService);
  private readonly router = inject(Router);

  readonly PlaneIcon = Plane;
  readonly ShieldCheckIcon = ShieldCheck;
  readonly MailIcon = Mail;
  readonly PhoneIcon = Phone;
  readonly Building2Icon = Building2;
  readonly LuggageIcon = Luggage;
  readonly CheckCircle2Icon = CheckCircle2;
  readonly PrinterIcon = Printer;
  readonly ArrowRightIcon = ArrowRight;
  readonly ArrowLeftIcon = ArrowLeft;
  readonly CheckIcon = Check;

  readonly seatOptions = ['12A', '12B', '14A', '14B', '14C', '15A', '15F', '18A'];

  readonly addonCards: {
    key: keyof BookingAddons;
    title: string;
    desc: string;
    unitPrice: number;
    perPax: boolean;
    icon: typeof ShieldCheck;
  }[] = [
    {
      key: 'travelInsurance',
      title: 'Comprehensive Global Travel Insurance',
      desc: '$100,000 emergency medical, baggage delay & missed connection cover.',
      unitPrice: 24,
      perPax: true,
      icon: ShieldCheck,
    },
    {
      key: 'zeroCancellationProtection',
      title: 'Eszes Zero-Cancellation Shield',
      desc: '100% instant airfare refund if you cancel up to 12 hours before departure.',
      unitPrice: 32,
      perPax: true,
      icon: Sparkles,
    },
    {
      key: 'airportTransfer',
      title: 'Chauffeur Airport Arrival Transfer',
      desc: 'Executive Mercedes / SUV pickup with flight tracking & name-board meet.',
      unitPrice: 55,
      perPax: false,
      icon: Car,
    },
    {
      key: 'loungeAccess',
      title: 'International Departure VIP Lounge',
      desc: '3-hour buffet dining, shower suites & high-speed Wi-Fi before boarding.',
      unitPrice: 38,
      perPax: true,
      icon: Coffee,
    },
    {
      key: 'fastTrackSecurity',
      title: 'Fast-Track Immigration & Security Lane',
      desc: 'Dedicated priority diplomatic/business lane at departure and arrival.',
      unitPrice: 19,
      perPax: true,
      icon: Zap,
    },
  ];

  readonly paymentMethods: { id: 'card' | 'upi' | 'netbanking'; label: string; icon: typeof CreditCard }[] = [
    { id: 'card', label: 'Credit / Debit Card', icon: CreditCard },
    { id: 'upi', label: 'Instant UPI / QR', icon: Smartphone },
    { id: 'netbanking', label: 'Corporate NetBanking', icon: Landmark },
  ];

  readonly step = signal(1);
  readonly passengers = signal<PassengerDetail[]>([]);
  readonly errors = signal<Record<number, Record<string, string>>>({});

  readonly contactEmail = signal('naeem.pm@eszestours.in');
  readonly contactPhone = signal('+91 98470 44210');
  readonly emergencyContact = signal('+91 98470 11200');
  readonly enableGst = signal(false);
  readonly gstNumber = signal('32AABCF8821K1Z5');
  readonly companyName = signal('Eszes Global Ventures Pvt Ltd');

  readonly paymentMethod = signal<'card' | 'upi' | 'netbanking'>('card');
  readonly cardHolder = signal('NAEEM PM');
  readonly cardNumber = signal('4532 •••• •••• 4829');
  readonly cardExpiry = signal('08/29');
  readonly cardCvv = signal('•••');
  readonly upiId = signal('naeempm@okaxis');
  readonly isProcessingPayment = signal(false);
  readonly confirmedBooking = signal<BookingRecord | null>(null);

  constructor() {
    effect(() => {
      const pax = this.booking.flightQuery().passengers;
      this.initPassengers(pax.adults, pax.children, pax.infants);
    });
  }

  ngOnInit(): void {
    const pax = this.booking.flightQuery().passengers;
    this.initPassengers(pax.adults, pax.children, pax.infants);
  }

  private initPassengers(adults: number, children: number, infants: number): void {
    const savedList = this.booking.savedPassengers();
    const list: PassengerDetail[] = [];

    for (let i = 0; i < adults; i++) {
      const saved = savedList[i];
      list.push({
        id: `pax-adt-${i}`,
        type: 'Adult',
        title: saved?.title || 'Mr',
        firstName: saved?.firstName || (i === 0 ? 'Naeem' : 'Ananya'),
        lastName: saved?.lastName || (i === 0 ? 'pm' : 'Menon'),
        dateOfBirth: saved?.dateOfBirth || '1989-04-14',
        nationality: saved?.nationality || 'India',
        passportNumber: saved?.passportNumber || `Z482910${i + 4}`,
        passportExpiry: saved?.passportExpiry || '2032-08-22',
        mealPreference: 'Asian Vegetarian (AVML)',
        seatNumber: `14${String.fromCharCode(65 + i)}`,
        extraBaggageKg: 0,
      });
    }
    for (let i = 0; i < children; i++) {
      list.push({
        id: `pax-chd-${i}`,
        type: 'Child',
        title: 'Master',
        firstName: 'Aarav',
        lastName: 'Menon',
        dateOfBirth: '2018-11-05',
        nationality: 'India',
        passportNumber: `Y992014${i + 2}`,
        passportExpiry: '2029-11-04',
        mealPreference: 'Child Meal (CHML)',
        seatNumber: `15${String.fromCharCode(65 + i)}`,
        extraBaggageKg: 0,
      });
    }
    for (let i = 0; i < infants; i++) {
      list.push({
        id: `pax-inf-${i}`,
        type: 'Infant',
        title: 'Miss',
        firstName: 'Diya',
        lastName: 'Menon',
        dateOfBirth: '2025-05-12',
        nationality: 'India',
        passportNumber: `W771029${i + 1}`,
        passportExpiry: '2030-05-11',
        mealPreference: 'Infant Bassinet Request',
        seatNumber: 'INF-LAP',
        extraBaggageKg: 0,
      });
    }
    this.passengers.set(list);
  }

  get totalPax(): number {
    return Math.max(1, this.passengers().length);
  }

  get taxesTotal(): number {
    return this.booking.selectedFlight().taxesAndFees * this.totalPax;
  }

  get finalTotal(): number {
    const fl = this.booking.selectedFlight();
    const fare = this.booking.selectedFareOption();
    const addons = this.booking.bookingAddons();
    const pax = this.totalPax;
    const baseFareTotal = (fl.baseFare + fare.priceDelta) * pax;
    const serviceFeeTotal = fl.serviceCharge * pax;
    const addonsTotal =
      (addons.travelInsurance ? 24 * pax : 0) +
      (addons.airportTransfer ? 55 : 0) +
      (addons.loungeAccess ? 38 * pax : 0) +
      (addons.fastTrackSecurity ? 19 * pax : 0) +
      (addons.zeroCancellationProtection ? 32 * pax : 0);
    const discount = this.booking.appliedPromo()?.discountUsd ?? 0;
    return Math.max(50, baseFareTotal + this.taxesTotal + serviceFeeTotal + addonsTotal - discount);
  }

  updatePassenger(idx: number, updated: PassengerDetail): void {
    this.passengers.update((prev) => prev.map((item, i) => (i === idx ? updated : item)));
  }

  updateSeat(idx: number, seatNumber: string): void {
    this.passengers.update((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, seatNumber } : item))
    );
  }

  toggleAddon(key: keyof BookingAddons): void {
    this.booking.setBookingAddons((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  private validateStep2(): boolean {
    const newErrors: Record<number, Record<string, string>> = {};
    let valid = true;
    this.passengers().forEach((p, idx) => {
      const e: Record<string, string> = {};
      if (!p.firstName.trim()) {
        e['firstName'] = 'First name is required';
        valid = false;
      }
      if (!p.lastName.trim()) {
        e['lastName'] = 'Last name is required';
        valid = false;
      }
      if (!p.passportNumber.trim() || p.passportNumber.trim().length < 6) {
        e['passportNumber'] = 'Valid passport number required';
        valid = false;
      }
      if (Object.keys(e).length > 0) newErrors[idx] = e;
    });
    this.errors.set(newErrors);
    if (!valid) {
      this.booking.showToast('Validation Error', 'Please complete all required passport details.', 'error');
    }
    return valid;
  }

  handleNextStep(): void {
    if (this.step() === 2 && !this.validateStep2()) return;
    if (this.step() === 3 && (!this.contactEmail().includes('@') || this.contactPhone().trim().length < 7)) {
      this.booking.showToast('Contact Required', 'Please provide a valid email and mobile number.', 'error');
      return;
    }
    this.step.update((prev) => Math.min(7, prev + 1));
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  async handleCompletePayment(e: Event): Promise<void> {
    e.preventDefault();
    this.isProcessingPayment.set(true);
    const fl = this.booking.selectedFlight();
    const fare = this.booking.selectedFareOption();
    const q = this.booking.flightQuery();
    const paxList = this.passengers();

    const paymentRes = await bookingAndPaymentService.processMockPayment({
      amount: this.finalTotal,
      currency: 'USD',
      method: this.paymentMethod(),
    });
    const generatedPnr = bookingAndPaymentService.generatePnr();

    const newBooking: BookingRecord = {
      id: `BK-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      pnr: generatedPnr,
      type: 'flight',
      status: 'Confirmed',
      title: `${fl.originCity} (${fl.origin}) → ${fl.destinationCity} (${fl.destination})`,
      subtitle: `${fl.airline} ${fl.flightNumber} • ${fare.name}`,
      createdAt: new Date().toISOString().slice(0, 10),
      travelDate: q.departureDate,
      returnDate: q.tripType === 'round-trip' ? q.returnDate : undefined,
      passengersCount: this.totalPax,
      primaryPassenger: `${paxList[0]?.title} ${paxList[0]?.firstName} ${paxList[0]?.lastName}`,
      contactEmail: this.contactEmail(),
      contactPhone: this.contactPhone(),
      totalAmount: this.finalTotal,
      taxesAmount: this.taxesTotal,
      paymentMethod:
        this.paymentMethod() === 'card'
          ? `Card ${this.cardNumber().slice(-4)} (${paymentRes.transactionId})`
          : this.paymentMethod() === 'upi'
            ? `UPI ${this.upiId()} (${paymentRes.transactionId})`
            : `NetBanking (${paymentRes.transactionId})`,
      gdsReference: `${fl.gdsProvider.toUpperCase()}-${generatedPnr}`,
      details: {
        airline: fl.airline,
        flightNumber: fl.flightNumber,
        aircraft: fl.aircraft,
        origin: `${fl.origin} (${fl.originTerminal})`,
        destination: `${fl.destination} (${fl.destinationTerminal})`,
        departureTime: fl.departureTime,
        arrivalTime: fl.arrivalTime,
        baggage: `${fare.checkInBag} Check-in + ${fare.cabinBag} Cabin`,
        seats: paxList.map((p) => p.seatNumber),
        eTicketNumbers: paxList.map(
          (_, i) => `176-${Math.floor(4000000000 + Math.random() * 900000000 + i)}`
        ),
      },
    };

    await bookingAndPaymentService.dispatchItineraryNotification(newBooking);
    this.booking.addBooking(newBooking);
    this.confirmedBooking.set(newBooking);
    this.isProcessingPayment.set(false);
    this.step.set(7);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
  }

  goDashboard(): void {
    this.booking.triggerCloudTransition('Opening Customer Dashboard...', () => {
      this.router.navigate(['/dashboard']);
    });
  }

  printPage(): void {
    if (typeof window !== 'undefined') {
      window.print();
    }
  }
}

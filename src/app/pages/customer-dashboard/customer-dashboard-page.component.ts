import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  LucideAngularModule,
  Plane,
  Hotel,
  Palmtree,
  Plus,
  Trash2,
  Eye,
  XCircle,
  LifeBuoy,
  ShieldCheck,
  Printer,
  Send,
  LogOut,
} from 'lucide-angular';
import {
  DashboardSidebarComponent,
  DashboardSectionId,
} from '../../components/booking/dashboard-sidebar/dashboard-sidebar.component';
import { StatusBadgeComponent } from '../../components/common/status-badge/status-badge.component';
import { ModalComponent } from '../../components/common/modal/modal.component';
import { TravelBookingService } from '../../services/travel-booking.service';
import { BookingRecord, SavedPassenger } from '../../../types/travel';

interface SupportTicket {
  id: string;
  pnr: string;
  subject: string;
  category: string;
  status: 'Open' | 'Resolved' | 'In Progress';
  createdAt: string;
}

@Component({
  selector: 'app-customer-dashboard-page',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    DashboardSidebarComponent,
    StatusBadgeComponent,
    ModalComponent,
  ],
  template: `
    <div class="min-h-screen bg-slate-50 pt-28 pb-14">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <!-- Page Header -->
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span class="text-xs font-extrabold uppercase tracking-[0.2em] text-brand-600">
              Traveler Portal &amp; GDS Vault
            </span>
            <h1 class="font-serif text-3xl sm:text-4xl font-bold text-slate-900">
              Customer Account Dashboard
            </h1>
          </div>
          <div class="flex items-center gap-2">
            <button
              type="button"
              (click)="navigateTo('/flights')"
              class="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-sm"
            >
              + Book New Flight
            </button>
            <button
              type="button"
              (click)="navigateTo('/hotels')"
              class="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold"
            >
              + Book Hotel
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <!-- Left 3 Columns: Sidebar -->
          <div class="lg:col-span-3">
            <app-dashboard-sidebar
              [activeSection]="activeSection()"
              (selectSection)="activeSection.set($event)"
            ></app-dashboard-sidebar>
          </div>

          <!-- Right 9 Columns: Active Dashboard Panel -->
          <div class="lg:col-span-9 space-y-6">
            <!-- 1. OVERVIEW -->
            @if (activeSection() === 'overview') {
              <div class="space-y-6">
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div class="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm">
                    <div class="text-xs font-bold uppercase text-slate-400">Active Bookings</div>
                    <div class="text-3xl font-serif font-extrabold text-slate-900 mt-1">
                      {{ activeBookingsCount() }}
                    </div>
                    <div class="text-[11px] text-emerald-600 font-semibold mt-1">Live PNR Synced</div>
                  </div>
                  <div class="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm">
                    <div class="text-xs font-bold uppercase text-slate-400">Flight Sectors</div>
                    <div class="text-3xl font-serif font-extrabold text-brand-600 mt-1">
                      {{ flightBookingsCount() }}
                    </div>
                    <div class="text-[11px] text-slate-500 mt-1">Amadeus &amp; Sabre</div>
                  </div>
                  <div class="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm">
                    <div class="text-xs font-bold uppercase text-slate-400">Saved Travelers</div>
                    <div class="text-3xl font-serif font-extrabold text-slate-900 mt-1">
                      {{ booking.savedPassengers().length }}
                    </div>
                    <div class="text-[11px] text-slate-500 mt-1">Passport Vault</div>
                  </div>
                  <div class="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm">
                    <div class="text-xs font-bold uppercase text-slate-400">Total Travel Spend</div>
                    <div class="text-3xl font-serif font-extrabold text-emerald-700 mt-1">
                      {{ booking.formatPrice(totalSpend()) }}
                    </div>
                    <div class="text-[11px] text-slate-500 mt-1">Platinum Tier</div>
                  </div>
                </div>

                <div class="space-y-3">
                  <h2 class="font-serif text-2xl font-bold text-slate-900">
                    All Recent Bookings &amp; PNR Vouchers
                  </h2>
                  <ng-container *ngTemplateOutlet="bookingCardsTpl; context: { $implicit: booking.bookings() }"></ng-container>
                </div>
              </div>
            }

            <!-- 2-7. BOOKING FILTER SECTIONS -->
            @if (isBookingFilterSection()) {
              <div class="space-y-4">
                <div class="bg-white rounded-3xl border border-slate-200 p-5 flex items-center justify-between">
                  <h2 class="font-serif text-2xl font-bold text-slate-900 capitalize">
                    {{ activeSection().replace('-', ' ') }}
                  </h2>
                  <span class="text-xs font-bold text-brand-600">
                    {{ sectionBookings().length }} Records
                  </span>
                </div>
                <ng-container *ngTemplateOutlet="bookingCardsTpl; context: { $implicit: sectionBookings() }"></ng-container>
              </div>
            }

            <!-- 8. SAVED PASSENGERS -->
            @if (activeSection() === 'saved-passengers') {
              <div class="space-y-6">
                <div class="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
                  <h2 class="font-serif text-2xl font-bold text-slate-900">
                    Saved Family &amp; Co-Travelers ({{ booking.savedPassengers().length }})
                  </h2>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    @for (sp of booking.savedPassengers(); track sp.id) {
                      <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3">
                        <div class="space-y-1 text-xs">
                          <div class="font-bold text-sm text-slate-900">
                            {{ sp.title }} {{ sp.firstName }} {{ sp.lastName }}
                            <span class="px-2 py-0.5 rounded bg-brand-100 text-brand-800 text-[10px]">
                              {{ sp.type }}
                            </span>
                          </div>
                          <div class="text-slate-600">
                            Passport: <strong class="font-mono">{{ sp.passportNumber }}</strong>
                            (Exp: {{ sp.passportExpiry }})
                          </div>
                          <div class="text-slate-500">
                            DOB: {{ sp.dateOfBirth }} • {{ sp.nationality }}
                          </div>
                          @if (sp.frequentFlyer) {
                            <div class="text-brand-700 font-semibold">{{ sp.frequentFlyer }}</div>
                          }
                        </div>
                        <button
                          type="button"
                          (click)="booking.removeSavedPassenger(sp.id)"
                          class="p-2 rounded-xl text-rose-500 hover:bg-rose-50"
                          title="Remove Traveler"
                        >
                          <lucide-icon [img]="Trash2Icon" class="w-4 h-4"></lucide-icon>
                        </button>
                      </div>
                    }
                  </div>
                </div>

                <form
                  (submit)="handleAddPassenger($event)"
                  class="bg-white rounded-3xl border border-slate-200 p-6 space-y-4"
                >
                  <h3 class="font-serif text-xl font-bold text-slate-900">
                    Add New Co-Traveler to Express Vault
                  </h3>
                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Title</label>
                      <select
                        [value]="newPax().title"
                        (change)="updateNewPax('title', $any($event.target).value)"
                        class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                      >
                        <option value="Mr">Mr</option>
                        <option value="Mrs">Mrs</option>
                        <option value="Ms">Ms</option>
                        <option value="Master">Master</option>
                        <option value="Miss">Miss</option>
                      </select>
                    </div>
                    <div>
                      <label class="block text-xs font-bold uppercase text-slate-600 mb-1">First Name *</label>
                      <input
                        type="text"
                        required
                        [value]="newPax().firstName"
                        (input)="updateNewPax('firstName', $any($event.target).value)"
                        placeholder="e.g. Vikram"
                        class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Last Name *</label>
                      <input
                        type="text"
                        required
                        [value]="newPax().lastName"
                        (input)="updateNewPax('lastName', $any($event.target).value)"
                        placeholder="e.g. Menon"
                        class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Passport Number *</label>
                      <input
                        type="text"
                        required
                        [value]="newPax().passportNumber"
                        (input)="updateNewPax('passportNumber', $any($event.target).value.toUpperCase())"
                        placeholder="Z8839201"
                        class="w-full px-3.5 py-2 rounded-xl border border-slate-200 font-mono text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Passport Expiry</label>
                      <input
                        type="date"
                        [value]="newPax().passportExpiry"
                        (input)="updateNewPax('passportExpiry', $any($event.target).value)"
                        class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Frequent Flyer #</label>
                      <input
                        type="text"
                        [value]="newPax().frequentFlyer"
                        (input)="updateNewPax('frequentFlyer', $any($event.target).value)"
                        placeholder="Emirates Skywards #..."
                        class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    class="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <lucide-icon [img]="PlusIcon" class="w-4 h-4"></lucide-icon>
                    <span>Save Co-Traveler</span>
                  </button>
                </form>
              </div>
            }

            <!-- 9. PERSONAL INFORMATION -->
            @if (activeSection() === 'personal-info') {
              <form
                (submit)="handleSaveProfile($event)"
                class="bg-white rounded-3xl border border-slate-200 p-6 space-y-5"
              >
                <h2 class="font-serif text-2xl font-bold text-slate-900">
                  Personal Information &amp; Billing Address
                </h2>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Full Name (As on Passport)
                    </label>
                    <input
                      type="text"
                      [value]="profileName()"
                      (input)="profileName.set($any($event.target).value)"
                      class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Registered Email</label>
                    <input
                      type="email"
                      [value]="profileEmail()"
                      (input)="profileEmail.set($any($event.target).value)"
                      class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Mobile / WhatsApp</label>
                    <input
                      type="tel"
                      [value]="profilePhone()"
                      (input)="profilePhone.set($any($event.target).value)"
                      class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Home Hub Airport</label>
                    <input
                      type="text"
                      value="COK — Cochin International Airport"
                      class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                    />
                  </div>
                  <div class="sm:col-span-2">
                    <label class="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Residential / Passport Delivery Address
                    </label>
                    <input
                      type="text"
                      [value]="profileAddress()"
                      (input)="profileAddress.set($any($event.target).value)"
                      class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                    />
                  </div>
                </div>
                <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                  <button
                    type="submit"
                    class="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold"
                  >
                    Save Profile Changes
                  </button>
                  @if (booking.user()) {
                    <button
                      type="button"
                      (click)="booking.logoutUser()"
                      class="px-5 py-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold inline-flex items-center gap-2 transition"
                    >
                      <lucide-icon [img]="LogOutIcon" class="w-4 h-4"></lucide-icon>
                      <span>Sign Out of Account</span>
                    </button>
                  }
                </div>
              </form>
            }

            <!-- 10. CHANGE PASSWORD -->
            @if (activeSection() === 'change-password') {
              <form
                (submit)="handleChangePassword($event)"
                class="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 max-w-xl"
              >
                <h2 class="font-serif text-2xl font-bold text-slate-900">Change Account Password</h2>
                <div>
                  <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Current Password *</label>
                  <input
                    type="password"
                    required
                    [value]="currentPwd()"
                    (input)="currentPwd.set($any($event.target).value)"
                    class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                  />
                </div>
                <div>
                  <label class="block text-xs font-bold uppercase text-slate-600 mb-1">New Password *</label>
                  <input
                    type="password"
                    required
                    [value]="newPwd()"
                    (input)="newPwd.set($any($event.target).value)"
                    class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                  />
                </div>
                <div>
                  <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Confirm New Password *</label>
                  <input
                    type="password"
                    required
                    [value]="confirmPwd()"
                    (input)="confirmPwd.set($any($event.target).value)"
                    class="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  class="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
                >
                  Update Password
                </button>
              </form>
            }

            <!-- 11. SUPPORT REQUESTS -->
            @if (activeSection() === 'support') {
              <div class="space-y-6">
                <form
                  (submit)="handleCreateTicket($event)"
                  class="bg-white rounded-3xl border border-slate-200 p-6 space-y-4"
                >
                  <div class="flex items-center gap-2 text-xs font-bold uppercase text-brand-600">
                    <lucide-icon [img]="LifeBuoyIcon" class="w-4 h-4"></lucide-icon>
                    <span>24/7 Priority PNR Support Desk</span>
                  </div>
                  <h2 class="font-serif text-2xl font-bold text-slate-900">
                    Raise a Support or Date-Change Request
                  </h2>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label class="block text-xs font-bold uppercase text-slate-600 mb-1">
                        Select Related Booking PNR
                      </label>
                      <select
                        [value]="ticketPnr()"
                        (change)="ticketPnr.set($any($event.target).value)"
                        class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-mono font-bold"
                      >
                        @for (b of booking.bookings(); track b.id) {
                          <option [value]="b.pnr">{{ b.pnr }} — {{ b.title }}</option>
                        }
                      </select>
                    </div>
                    <div>
                      <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Request Category</label>
                      <select
                        [value]="ticketCategory()"
                        (change)="ticketCategory.set($any($event.target).value)"
                        class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                      >
                        <option>Date Change / Re-issuance</option>
                        <option>Wheelchair / Special Meal SSR</option>
                        <option>Extra Baggage Pre-Purchase</option>
                        <option>GST Tax Invoice Copy</option>
                        <option>Refund &amp; Cancellation Status</option>
                      </select>
                    </div>
                    <div class="sm:col-span-2">
                      <label class="block text-xs font-bold uppercase text-slate-600 mb-1">
                        Describe Your Request *
                      </label>
                      <input
                        type="text"
                        required
                        [value]="ticketSubject()"
                        (input)="ticketSubject.set($any($event.target).value)"
                        placeholder="e.g. Please add 15Kg extra baggage to PNR FT9K4M..."
                        class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    class="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <lucide-icon [img]="SendIcon" class="w-3.5 h-3.5"></lucide-icon>
                    <span>Submit Support Ticket</span>
                  </button>
                </form>

                <div class="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
                  <h3 class="font-serif text-xl font-bold text-slate-900">Your Support Tickets</h3>
                  <div class="space-y-3">
                    @for (t of tickets(); track t.id) {
                      <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div class="flex items-center gap-2 text-xs">
                            <span class="font-mono font-bold text-slate-900">{{ t.id }}</span>
                            <span class="px-2 py-0.5 rounded bg-brand-50 text-brand-700 font-mono font-bold">
                              PNR: {{ t.pnr }}
                            </span>
                            <span class="text-slate-400">{{ t.createdAt }}</span>
                          </div>
                          <div class="font-bold text-sm text-slate-900 mt-1">{{ t.subject }}</div>
                          <div class="text-xs text-slate-500">{{ t.category }}</div>
                        </div>
                        <app-status-badge [status]="t.status" size="sm"></app-status-badge>
                      </div>
                    }
                  </div>
                </div>
              </div>
            }
          </div>
        </div>
      </div>

      <!-- Reusable Booking Cards Template -->
      <ng-template #bookingCardsTpl let-list>
        @if (list.length === 0) {
          <div class="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
            <p class="font-serif text-2xl font-bold text-slate-900">
              No Bookings Found in This Category
            </p>
            <p class="text-xs text-slate-500">
              Book a flight, luxury resort, or holiday package to see live PNR records here.
            </p>
            <button
              type="button"
              (click)="navigateTo('/flights')"
              class="px-5 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-bold"
            >
              Search Flights Now
            </button>
          </div>
        } @else {
          <div class="space-y-4">
            @for (bk of list; track bk.id) {
              <div class="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm hover:shadow-md transition flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div class="flex items-start gap-4">
                  <div class="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                    <lucide-icon [img]="getBookingIcon(bk.type)" class="w-6 h-6"></lucide-icon>
                  </div>
                  <div class="space-y-1">
                    <div class="flex flex-wrap items-center gap-2">
                      <app-status-badge [status]="bk.status" size="sm"></app-status-badge>
                      <span class="px-2.5 py-0.5 rounded-md bg-slate-900 text-amber-300 font-mono text-xs font-bold">
                        PNR: {{ bk.pnr }}
                      </span>
                      <span class="text-xs text-slate-400 font-mono">#{{ bk.id }}</span>
                    </div>
                    <h4 class="font-serif text-xl font-bold text-slate-900">{{ bk.title }}</h4>
                    <p class="text-xs text-slate-600">{{ bk.subtitle }}</p>
                    <div class="flex flex-wrap gap-4 pt-1 text-xs text-slate-500">
                      <span>Travel Date: <strong class="text-slate-800">{{ bk.travelDate }}</strong></span>
                      @if (bk.returnDate) {
                        <span>Return: <strong class="text-slate-800">{{ bk.returnDate }}</strong></span>
                      }
                      <span>
                        Lead Guest: <strong class="text-slate-800">{{ bk.primaryPassenger }}</strong>
                        ({{ bk.passengersCount }} Pax)
                      </span>
                    </div>
                  </div>
                </div>

                <div class="flex sm:flex-row lg:flex-col items-center lg:items-end justify-between gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                  <div class="lg:text-right">
                    <div class="text-xs text-slate-400">Total Paid</div>
                    <div class="text-2xl font-serif font-extrabold text-slate-900">
                      {{ booking.formatPrice(bk.totalAmount) }}
                    </div>
                  </div>

                  <div class="flex items-center gap-2">
                    <button
                      type="button"
                      (click)="selectedBookingModal.set(bk)"
                      class="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 transition"
                    >
                      <lucide-icon [img]="EyeIcon" class="w-3.5 h-3.5"></lucide-icon>
                      <span>View Voucher</span>
                    </button>
                    @if (bk.status !== 'Cancelled' && bk.status !== 'Completed') {
                      <button
                        type="button"
                        (click)="booking.cancelBooking(bk.id)"
                        class="px-3 py-2 rounded-xl border border-rose-200 hover:bg-rose-50 text-rose-600 text-xs font-bold inline-flex items-center gap-1 transition"
                      >
                        <lucide-icon [img]="XCircleIcon" class="w-3.5 h-3.5"></lucide-icon>
                        <span>Cancel</span>
                      </button>
                    }
                  </div>
                </div>
              </div>
            }
          </div>
        }
      </ng-template>

      <!-- Booking Voucher Modal -->
      @if (selectedBookingModal(); as modalBk) {
        <app-modal
          [isOpen]="true"
          (closed)="selectedBookingModal.set(null)"
          [title]="'Official Travel Voucher • PNR ' + modalBk.pnr"
          [subtitle]="'Booking Ref #' + modalBk.id + ' • GDS Locator: ' + (modalBk.gdsReference || 'AMADEUS-LIVE')"
          maxWidth="2xl"
        >
          <div class="space-y-5">
            <div class="p-5 rounded-2xl bg-slate-900 text-white flex flex-wrap items-center justify-between gap-4">
              <div>
                <div class="text-xs text-sky-400 font-bold uppercase">{{ modalBk.type }} Reservation</div>
                <div class="text-2xl font-serif font-bold mt-0.5">{{ modalBk.title }}</div>
                <div class="text-xs text-slate-300 mt-0.5">{{ modalBk.subtitle }}</div>
              </div>
              <div class="text-right">
                <div class="text-[11px] uppercase text-slate-400">PNR Locator</div>
                <div class="font-mono text-2xl font-extrabold text-amber-300">{{ modalBk.pnr }}</div>
              </div>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span class="text-slate-400 block">Primary Traveler</span>
                <strong class="text-slate-900">{{ modalBk.primaryPassenger }}</strong>
              </div>
              <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span class="text-slate-400 block">Travel Date</span>
                <strong class="text-slate-900">{{ modalBk.travelDate }}</strong>
              </div>
              <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span class="text-slate-400 block">Total Settled</span>
                <strong class="text-emerald-700">{{ booking.formatPrice(modalBk.totalAmount) }}</strong>
              </div>
            </div>

            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
              <div class="font-bold text-slate-800 uppercase tracking-wider mb-1">
                Technical Supplier Metadata
              </div>
              @for (entry of detailEntries(modalBk.details); track entry.key) {
                <div class="flex justify-between">
                  <span class="text-slate-500 capitalize">{{ entry.key }}:</span>
                  <span class="font-semibold text-slate-900">{{ entry.value }}</span>
                </div>
              }
            </div>

            <div class="flex items-center justify-between pt-3 border-t border-slate-200">
              <span class="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                <lucide-icon [img]="ShieldCheckIcon" class="w-4 h-4"></lucide-icon>
                IATA Verified Electronic Voucher
              </span>
              <div class="flex gap-2">
                <button
                  type="button"
                  (click)="printPage()"
                  class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5"
                >
                  <lucide-icon [img]="PrinterIcon" class="w-3.5 h-3.5"></lucide-icon>
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  (click)="selectedBookingModal.set(null)"
                  class="px-5 py-2 rounded-xl bg-brand-600 text-white text-xs font-bold"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </app-modal>
      }
    </div>
  `,
})
export class CustomerDashboardPageComponent {
  readonly booking = inject(TravelBookingService);
  private readonly router = inject(Router);

  readonly PlusIcon = Plus;
  readonly Trash2Icon = Trash2;
  readonly EyeIcon = Eye;
  readonly XCircleIcon = XCircle;
  readonly LifeBuoyIcon = LifeBuoy;
  readonly ShieldCheckIcon = ShieldCheck;
  readonly PrinterIcon = Printer;
  readonly SendIcon = Send;
  readonly LogOutIcon = LogOut;

  readonly activeSection = signal<DashboardSectionId>('overview');
  readonly selectedBookingModal = signal<BookingRecord | null>(null);

  readonly newPax = signal<Omit<SavedPassenger, 'id'>>({
    title: 'Mr',
    firstName: '',
    lastName: '',
    type: 'Adult',
    dateOfBirth: '1990-06-15',
    nationality: 'India',
    passportNumber: '',
    passportExpiry: '2033-06-14',
    frequentFlyer: '',
  });

  readonly profileName = signal(this.booking.user()?.name || 'Naeem pm');
  readonly profileEmail = signal(this.booking.user()?.email || 'naeem.pm@eszestours.in');
  readonly profilePhone = signal(this.booking.user()?.phone || '+91 98470 44210');
  readonly profileAddress = signal(
    'Villa 14, Marine Drive Enclave, Ernakulam, Kochi - 682031, Kerala'
  );

  readonly currentPwd = signal('');
  readonly newPwd = signal('');
  readonly confirmPwd = signal('');

  readonly tickets = signal<SupportTicket[]>([
    {
      id: 'TKT-9042',
      pnr: 'FT9K4M',
      subject: 'Request Bassinet / Window Seat Confirmation on Emirates EK 531',
      category: 'Seat & Meal Assignment',
      status: 'Resolved',
      createdAt: '2026-11-03',
    },
    {
      id: 'TKT-9108',
      pnr: 'FT6Z1Q',
      subject: 'Add Jungfraujoch Toboggan Pass for 2 Adults',
      category: 'Holiday Add-on',
      status: 'In Progress',
      createdAt: '2026-11-06',
    },
  ]);
  readonly ticketPnr = signal('FT9K4M');
  readonly ticketCategory = signal('Date Change / Re-issuance');
  readonly ticketSubject = signal('');

  readonly activeBookingsCount = computed(
    () => this.booking.bookings().filter((b) => b.status !== 'Cancelled').length
  );

  readonly flightBookingsCount = computed(
    () => this.booking.bookings().filter((b) => b.type === 'flight').length
  );

  readonly totalSpend = computed(() =>
    this.booking
      .bookings()
      .filter((b) => b.status !== 'Cancelled')
      .reduce((acc, b) => acc + b.totalAmount, 0)
  );

  readonly isBookingFilterSection = computed(() => {
    const s = this.activeSection();
    return (
      s === 'my-flights' ||
      s === 'my-hotels' ||
      s === 'my-holidays' ||
      s === 'upcoming' ||
      s === 'history' ||
      s === 'cancelled'
    );
  });

  readonly sectionBookings = computed(() => {
    const list = this.booking.bookings();
    switch (this.activeSection()) {
      case 'my-flights':
        return list.filter((b) => b.type === 'flight');
      case 'my-hotels':
        return list.filter((b) => b.type === 'hotel');
      case 'my-holidays':
        return list.filter((b) => b.type === 'holiday' || b.type === 'service');
      case 'upcoming':
        return list.filter((b) => b.status === 'Upcoming' || b.status === 'Confirmed');
      case 'history':
        return list.filter((b) => b.status === 'Completed' || b.status === 'Confirmed');
      case 'cancelled':
        return list.filter((b) => b.status === 'Cancelled');
      default:
        return list;
    }
  });

  getBookingIcon(type: BookingRecord['type']) {
    return type === 'flight' ? Plane : type === 'hotel' ? Hotel : Palmtree;
  }

  detailEntries(details: Record<string, any>): { key: string; value: string }[] {
    return Object.entries(details).map(([key, v]) => ({
      key,
      value: Array.isArray(v) ? v.join(', ') : String(v),
    }));
  }

  updateNewPax<K extends keyof Omit<SavedPassenger, 'id'>>(
    field: K,
    val: Omit<SavedPassenger, 'id'>[K]
  ): void {
    this.newPax.update((prev) => ({ ...prev, [field]: val }));
  }

  handleAddPassenger(e: Event): void {
    e.preventDefault();
    const p = this.newPax();
    if (!p.firstName || !p.passportNumber) return;
    this.booking.addSavedPassenger({ ...p, id: `PAX-${Date.now()}` });
    this.newPax.set({
      title: 'Mr',
      firstName: '',
      lastName: '',
      type: 'Adult',
      dateOfBirth: '1990-06-15',
      nationality: 'India',
      passportNumber: '',
      passportExpiry: '2033-06-14',
      frequentFlyer: '',
    });
  }

  handleSaveProfile(e: Event): void {
    e.preventDefault();
    this.booking.showToast('Profile Updated', 'Your personal traveler record has been saved.');
  }

  handleChangePassword(e: Event): void {
    e.preventDefault();
    if (this.newPwd() !== this.confirmPwd()) {
      this.booking.showToast('Password Mismatch', 'New passwords do not match.', 'error');
      return;
    }
    this.currentPwd.set('');
    this.newPwd.set('');
    this.confirmPwd.set('');
    this.booking.showToast(
      'Password Updated',
      'Your Skywards account security credentials were updated.'
    );
  }

  handleCreateTicket(e: Event): void {
    e.preventDefault();
    if (!this.ticketSubject().trim()) return;
    const t: SupportTicket = {
      id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
      pnr: this.ticketPnr(),
      subject: this.ticketSubject(),
      category: this.ticketCategory(),
      status: 'In Progress',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    this.tickets.update((prev) => [t, ...prev]);
    this.ticketSubject.set('');
    this.booking.showToast(
      'Concierge Support Ticket Raised',
      `Ticket ${t.id} assigned to 24/7 GDS Desk.`
    );
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
  }

  printPage(): void {
    if (typeof window !== 'undefined') {
      window.print();
    }
  }
}

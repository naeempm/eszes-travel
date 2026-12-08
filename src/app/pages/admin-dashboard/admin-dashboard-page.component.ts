import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideAngularModule,
  Activity,
  Server,
  RefreshCw,
  DollarSign,
  Plane,
  Hotel,
  Palmtree,
} from 'lucide-angular';
import {
  AdminSidebarComponent,
  AdminTabId,
} from '../../components/booking/admin-sidebar/admin-sidebar.component';
import { StatusBadgeComponent } from '../../components/common/status-badge/status-badge.component';
import { TravelBookingService } from '../../services/travel-booking.service';
import { MOCK_FLIGHTS, MOCK_HOTELS, MOCK_PACKAGES } from '../../../data/mockData';
import { BookingRecord } from '../../../types/travel';
import { API_CONFIG } from '../../../services/api/travelApiService';

@Component({
  selector: 'app-admin-dashboard-page',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, AdminSidebarComponent, StatusBadgeComponent],
  template: `
    <div class="min-h-screen bg-slate-100 pt-28 pb-14">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span class="text-xs font-extrabold uppercase tracking-[0.2em] text-brand-600">
              Enterprise OTA Management &amp; GDS Control Center
            </span>
            <h1 class="font-serif text-3xl sm:text-4xl font-bold text-slate-900">
              Eszes Tours Admin Dashboard
            </h1>
          </div>
          <button
            type="button"
            (click)="syncInventory()"
            class="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-2"
          >
            <lucide-icon [img]="RefreshCwIcon" class="w-3.5 h-3.5"></lucide-icon>
            <span>Sync GDS &amp; Supplier Inventory</span>
          </button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div class="lg:col-span-3">
            <app-admin-sidebar
              [activeTab]="activeTab()"
              (selectTab)="activeTab.set($event)"
            ></app-admin-sidebar>
          </div>

          <div class="lg:col-span-9 space-y-6">
            <!-- KPI Strip -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div class="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
                <div class="flex items-center justify-between text-xs font-bold text-slate-400 uppercase">
                  <span>Gross OTA Volume</span>
                  <lucide-icon [img]="DollarSignIcon" class="w-4 h-4 text-emerald-600"></lucide-icon>
                </div>
                <div class="text-3xl font-serif font-extrabold text-slate-900 mt-1">
                  {{ booking.formatPrice(totalRevenue()) }}
                </div>
                <div class="text-[11px] text-emerald-600 font-semibold mt-1">+18.4% vs last month</div>
              </div>

              <div class="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
                <div class="flex items-center justify-between text-xs font-bold text-slate-400 uppercase">
                  <span>Issued PNRs</span>
                  <lucide-icon [img]="PlaneIcon" class="w-4 h-4 text-brand-600"></lucide-icon>
                </div>
                <div class="text-3xl font-serif font-extrabold text-slate-900 mt-1">
                  {{ booking.bookings().length }}
                </div>
                <div class="text-[11px] text-slate-500 mt-1">99.4% Auto-Ticketed</div>
              </div>

              <div class="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
                <div class="flex items-center justify-between text-xs font-bold text-slate-400 uppercase">
                  <span>Hotel Contracts</span>
                  <lucide-icon [img]="HotelIcon" class="w-4 h-4 text-amber-500"></lucide-icon>
                </div>
                <div class="text-3xl font-serif font-extrabold text-slate-900 mt-1">
                  {{ mockHotels.length }} Resorts
                </div>
                <div class="text-[11px] text-slate-500 mt-1">Hotelbeds + Expedia + TBO</div>
              </div>

              <div class="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
                <div class="flex items-center justify-between text-xs font-bold text-slate-400 uppercase">
                  <span>Holiday Departures</span>
                  <lucide-icon [img]="PalmtreeIcon" class="w-4 h-4 text-emerald-600"></lucide-icon>
                </div>
                <div class="text-3xl font-serif font-extrabold text-slate-900 mt-1">
                  {{ mockPackages.length }} Series
                </div>
                <div class="text-[11px] text-slate-500 mt-1">Domestic &amp; International</div>
              </div>
            </div>

            <!-- Analytics & PNR Desk -->
            @if (activeTab() === 'analytics' || activeTab() === 'pnr-desk') {
              <div class="space-y-4">
                <div class="flex items-center justify-between">
                  <h2 class="font-serif text-2xl font-bold text-slate-900">
                    Live Customer PNR &amp; Ticketing Queue
                  </h2>
                  <span class="text-xs font-semibold text-slate-500">
                    Real-time sync with Customer Checkout
                  </span>
                </div>

                <div class="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
                  <div class="overflow-x-auto">
                    <table class="w-full text-left border-collapse">
                      <thead>
                        <tr class="bg-slate-50 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          <th class="px-5 py-3.5">PNR / Ref</th>
                          <th class="px-5 py-3.5">Sector / Service</th>
                          <th class="px-5 py-3.5">Lead Traveler</th>
                          <th class="px-5 py-3.5">Travel Date</th>
                          <th class="px-5 py-3.5">Gross Total</th>
                          <th class="px-5 py-3.5">GDS Status</th>
                          <th class="px-5 py-3.5">Actions</th>
                        </tr>
                      </thead>
                      <tbody class="divide-y divide-slate-100">
                        @for (row of booking.bookings(); track row.id) {
                          <tr class="hover:bg-slate-50/70 transition">
                            <td class="px-5 py-4">
                              <span class="px-2 py-0.5 rounded bg-slate-900 text-amber-300 font-mono text-xs font-bold">
                                {{ row.pnr }}
                              </span>
                              <div class="text-[11px] text-slate-400 font-mono mt-0.5">{{ row.id }}</div>
                            </td>
                            <td class="px-5 py-4">
                              <div class="font-bold text-slate-900 text-xs">{{ row.title }}</div>
                              <div class="text-[11px] text-slate-500">{{ row.subtitle }}</div>
                            </td>
                            <td class="px-5 py-4">
                              <div class="font-semibold text-xs text-slate-800">
                                {{ row.primaryPassenger }} ({{ row.passengersCount }} Pax)
                              </div>
                              <div class="text-[11px] text-slate-400">{{ row.contactEmail }}</div>
                            </td>
                            <td class="px-5 py-4">
                              <span class="text-xs font-semibold">{{ row.travelDate }}</span>
                            </td>
                            <td class="px-5 py-4">
                              <span class="font-serif font-extrabold text-sm text-slate-900">
                                {{ booking.formatPrice(row.totalAmount) }}
                              </span>
                            </td>
                            <td class="px-5 py-4">
                              <app-status-badge [status]="row.status" size="sm"></app-status-badge>
                            </td>
                            <td class="px-5 py-4">
                              <div class="flex items-center gap-2">
                                <button
                                  type="button"
                                  (click)="resendTicket(row)"
                                  class="px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700 text-xs font-bold hover:bg-brand-100"
                                >
                                  Re-send Ticket
                                </button>
                                @if (row.status !== 'Cancelled') {
                                  <button
                                    type="button"
                                    (click)="booking.cancelBooking(row.id)"
                                    class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 text-xs font-bold hover:bg-rose-100"
                                  >
                                    Void PNR
                                  </button>
                                }
                              </div>
                            </td>
                          </tr>
                        }
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            }

            <!-- Flight Inventory -->
            @if (activeTab() === 'flight-inventory') {
              <div class="space-y-4">
                <h2 class="font-serif text-2xl font-bold text-slate-900">
                  GDS Airline Sector &amp; Fare Family Rules
                </h2>
                <div class="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
                  <div class="overflow-x-auto">
                    <table class="w-full text-left border-collapse">
                      <thead>
                        <tr class="bg-slate-50 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          <th class="px-5 py-3.5">Airline &amp; Flight</th>
                          <th class="px-5 py-3.5">GDS Pipe</th>
                          <th class="px-5 py-3.5">Sector</th>
                          <th class="px-5 py-3.5">Published Total</th>
                          <th class="px-5 py-3.5">Quota Left</th>
                        </tr>
                      </thead>
                      <tbody class="divide-y divide-slate-100">
                        @for (f of mockFlights; track f.id) {
                          <tr class="hover:bg-slate-50/70 transition">
                            <td class="px-5 py-4 font-bold text-xs text-slate-900">
                              {{ f.airline }} ({{ f.flightNumber }})
                            </td>
                            <td class="px-5 py-4">
                              <span class="px-2 py-0.5 rounded bg-slate-100 font-mono text-xs font-bold">
                                {{ f.gdsProvider }}
                              </span>
                            </td>
                            <td class="px-5 py-4 text-xs font-semibold">
                              {{ f.origin }} → {{ f.destination }} ({{ f.duration }})
                            </td>
                            <td class="px-5 py-4 font-bold text-brand-700">
                              {{ booking.formatPrice(f.totalPrice) }}
                            </td>
                            <td class="px-5 py-4 text-xs font-bold">{{ f.seatsLeft }} Seats</td>
                          </tr>
                        }
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            }

            <!-- Hotel Contracts -->
            @if (activeTab() === 'hotel-contracts') {
              <div class="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
                <h2 class="font-serif text-2xl font-bold text-slate-900">
                  Direct Resort &amp; Supplier Rate Contracts
                </h2>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  @for (h of mockHotels; track h.id) {
                    <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                      <div>
                        <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-brand-100 text-brand-800">
                          {{ h.supplier }}
                        </span>
                        <h4 class="font-bold text-sm text-slate-900 mt-1">{{ h.name }}</h4>
                        <p class="text-xs text-slate-500">
                          {{ h.city }}, {{ h.country }} • {{ h.rooms.length }} Room Types
                        </p>
                      </div>
                      <div class="text-right">
                        <div class="font-serif font-extrabold text-lg text-slate-900">
                          {{ booking.formatPrice(h.pricePerNight) }}
                        </div>
                        <app-status-badge status="Active" size="sm"></app-status-badge>
                      </div>
                    </div>
                  }
                </div>
              </div>
            }

            <!-- Holiday CMS -->
            @if (activeTab() === 'holiday-cms') {
              <div class="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
                <h2 class="font-serif text-2xl font-bold text-slate-900">
                  Holiday Package Marketplace CMS
                </h2>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  @for (p of mockPackages; track p.id) {
                    <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                      <div>
                        <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                          {{ p.region }} • {{ p.category }}
                        </span>
                        <h4 class="font-bold text-sm text-slate-900 mt-1">{{ p.title }}</h4>
                        <p class="text-xs text-slate-500">
                          {{ p.duration }} • Next: {{ p.nextDeparture }}
                        </p>
                      </div>
                      <div class="text-right">
                        <div class="font-serif font-extrabold text-lg text-slate-900">
                          {{ booking.formatPrice(p.price) }}
                        </div>
                        <app-status-badge status="Active" size="sm"></app-status-badge>
                      </div>
                    </div>
                  }
                </div>
              </div>
            }

            <!-- GDS Integrations -->
            @if (activeTab() === 'gds-integrations') {
              <div class="bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
                <div class="flex items-center justify-between">
                  <div>
                    <h2 class="font-serif text-2xl font-bold text-slate-900">
                      Backend GDS &amp; Supplier API Integration Layer
                    </h2>
                    <p class="text-xs text-slate-500 mt-0.5">
                      Configured in <code>src/services/api/travelApiService.ts</code> • Current Mode:
                      <strong>
                        {{ apiConfig.USE_MOCK_INVENTORY ? 'MOCK_SIMULATION' : 'LIVE_PRODUCTION' }}
                      </strong>
                    </p>
                  </div>
                  <app-status-badge status="Active"></app-status-badge>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  @for (api of gdsApis; track api.name) {
                    <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                      <div class="flex items-center justify-between">
                        <span class="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                          <lucide-icon [img]="ServerIcon" class="w-4 h-4 text-brand-600"></lucide-icon>
                          {{ api.name }}
                        </span>
                        <lucide-icon [img]="ActivityIcon" class="w-4 h-4 text-emerald-600"></lucide-icon>
                      </div>
                      <div class="font-mono text-[11px] text-brand-700 bg-brand-50 px-2.5 py-1 rounded">
                        {{ api.endpoint }}
                      </div>
                      <p class="text-xs text-slate-600">{{ api.role }}</p>
                      <div class="text-[11px] font-semibold text-emerald-700">● {{ api.status }}</div>
                    </div>
                  }
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class AdminDashboardPageComponent {
  readonly booking = inject(TravelBookingService);

  readonly ActivityIcon = Activity;
  readonly ServerIcon = Server;
  readonly RefreshCwIcon = RefreshCw;
  readonly DollarSignIcon = DollarSign;
  readonly PlaneIcon = Plane;
  readonly HotelIcon = Hotel;
  readonly PalmtreeIcon = Palmtree;

  readonly mockFlights = MOCK_FLIGHTS;
  readonly mockHotels = MOCK_HOTELS;
  readonly mockPackages = MOCK_PACKAGES;
  readonly apiConfig = API_CONFIG;

  readonly activeTab = signal<AdminTabId>('analytics');

  readonly totalRevenue = computed(() =>
    this.booking
      .bookings()
      .filter((b) => b.status !== 'Cancelled')
      .reduce((sum, b) => sum + b.totalAmount, 0)
  );

  readonly gdsApis = [
    {
      name: 'Amadeus Enterprise GDS API',
      endpoint: API_CONFIG.AMADEUS_BASE_URL,
      role: 'Flight Search, Fare Families, Seat Maps & PNR Creation',
      status: 'Connected (Simulation Ready)',
    },
    {
      name: 'Sabre & Travelport Universal API',
      endpoint: API_CONFIG.SABRE_BASE_URL,
      role: 'LCC & Full-Service Airline Inventory Aggregation',
      status: 'Connected (Simulation Ready)',
    },
    {
      name: 'Hotelbeds APItude & Expedia Rapid',
      endpoint: API_CONFIG.HOTELBEDS_BASE_URL,
      role: 'Global Luxury Resort Rates, Room Allocation & Vouchers',
      status: 'Connected (Simulation Ready)',
    },
    {
      name: 'Stripe / Razorpay Payment & Webhook Service',
      endpoint: `${API_CONFIG.BACKEND_API_URL}/payments/intents`,
      role: 'Multi-Currency Settlement, E-Ticket PDF & WhatsApp Dispatch',
      status: 'Connected (Sandbox Mode)',
    },
  ];

  syncInventory(): void {
    this.booking.showToast(
      'GDS Cache Synchronized',
      'Amadeus, Sabre & Hotelbeds inventory caches refreshed.'
    );
  }

  resendTicket(row: BookingRecord): void {
    this.booking.showToast(
      `E-Ticket Re-dispatched (${row.pnr})`,
      `Sent to ${row.contactEmail} via transactional webhook.`
    );
  }
}

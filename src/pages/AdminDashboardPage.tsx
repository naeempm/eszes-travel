import React, { useState } from 'react';
import {
  Activity,
  Server,
  RefreshCw,
  DollarSign,
  Plane,
  Hotel,
  Palmtree,
} from 'lucide-react';
import { AdminSidebar, AdminTabId } from '../components/booking/AdminSidebar';
import { DataTable, Column } from '../components/common/DataTable';
import { StatusBadge } from '../components/common/StatusBadge';
import { useTravelBooking } from '../context/TravelBookingContext';
import { MOCK_FLIGHTS, MOCK_HOTELS, MOCK_PACKAGES } from '../data/mockData';
import { BookingRecord, FlightOffer } from '../types/travel';
import { API_CONFIG } from '../services/api/travelApiService';

export const AdminDashboardPage: React.FC = () => {
  const { bookings, cancelBooking, formatPrice, showToast } = useTravelBooking();
  const [activeTab, setActiveTab] = useState<AdminTabId>('analytics');

  const activeBookings = bookings.filter((b) => b.status !== 'Cancelled');
  const totalRevenue = activeBookings.reduce((sum, b) => sum + b.totalAmount, 0);

  const bookingColumns: Column<BookingRecord>[] = [
    {
      key: 'pnr',
      header: 'PNR / Ref',
      render: (row) => (
        <div>
          <span className="px-2 py-0.5 rounded bg-slate-900 text-amber-300 font-mono text-xs font-bold">
            {row.pnr}
          </span>
          <div className="text-[11px] text-slate-400 font-mono mt-0.5">{row.id}</div>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Sector / Service',
      render: (row) => (
        <div>
          <div className="font-bold text-slate-900 text-xs">{row.title}</div>
          <div className="text-[11px] text-slate-500">{row.subtitle}</div>
        </div>
      ),
    },
    {
      key: 'passenger',
      header: 'Lead Traveler',
      render: (row) => (
        <div>
          <div className="font-semibold text-xs text-slate-800">
            {row.primaryPassenger} ({row.passengersCount} Pax)
          </div>
          <div className="text-[11px] text-slate-400">{row.contactEmail}</div>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Travel Date',
      render: (row) => <span className="text-xs font-semibold">{row.travelDate}</span>,
    },
    {
      key: 'amount',
      header: 'Gross Total',
      render: (row) => (
        <span className="font-serif font-extrabold text-sm text-slate-900">
          {formatPrice(row.totalAmount)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'GDS Status',
      render: (row) => <StatusBadge status={row.status} size="sm" />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              showToast(
                `E-Ticket Re-dispatched (${row.pnr})`,
                `Sent to ${row.contactEmail} via transactional webhook.`
              )
            }
            className="px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700 text-xs font-bold hover:bg-brand-100"
          >
            Re-send Ticket
          </button>
          {row.status !== 'Cancelled' && (
            <button
              type="button"
              onClick={() => cancelBooking(row.id)}
              className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 text-xs font-bold hover:bg-rose-100"
            >
              Void PNR
            </button>
          )}
        </div>
      ),
    },
  ];

  const flightColumns: Column<FlightOffer>[] = [
    {
      key: 'flight',
      header: 'Airline & Flight',
      render: (f) => (
        <div className="font-bold text-xs text-slate-900">
          {f.airline} ({f.flightNumber})
        </div>
      ),
    },
    {
      key: 'gds',
      header: 'GDS Pipe',
      render: (f) => (
        <span className="px-2 py-0.5 rounded bg-slate-100 font-mono text-xs font-bold">
          {f.gdsProvider}
        </span>
      ),
    },
    {
      key: 'route',
      header: 'Sector',
      render: (f) => (
        <span className="text-xs font-semibold">
          {f.origin} → {f.destination} ({f.duration})
        </span>
      ),
    },
    {
      key: 'fare',
      header: 'Published Total',
      render: (f) => (
        <span className="font-bold text-brand-700">{formatPrice(f.totalPrice)}</span>
      ),
    },
    {
      key: 'seats',
      header: 'Quota Left',
      render: (f) => <span className="text-xs font-bold">{f.seatsLeft} Seats</span>,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100 pt-28 pb-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-brand-600">
              Enterprise OTA Management & GDS Control Center
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900">
              Eszes Tours Admin Dashboard
            </h1>
          </div>
          <button
            type="button"
            onClick={() =>
              showToast(
                'GDS Cache Synchronized',
                'Amadeus, Sabre & Hotelbeds inventory caches refreshed.'
              )
            }
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-2"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync GDS & Supplier Inventory</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-3">
            <AdminSidebar activeTab={activeTab} onSelectTab={setActiveTab} />
          </div>

          <div className="lg:col-span-9 space-y-6">
            {/* KPI Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase">
                  <span>Gross OTA Volume</span>
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-3xl font-serif font-extrabold text-slate-900 mt-1">
                  {formatPrice(totalRevenue)}
                </div>
                <div className="text-[11px] text-emerald-600 font-semibold mt-1">
                  +18.4% vs last month
                </div>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase">
                  <span>Issued PNRs</span>
                  <Plane className="w-4 h-4 text-brand-600" />
                </div>
                <div className="text-3xl font-serif font-extrabold text-slate-900 mt-1">
                  {bookings.length}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  99.4% Auto-Ticketed
                </div>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase">
                  <span>Hotel Contracts</span>
                  <Hotel className="w-4 h-4 text-amber-500" />
                </div>
                <div className="text-3xl font-serif font-extrabold text-slate-900 mt-1">
                  {MOCK_HOTELS.length} Resorts
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  Hotelbeds + Expedia + TBO
                </div>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase">
                  <span>Holiday Departures</span>
                  <Palmtree className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-3xl font-serif font-extrabold text-slate-900 mt-1">
                  {MOCK_PACKAGES.length} Series
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  Domestic & International
                </div>
              </div>
            </div>

            {(activeTab === 'analytics' || activeTab === 'pnr-desk') && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-bold text-slate-900">
                    Live Customer PNR & Ticketing Queue
                  </h2>
                  <span className="text-xs font-semibold text-slate-500">
                    Real-time sync with Customer Checkout
                  </span>
                </div>
                <DataTable
                  columns={bookingColumns}
                  data={bookings}
                  keyExtractor={(r) => r.id}
                />
              </div>
            )}

            {activeTab === 'flight-inventory' && (
              <div className="space-y-4">
                <h2 className="font-serif text-2xl font-bold text-slate-900">
                  GDS Airline Sector & Fare Family Rules
                </h2>
                <DataTable
                  columns={flightColumns}
                  data={MOCK_FLIGHTS}
                  keyExtractor={(f) => f.id}
                />
              </div>
            )}

            {activeTab === 'hotel-contracts' && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
                <h2 className="font-serif text-2xl font-bold text-slate-900">
                  Direct Resort & Supplier Rate Contracts
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {MOCK_HOTELS.map((h) => (
                    <div
                      key={h.id}
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                    >
                      <div>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-brand-100 text-brand-800">
                          {h.supplier}
                        </span>
                        <h4 className="font-bold text-sm text-slate-900 mt-1">
                          {h.name}
                        </h4>
                        <p className="text-xs text-slate-500">
                          {h.city}, {h.country} • {h.rooms.length} Room Types
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="font-serif font-extrabold text-lg text-slate-900">
                          {formatPrice(h.pricePerNight)}
                        </div>
                        <StatusBadge status="Active" size="sm" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'holiday-cms' && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
                <h2 className="font-serif text-2xl font-bold text-slate-900">
                  Holiday Package Marketplace CMS
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {MOCK_PACKAGES.map((p) => (
                    <div
                      key={p.id}
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                    >
                      <div>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                          {p.region} • {p.category}
                        </span>
                        <h4 className="font-bold text-sm text-slate-900 mt-1">
                          {p.title}
                        </h4>
                        <p className="text-xs text-slate-500">
                          {p.duration} • Next: {p.nextDeparture}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="font-serif font-extrabold text-lg text-slate-900">
                          {formatPrice(p.price)}
                        </div>
                        <StatusBadge status="Active" size="sm" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'gds-integrations' && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-serif text-2xl font-bold text-slate-900">
                      Backend GDS & Supplier API Integration Layer
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Configured in <code>src/services/api/travelApiService.ts</code> • Current Mode:{' '}
                      <strong>
                        {API_CONFIG.USE_MOCK_INVENTORY ? 'MOCK_SIMULATION' : 'LIVE_PRODUCTION'}
                      </strong>
                    </p>
                  </div>
                  <StatusBadge status="Active" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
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
                  ].map((api) => (
                    <div
                      key={api.name}
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                          <Server className="w-4 h-4 text-brand-600" />
                          {api.name}
                        </span>
                        <Activity className="w-4 h-4 text-emerald-600" />
                      </div>
                      <div className="font-mono text-[11px] text-brand-700 bg-brand-50 px-2.5 py-1 rounded">
                        {api.endpoint}
                      </div>
                      <p className="text-xs text-slate-600">{api.role}</p>
                      <div className="text-[11px] font-semibold text-emerald-700">
                        ● {api.status}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

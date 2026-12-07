import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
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
} from 'lucide-react';
import {
  DashboardSidebar,
  DashboardSectionId,
} from '../components/booking/DashboardSidebar';
import { StatusBadge } from '../components/common/StatusBadge';
import { Modal } from '../components/common/Modal';
import { useTravelBooking } from '../context/TravelBookingContext';
import { BookingRecord, SavedPassenger } from '../types/travel';

interface SupportTicket {
  id: string;
  pnr: string;
  subject: string;
  category: string;
  status: 'Open' | 'Resolved' | 'In Progress';
  createdAt: string;
}

export const CustomerDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    bookings,
    cancelBooking,
    savedPassengers,
    addSavedPassenger,
    removeSavedPassenger,
    formatPrice,
    showToast,
    user,
    logoutUser,
  } = useTravelBooking();

  const [activeSection, setActiveSection] = useState<DashboardSectionId>('overview');
  const [selectedBookingModal, setSelectedBookingModal] = useState<BookingRecord | null>(
    null
  );

  // Add Saved Passenger Form
  const [newPax, setNewPax] = useState<Omit<SavedPassenger, 'id'>>({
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

  // Personal Info Form
  const [profileName, setProfileName] = useState(user?.name || 'Naeem pm');
  const [profileEmail, setProfileEmail] = useState(
    user?.email || 'naeem.pm@eszestours.in'
  );
  const [profilePhone, setProfilePhone] = useState(user?.phone || '+91 98470 44210');
  const [profileAddress, setProfileAddress] = useState(
    'Villa 14, Marine Drive Enclave, Ernakulam, Kochi - 682031, Kerala'
  );

  // Password Form
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');

  // Support Requests
  const [tickets, setTickets] = useState<SupportTicket[]>([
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
  const [ticketPnr, setTicketPnr] = useState('FT9K4M');
  const [ticketCategory, setTicketCategory] = useState('Date Change / Re-issuance');
  const [ticketSubject, setTicketSubject] = useState('');

  const filterBookingsForSection = (section: DashboardSectionId): BookingRecord[] => {
    switch (section) {
      case 'my-flights':
        return bookings.filter((b) => b.type === 'flight');
      case 'my-hotels':
        return bookings.filter((b) => b.type === 'hotel');
      case 'my-holidays':
        return bookings.filter((b) => b.type === 'holiday' || b.type === 'service');
      case 'upcoming':
        return bookings.filter(
          (b) => b.status === 'Upcoming' || b.status === 'Confirmed'
        );
      case 'history':
        return bookings.filter((b) => b.status === 'Completed' || b.status === 'Confirmed');
      case 'cancelled':
        return bookings.filter((b) => b.status === 'Cancelled');
      default:
        return bookings;
    }
  };

  const handleAddPassenger = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPax.firstName || !newPax.passportNumber) return;
    addSavedPassenger({
      ...newPax,
      id: `PAX-${Date.now()}`,
    });
    setNewPax({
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
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim()) return;
    const t: SupportTicket = {
      id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
      pnr: ticketPnr,
      subject: ticketSubject,
      category: ticketCategory,
      status: 'In Progress',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setTickets((prev) => [t, ...prev]);
    setTicketSubject('');
    showToast('Concierge Support Ticket Raised', `Ticket ${t.id} assigned to 24/7 GDS Desk.`);
  };

  const renderBookingCards = (list: BookingRecord[]) => {
    if (list.length === 0) {
      return (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
          <p className="font-serif text-2xl font-bold text-slate-900">
            No Bookings Found in This Category
          </p>
          <p className="text-xs text-slate-500">
            Book a flight, luxury resort, or holiday package to see live PNR records here.
          </p>
          <button
            type="button"
            onClick={() => navigate('/flights')}
            className="px-5 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-bold"
          >
            Search Flights Now
          </button>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {list.map((bk) => {
          const TypeIcon =
            bk.type === 'flight' ? Plane : bk.type === 'hotel' ? Hotel : Palmtree;

          return (
            <div
              key={bk.id}
              className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm hover:shadow-md transition flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                  <TypeIcon className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={bk.status} size="sm" />
                    <span className="px-2.5 py-0.5 rounded-md bg-slate-900 text-amber-300 font-mono text-xs font-bold">
                      PNR: {bk.pnr}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">#{bk.id}</span>
                  </div>
                  <h4 className="font-serif text-xl font-bold text-slate-900">
                    {bk.title}
                  </h4>
                  <p className="text-xs text-slate-600">{bk.subtitle}</p>
                  <div className="flex flex-wrap gap-4 pt-1 text-xs text-slate-500">
                    <span>
                      Travel Date: <strong className="text-slate-800">{bk.travelDate}</strong>
                    </span>
                    {bk.returnDate && (
                      <span>
                        Return: <strong className="text-slate-800">{bk.returnDate}</strong>
                      </span>
                    )}
                    <span>
                      Lead Guest: <strong className="text-slate-800">{bk.primaryPassenger}</strong> (
                      {bk.passengersCount} Pax)
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex sm:flex-row lg:flex-col items-center lg:items-end justify-between gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                <div className="lg:text-right">
                  <div className="text-xs text-slate-400">Total Paid</div>
                  <div className="text-2xl font-serif font-extrabold text-slate-900">
                    {formatPrice(bk.totalAmount)}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedBookingModal(bk)}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 transition"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Voucher</span>
                  </button>
                  {bk.status !== 'Cancelled' && bk.status !== 'Completed' && (
                    <button
                      type="button"
                      onClick={() => cancelBooking(bk.id)}
                      className="px-3 py-2 rounded-xl border border-rose-200 hover:bg-rose-50 text-rose-600 text-xs font-bold inline-flex items-center gap-1 transition"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Cancel</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-28 pb-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-brand-600">
              Traveler Portal & GDS Vault
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900">
              Customer Account Dashboard
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/flights')}
              className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-sm"
            >
              + Book New Flight
            </button>
            <button
              type="button"
              onClick={() => navigate('/hotels')}
              className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold"
            >
              + Book Hotel
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 3 Columns: Sidebar */}
          <div className="lg:col-span-3">
            <DashboardSidebar
              activeSection={activeSection}
              onSelectSection={setActiveSection}
            />
          </div>

          {/* Right 9 Columns: Active Dashboard Panel */}
          <div className="lg:col-span-9 space-y-6">
            {/* ==================== 1. OVERVIEW ==================== */}
            {activeSection === 'overview' && (
              <div className="space-y-6">
                {/* KPI Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm">
                    <div className="text-xs font-bold uppercase text-slate-400">
                      Active Bookings
                    </div>
                    <div className="text-3xl font-serif font-extrabold text-slate-900 mt-1">
                      {bookings.filter((b) => b.status !== 'Cancelled').length}
                    </div>
                    <div className="text-[11px] text-emerald-600 font-semibold mt-1">
                      Live PNR Synced
                    </div>
                  </div>
                  <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm">
                    <div className="text-xs font-bold uppercase text-slate-400">
                      Flight Sectors
                    </div>
                    <div className="text-3xl font-serif font-extrabold text-brand-600 mt-1">
                      {bookings.filter((b) => b.type === 'flight').length}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">Amadeus & Sabre</div>
                  </div>
                  <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm">
                    <div className="text-xs font-bold uppercase text-slate-400">
                      Saved Travelers
                    </div>
                    <div className="text-3xl font-serif font-extrabold text-slate-900 mt-1">
                      {savedPassengers.length}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">Passport Vault</div>
                  </div>
                  <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm">
                    <div className="text-xs font-bold uppercase text-slate-400">
                      Total Travel Spend
                    </div>
                    <div className="text-3xl font-serif font-extrabold text-emerald-700 mt-1">
                      {formatPrice(
                        bookings
                          .filter((b) => b.status !== 'Cancelled')
                          .reduce((acc, b) => acc + b.totalAmount, 0)
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">Platinum Tier</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h2 className="font-serif text-2xl font-bold text-slate-900">
                    All Recent Bookings & PNR Vouchers
                  </h2>
                  {renderBookingCards(bookings)}
                </div>
              </div>
            )}

            {/* ==================== 2-7. BOOKING FILTER SECTIONS ==================== */}
            {(activeSection === 'my-flights' ||
              activeSection === 'my-hotels' ||
              activeSection === 'my-holidays' ||
              activeSection === 'upcoming' ||
              activeSection === 'history' ||
              activeSection === 'cancelled') && (
              <div className="space-y-4">
                <div className="bg-white rounded-3xl border border-slate-200 p-5 flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-bold text-slate-900 capitalize">
                    {activeSection.replace('-', ' ')}
                  </h2>
                  <span className="text-xs font-bold text-brand-600">
                    {filterBookingsForSection(activeSection).length} Records
                  </span>
                </div>
                {renderBookingCards(filterBookingsForSection(activeSection))}
              </div>
            )}

            {/* ==================== 8. SAVED PASSENGERS ==================== */}
            {activeSection === 'saved-passengers' && (
              <div className="space-y-6">
                <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
                  <h2 className="font-serif text-2xl font-bold text-slate-900">
                    Saved Family & Co-Travelers ({savedPassengers.length})
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {savedPassengers.map((sp) => (
                      <div
                        key={sp.id}
                        className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3"
                      >
                        <div className="space-y-1 text-xs">
                          <div className="font-bold text-sm text-slate-900">
                            {sp.title} {sp.firstName} {sp.lastName}{' '}
                            <span className="px-2 py-0.5 rounded bg-brand-100 text-brand-800 text-[10px]">
                              {sp.type}
                            </span>
                          </div>
                          <div className="text-slate-600">
                            Passport: <strong className="font-mono">{sp.passportNumber}</strong>{' '}
                            (Exp: {sp.passportExpiry})
                          </div>
                          <div className="text-slate-500">
                            DOB: {sp.dateOfBirth} • {sp.nationality}
                          </div>
                          {sp.frequentFlyer && (
                            <div className="text-brand-700 font-semibold">
                              {sp.frequentFlyer}
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeSavedPassenger(sp.id)}
                          className="p-2 rounded-xl text-rose-500 hover:bg-rose-50"
                          title="Remove Traveler"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Add New Co-Traveler Form */}
                <form
                  onSubmit={handleAddPassenger}
                  className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4"
                >
                  <h3 className="font-serif text-xl font-bold text-slate-900">
                    Add New Co-Traveler to Express Vault
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                        Title
                      </label>
                      <select
                        value={newPax.title}
                        onChange={(e) =>
                          setNewPax({ ...newPax, title: e.target.value as any })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                      >
                        <option value="Mr">Mr</option>
                        <option value="Mrs">Mrs</option>
                        <option value="Ms">Ms</option>
                        <option value="Master">Master</option>
                        <option value="Miss">Miss</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                        First Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={newPax.firstName}
                        onChange={(e) =>
                          setNewPax({ ...newPax, firstName: e.target.value })
                        }
                        placeholder="e.g. Vikram"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                        Last Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={newPax.lastName}
                        onChange={(e) =>
                          setNewPax({ ...newPax, lastName: e.target.value })
                        }
                        placeholder="e.g. Menon"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                        Passport Number *
                      </label>
                      <input
                        type="text"
                        required
                        value={newPax.passportNumber}
                        onChange={(e) =>
                          setNewPax({
                            ...newPax,
                            passportNumber: e.target.value.toUpperCase(),
                          })
                        }
                        placeholder="Z8839201"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 font-mono text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                        Passport Expiry
                      </label>
                      <input
                        type="date"
                        value={newPax.passportExpiry}
                        onChange={(e) =>
                          setNewPax({ ...newPax, passportExpiry: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                        Frequent Flyer #
                      </label>
                      <input
                        type="text"
                        value={newPax.frequentFlyer}
                        onChange={(e) =>
                          setNewPax({ ...newPax, frequentFlyer: e.target.value })
                        }
                        placeholder="Emirates Skywards #..."
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Save Co-Traveler</span>
                  </button>
                </form>
              </div>
            )}

            {/* ==================== 9. PERSONAL INFORMATION ==================== */}
            {activeSection === 'personal-info' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  showToast('Profile Updated', 'Your personal traveler record has been saved.');
                }}
                className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5"
              >
                <h2 className="font-serif text-2xl font-bold text-slate-900">
                  Personal Information & Billing Address
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Full Name (As on Passport)
                    </label>
                    <input
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Registered Email
                    </label>
                    <input
                      type="email"
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Mobile / WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Home Hub Airport
                    </label>
                    <input
                      type="text"
                      defaultValue="COK — Cochin International Airport"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Residential / Passport Delivery Address
                    </label>
                    <input
                      type="text"
                      value={profileAddress}
                      onChange={(e) => setProfileAddress(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold"
                  >
                    Save Profile Changes
                  </button>
                  {user && (
                    <button
                      type="button"
                      onClick={logoutUser}
                      className="px-5 py-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold inline-flex items-center gap-2 transition"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out of Account</span>
                    </button>
                  )}
                </div>
              </form>
            )}

            {/* ==================== 10. CHANGE PASSWORD ==================== */}
            {activeSection === 'change-password' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (newPwd !== confirmPwd) {
                    showToast('Password Mismatch', 'New passwords do not match.', 'error');
                    return;
                  }
                  setCurrentPwd('');
                  setNewPwd('');
                  setConfirmPwd('');
                  showToast('Password Updated', 'Your Skywards account security credentials were updated.');
                }}
                className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 max-w-xl"
              >
                <h2 className="font-serif text-2xl font-bold text-slate-900">
                  Change Account Password
                </h2>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Current Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={currentPwd}
                    onChange={(e) => setCurrentPwd(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    New Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={newPwd}
                    onChange={(e) => setNewPwd(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Confirm New Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPwd}
                    onChange={(e) => setConfirmPwd(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
                >
                  Update Password
                </button>
              </form>
            )}

            {/* ==================== 11. SUPPORT REQUESTS ==================== */}
            {activeSection === 'support' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleCreateTicket}
                  className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4"
                >
                  <div className="flex items-center gap-2 text-xs font-bold uppercase text-brand-600">
                    <LifeBuoy className="w-4 h-4" />
                    <span>24/7 Priority PNR Support Desk</span>
                  </div>
                  <h2 className="font-serif text-2xl font-bold text-slate-900">
                    Raise a Support or Date-Change Request
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                        Select Related Booking PNR
                      </label>
                      <select
                        value={ticketPnr}
                        onChange={(e) => setTicketPnr(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-mono font-bold"
                      >
                        {bookings.map((b) => (
                          <option key={b.id} value={b.pnr}>
                            {b.pnr} — {b.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                        Request Category
                      </label>
                      <select
                        value={ticketCategory}
                        onChange={(e) => setTicketCategory(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                      >
                        <option>Date Change / Re-issuance</option>
                        <option>Wheelchair / Special Meal SSR</option>
                        <option>Extra Baggage Pre-Purchase</option>
                        <option>GST Tax Invoice Copy</option>
                        <option>Refund & Cancellation Status</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                        Describe Your Request *
                      </label>
                      <input
                        type="text"
                        required
                        value={ticketSubject}
                        onChange={(e) => setTicketSubject(e.target.value)}
                        placeholder="e.g. Please add 15Kg extra baggage to PNR FT9K4M..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Support Ticket</span>
                  </button>
                </form>

                {/* Active Tickets List */}
                <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
                  <h3 className="font-serif text-xl font-bold text-slate-900">
                    Your Support Tickets
                  </h3>
                  <div className="space-y-3">
                    {tickets.map((t) => (
                      <div
                        key={t.id}
                        className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-mono font-bold text-slate-900">
                              {t.id}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-brand-50 text-brand-700 font-mono font-bold">
                              PNR: {t.pnr}
                            </span>
                            <span className="text-slate-400">{t.createdAt}</span>
                          </div>
                          <div className="font-bold text-sm text-slate-900 mt-1">
                            {t.subject}
                          </div>
                          <div className="text-xs text-slate-500">{t.category}</div>
                        </div>
                        <StatusBadge status={t.status} size="sm" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Booking Voucher Modal */}
      {selectedBookingModal && (
        <Modal
          isOpen={!!selectedBookingModal}
          onClose={() => setSelectedBookingModal(null)}
          title={`Official Travel Voucher • PNR ${selectedBookingModal.pnr}`}
          subtitle={`Booking Ref #${selectedBookingModal.id} • GDS Locator: ${selectedBookingModal.gdsReference || 'AMADEUS-LIVE'}`}
          maxWidth="2xl"
        >
          <div className="space-y-5">
            <div className="p-5 rounded-2xl bg-slate-900 text-white flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs text-sky-400 font-bold uppercase">
                  {selectedBookingModal.type} Reservation
                </div>
                <div className="text-2xl font-serif font-bold mt-0.5">
                  {selectedBookingModal.title}
                </div>
                <div className="text-xs text-slate-300 mt-0.5">
                  {selectedBookingModal.subtitle}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] uppercase text-slate-400">PNR Locator</div>
                <div className="font-mono text-2xl font-extrabold text-amber-300">
                  {selectedBookingModal.pnr}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-400 block">Primary Traveler</span>
                <strong className="text-slate-900">
                  {selectedBookingModal.primaryPassenger}
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-400 block">Travel Date</span>
                <strong className="text-slate-900">{selectedBookingModal.travelDate}</strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-400 block">Total Settled</span>
                <strong className="text-emerald-700">
                  {formatPrice(selectedBookingModal.totalAmount)}
                </strong>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
              <div className="font-bold text-slate-800 uppercase tracking-wider mb-1">
                Technical Supplier Metadata
              </div>
              {Object.entries(selectedBookingModal.details).map(([k, v]) => (
                <div key={k} className="flex justify-between">
                  <span className="text-slate-500 capitalize">{k}:</span>
                  <span className="font-semibold text-slate-900">
                    {Array.isArray(v) ? v.join(', ') : String(v)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-200">
              <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" />
                IATA Verified Electronic Voucher
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedBookingModal(null)}
                  className="px-5 py-2 rounded-xl bg-brand-600 text-white text-xs font-bold"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

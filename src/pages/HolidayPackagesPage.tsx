import React, { useState, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Check,
  X,
  Calendar,
  Users,
  ShieldCheck,
  Sparkles,
  Send,
} from 'lucide-react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Flip } from 'gsap/Flip';
import { HolidayPackageCard } from '../components/booking/HolidayPackageCard';
import { Modal } from '../components/common/Modal';
import { TiltedGridHero } from '../components/animations/TiltedGridHero';
import { MOCK_PACKAGES } from '../data/mockData';
import { HolidayPackage, BookingRecord } from '../types/travel';
import { useTravelBooking } from '../context/TravelBookingContext';
import { bookingAndPaymentService } from '../services/api/travelApiService';

gsap.registerPlugin(useGSAP, Flip);

const HOLIDAY_CYLINDER_IMAGES = [
  {
    src: 'https://images.unsplash.com/photo-1527668752968-14dc70a27c95?auto=format&fit=crop&w=1000&q=85',
    alt: 'Lake Lucerne & Swiss Alps',
  },
  {
    src: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1000&q=85',
    alt: 'Meghalaya Waterfalls & Misty Canyons',
  },
  {
    src: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1000&q=85',
    alt: 'Kumarakom Heritage Lagoon Kerala',
  },
  {
    src: 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=1000&q=85',
    alt: 'Noonu Atoll Overwater Sanctuary',
  },
  {
    src: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1000&q=85',
    alt: 'Alpine Starlight Snow Peaks',
  },
  {
    src: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1000&q=85',
    alt: 'Ubud Rice Terraces Bali',
  },
  {
    src: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1000&q=85',
    alt: 'Paris Seine & Eiffel Promenade',
  },
  {
    src: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=85',
    alt: 'Glacier Lake & Pine Valley',
  },
  {
    src: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1000&q=85',
    alt: 'Marina Bay Sands Singapore',
  },
  {
    src: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1000&q=85',
    alt: 'Tropical Lagoon Infinity Deck',
  },
  {
    src: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1000&q=85',
    alt: 'Alleppey Backwater Shikara Cruise',
  },
];

export const HolidayPackagesPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    selectedPackage,
    setSelectedPackage,
    addBooking,
    formatPrice,
    showToast,
    triggerCloudTransition,
    user,
  } = useTravelBooking();

  const [regionFilter, setRegionFilter] = useState<'All' | 'International' | 'Domestic'>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showHeroNotice, setShowHeroNotice] = useState(true);

  const [detailModalPkg, setDetailModalPkg] = useState<HolidayPackage | null>(
    selectedPackage
  );
  const [enquirePkg, setEnquirePkg] = useState<HolidayPackage | null>(null);
  const [bookingPkg, setBookingPkg] = useState<HolidayPackage | null>(null);

  // Booking / Enquiry form state
  const [travelDate, setTravelDate] = useState('2026-12-15');
  const [guestsCount, setGuestsCount] = useState(2);
  const [leadName, setLeadName] = useState(user?.name || 'Mr. Naeem pm');
  const [leadEmail, setLeadEmail] = useState(user?.email || 'naeem.pm@eszestours.in');
  const [leadPhone, setLeadPhone] = useState('+91 98470 44210');
  const [customNotes, setCustomNotes] = useState('Include vegetarian/Indian meals and interconnecting rooms if possible.');

  const categories = ['All', 'Group Departure', 'Honeymoon', 'Luxury', 'Family', 'Adventure'];

  const pageScopeRef = useRef<HTMLDivElement>(null);
  const pkgFlipStateRef = useRef<Flip.FlipState | null>(null);

  const handleRegionFilterSwitch = (reg: 'All' | 'International' | 'Domestic') => {
    if (pageScopeRef.current) {
      pkgFlipStateRef.current = Flip.getState(
        pageScopeRef.current.querySelectorAll('.gsap-reg-pill, .gsap-pkg-card')
      );
    }
    setRegionFilter(reg);
  };

  const handleCategoryFilterSwitch = (cat: string) => {
    if (pageScopeRef.current) {
      pkgFlipStateRef.current = Flip.getState(
        pageScopeRef.current.querySelectorAll('.gsap-cat-pill, .gsap-pkg-card')
      );
    }
    setCategoryFilter(cat);
  };

  useGSAP(
    () => {
      if (!pkgFlipStateRef.current) return;
      Flip.from(pkgFlipStateRef.current, {
        targets: '.gsap-reg-pill, .gsap-cat-pill, .gsap-pkg-card',
        duration: 0.5,
        ease: 'power3.inOut',
        stagger: 0.04,
        scale: true,
        onEnter: (elements) =>
          gsap.fromTo(
            elements,
            { autoAlpha: 0, scale: 0.92 },
            { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'power3.out' }
          ),
        onLeave: (elements) =>
          gsap.to(elements, { autoAlpha: 0, scale: 0.92, duration: 0.3, ease: 'power2.in' }),
      });
      pkgFlipStateRef.current = null;
    },
    { dependencies: [regionFilter, categoryFilter], scope: pageScopeRef }
  );

  const filteredPackages = useMemo(() => {
    return MOCK_PACKAGES.filter((pkg) => {
      if (regionFilter !== 'All' && pkg.region !== regionFilter) return false;
      if (categoryFilter !== 'All' && pkg.category !== categoryFilter) return false;
      const q = searchQuery.trim().toLowerCase();
      if (
        q &&
        !pkg.title.toLowerCase().includes(q) &&
        !pkg.destination.toLowerCase().includes(q) &&
        !pkg.country.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [regionFilter, categoryFilter, searchQuery]);

  const handleConfirmPackageBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingPkg) return;
    const pnr = bookingAndPaymentService.generatePnr();
    const total = bookingPkg.price * guestsCount;

    const record: BookingRecord = {
      id: `BK-HOL-${Math.floor(1000 + Math.random() * 9000)}`,
      pnr,
      type: 'holiday',
      status: 'Confirmed',
      title: `${bookingPkg.title} (${bookingPkg.duration})`,
      subtitle: `${bookingPkg.destination} • ${bookingPkg.category}`,
      createdAt: new Date().toISOString().slice(0, 10),
      travelDate,
      passengersCount: guestsCount,
      primaryPassenger: leadName,
      contactEmail: leadEmail,
      contactPhone: leadPhone,
      totalAmount: total,
      taxesAmount: Math.round(total * 0.08),
      paymentMethod: 'Holiday Tour Deposit / Full Voucher',
      gdsReference: `FT-TOUR-${pnr}`,
      details: {
        tourManager: 'Assigned 7 Days Prior to Departure',
        customNotes,
        inclusionsCount: bookingPkg.inclusions.length,
      },
    };

    addBooking(record);
    setBookingPkg(null);
    setDetailModalPkg(null);
    setSelectedPackage(null);
    triggerCloudTransition('Generating Holiday Tour Dossier & Vouchers...', () => {
      navigate('/dashboard');
    });
  };

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enquirePkg) return;
    showToast(
      `Custom Proposal Requested for ${enquirePkg.destination}`,
      `Our Senior Holiday Architect will call ${leadPhone} within 2 hours with a tailored quote.`,
      'success'
    );
    setEnquirePkg(null);
  };

  return (
    <div ref={pageScopeRef} className="min-h-screen bg-slate-50 pb-20">
      {/* 3D Curved Cylinder TiltedGridHero Banner */}
      <TiltedGridHero
        images={HOLIDAY_CYLINDER_IMAGES}
        axis={54}
        tileHeight={32}
        gap={8}
        curve={65}
        speed={4}
        fade={12}
        className="h-[540px] sm:h-[600px] w-full bg-slate-950 text-white"
      >
        {/* Dismissible Floating Notification Box Over the Transition */}
        {showHeroNotice && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
            <div className="relative max-w-xl bg-slate-950/80 backdrop-blur-xl p-4 sm:p-5 pr-11 rounded-2xl border border-white/20 shadow-2xl transition-all">
              <button
                type="button"
                onClick={() => setShowHeroNotice(false)}
                aria-label="Close notification"
                title="Dismiss notification"
                className="absolute top-3.5 right-3.5 w-7 h-7 rounded-full bg-white/10 hover:bg-white/25 border border-white/15 flex items-center justify-center text-slate-200 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-500/20 border border-sky-400/30 text-[11px] font-semibold text-sky-300">
                <Sparkles className="w-3 h-3" />
                <span>Escorted Group Departures & Bespoke Private Holidays</span>
              </span>
              <h1 className="font-serif text-xl sm:text-2xl font-bold text-white mt-1.5 leading-snug">
                Curated Domestic & International Holiday Packages
              </h1>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Every Eszes Tours holiday includes verified 4★/5★ stays, transparent inclusions,
                in-house visa processing, and 24/7 tour manager support.
              </p>
            </div>
          </div>
        )}
      </TiltedGridHero>

      {/* Properly Assigned & Structured Filter Control Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-20">
        <div className="bg-white text-slate-900 rounded-3xl p-5 sm:p-6 shadow-2xl border border-slate-200/90 space-y-4">
          {/* Top Row: Region Segmented Tabs + Search Input */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="inline-flex p-1.5 rounded-2xl bg-slate-100 border border-slate-200/70 self-start relative">
              {(['All', 'International', 'Domestic'] as const).map((reg) => {
                const active = regionFilter === reg;
                return (
                  <button
                    key={reg}
                    type="button"
                    onClick={() => handleRegionFilterSwitch(reg)}
                    className={`relative px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                      active
                        ? 'text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {active && (
                      <span
                        data-flip-id="holiday-region-active-pill"
                        className="gsap-reg-pill absolute inset-0 rounded-xl bg-slate-900 shadow-sm -z-0"
                      />
                    )}
                    <span className="relative z-10">
                      {reg === 'All' ? 'All Destinations' : `${reg} Tours`}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-80 lg:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Switzerland, Kerala, Maldives..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:border-brand-600"
              />
            </div>
          </div>

          {/* Bottom Row: Properly Aligned Category Chips (Single Non-Collapsed Row) */}
          <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 shrink-0 mr-1">
                Theme:
              </span>
              {categories.map((cat) => {
                const active = categoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryFilterSwitch(cat)}
                    className={`relative px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {active && (
                      <span
                        data-flip-id="holiday-cat-active-pill"
                        className="gsap-cat-pill absolute inset-0 rounded-xl bg-brand-600 shadow-md shadow-brand-600/25 -z-0"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>

            <div className="text-xs font-semibold text-slate-500 shrink-0">
              Showing <span className="font-bold text-slate-900">{filteredPackages.length}</span> curated itineraries
            </div>
          </div>
        </div>
      </div>

      {/* Packages Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredPackages.map((pkg) => (
            <HolidayPackageCard
              key={pkg.id}
              pkg={pkg}
              onViewItinerary={(p) => setDetailModalPkg(p)}
              onBookNow={(p) => setBookingPkg(p)}
              onEnquireNow={(p) => setEnquirePkg(p)}
            />
          ))}
        </div>
      </div>

      {/* Full Day-by-Day Itinerary & Inclusions/Exclusions Modal */}
      {detailModalPkg && (
        <Modal
          isOpen={!!detailModalPkg}
          onClose={() => {
            setDetailModalPkg(null);
            setSelectedPackage(null);
          }}
          title={detailModalPkg.title}
          subtitle={`${detailModalPkg.duration} • ${detailModalPkg.destination} (${detailModalPkg.groupSize})`}
          maxWidth="4xl"
        >
          <div className="space-y-6">
            <img
              src={detailModalPkg.image}
              alt={detailModalPkg.title}
              className="w-full h-64 object-cover rounded-2xl"
            />

            {/* Key Highlights */}
            <div className="p-4 rounded-2xl bg-brand-50/70 border border-brand-200 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-brand-800">
                Signature Experience Highlights
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {detailModalPkg.highlights.map((hl) => (
                  <div
                    key={hl}
                    className="p-3 rounded-xl bg-white border border-brand-100 text-xs font-semibold text-slate-800"
                  >
                    ✦ {hl}
                  </div>
                ))}
              </div>
            </div>

            {/* Day-by-Day Itinerary Timeline */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Comprehensive Day-by-Day Itinerary
              </h4>
              <div className="space-y-3">
                {detailModalPkg.itinerary.map((dayItem) => (
                  <div
                    key={dayItem.day}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="px-2.5 py-1 rounded-lg bg-brand-600 text-white text-xs font-extrabold">
                          Day {dayItem.day}
                        </span>
                        <h5 className="font-bold text-slate-900 text-sm">
                          {dayItem.title}
                        </h5>
                      </div>
                      <span className="text-[11px] font-semibold text-slate-500">
                        Stay: {dayItem.accommodation}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {dayItem.description}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
                      {dayItem.meals.map((m) => (
                        <span
                          key={m}
                          className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold"
                        >
                          🍴 {m}
                        </span>
                      ))}
                      {dayItem.highlights.map((h) => (
                        <span
                          key={h}
                          className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 font-medium"
                        >
                          ★ {h}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Inclusions & Exclusions Side-by-Side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-2">
                <h5 className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                  What’s Included in Your Fare
                </h5>
                <ul className="space-y-1.5 text-xs text-emerald-950">
                  {detailModalPkg.inclusions.map((inc) => (
                    <li key={inc} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-rose-50/50 border border-rose-200 space-y-2">
                <h5 className="text-xs font-bold uppercase tracking-wider text-rose-900">
                  Exclusions
                </h5>
                <ul className="space-y-1.5 text-xs text-rose-950">
                  {detailModalPkg.exclusions.map((exc) => (
                    <li key={exc} className="flex items-start gap-2">
                      <X className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs text-slate-500">All-Inclusive Package Fare</div>
                <div className="text-3xl font-serif font-extrabold text-slate-900">
                  {formatPrice(detailModalPkg.price)}{' '}
                  <span className="text-xs font-sans font-normal text-slate-500">
                    / person
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const p = detailModalPkg;
                    setDetailModalPkg(null);
                    setEnquirePkg(p);
                  }}
                  className="px-5 py-3 rounded-xl border border-slate-200 hover:border-brand-600 text-xs font-bold text-slate-800"
                >
                  Customize & Enquire
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const p = detailModalPkg;
                    setDetailModalPkg(null);
                    setBookingPkg(p);
                  }}
                  className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-lg shadow-brand-600/20"
                >
                  Book This Holiday Now
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Book Holiday Modal */}
      {bookingPkg && (
        <Modal
          isOpen={!!bookingPkg}
          onClose={() => setBookingPkg(null)}
          title={`Reserve Holiday: ${bookingPkg.title}`}
          subtitle={`${bookingPkg.duration} • Instant PNR & Tour Voucher Confirmation`}
          maxWidth="xl"
        >
          <form onSubmit={handleConfirmPackageBooking} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Preferred Departure Date *
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="date"
                    required
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Number of Travelers *
                </label>
                <div className="relative">
                  <Users className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <select
                    value={guestsCount}
                    onChange={(e) => setGuestsCount(Number(e.target.value))}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
                  >
                    {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Traveler' : 'Travelers'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Lead Traveler Name *
                </label>
                <input
                  type="text"
                  required
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  WhatsApp / Phone *
                </label>
                <input
                  type="tel"
                  required
                  value={leadPhone}
                  onChange={(e) => setLeadPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Dietary / Rooming Preferences
                </label>
                <input
                  type="text"
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900 text-white flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-400">
                  Total Package Fare ({guestsCount} Guests)
                </div>
                <div className="text-2xl font-serif font-extrabold text-amber-300">
                  {formatPrice(bookingPkg.price * guestsCount)}
                </div>
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Confirm Holiday Booking</span>
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Enquire Now Modal */}
      {enquirePkg && (
        <Modal
          isOpen={!!enquirePkg}
          onClose={() => setEnquirePkg(null)}
          title={`Customize Itinerary: ${enquirePkg.title}`}
          subtitle="Request a bespoke day-by-day adjustment or private group quote from our Holiday Desk."
          maxWidth="lg"
        >
          <form onSubmit={handleEnquirySubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Your Full Name *
              </label>
              <input
                type="text"
                required
                value={leadName}
                onChange={(e) => setLeadName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Mobile / WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  value={leadPhone}
                  onChange={(e) => setLeadPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Customization Requirements
              </label>
              <textarea
                rows={3}
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Submit Custom Holiday Request</span>
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

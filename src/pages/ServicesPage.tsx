import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  FileCheck2,
  ShieldCheck,
  Car,
  Compass,
  Ship,
  Sparkles,
  Check,
  Clock,
  HelpCircle,
  Send,
  FileText,
} from 'lucide-react';
import { TRAVEL_SERVICES } from '../data/mockData';
import { TravelServiceItem, BookingRecord } from '../types/travel';
import { HorizonCloudDivider } from '../components/animations/CloudTransitionOverlay';
import { useTravelBooking } from '../context/TravelBookingContext';
import { bookingAndPaymentService } from '../services/api/travelApiService';

const SERVICE_ICONS: Record<TravelServiceItem['slug'], React.ElementType> = {
  visa: FileCheck2,
  insurance: ShieldCheck,
  transfers: Car,
  umrah: Sparkles,
  cruise: Ship,
  'custom-tours': Compass,
};

export const ServicesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { formatPrice, showToast, addBooking, user, triggerCloudTransition } =
    useTravelBooking();

  const tabParam = searchParams.get('tab') as TravelServiceItem['slug'] | null;
  const [activeSlug, setActiveSlug] = useState<TravelServiceItem['slug']>(
    tabParam && TRAVEL_SERVICES.some((s) => s.slug === tabParam) ? tabParam : 'visa'
  );

  useEffect(() => {
    if (tabParam && TRAVEL_SERVICES.some((s) => s.slug === tabParam)) {
      setActiveSlug(tabParam);
    }
  }, [tabParam]);

  const currentService =
    TRAVEL_SERVICES.find((s) => s.slug === activeSlug) || TRAVEL_SERVICES[0];

  const [selectedTierIndex, setSelectedTierIndex] = useState(0);
  const [applicantName, setApplicantName] = useState(user?.name || 'Naeem pm');
  const [applicantEmail, setApplicantEmail] = useState(
    user?.email || 'naeem.pm@eszestours.in'
  );
  const [applicantPhone, setApplicantPhone] = useState('+91 98470 44210');
  const [destinationCountry, setDestinationCountry] = useState('United Arab Emirates / Schengen');
  const [travelDate, setTravelDate] = useState('2026-12-05');
  const [applicantsCount, setApplicantsCount] = useState(2);
  const [notes, setNotes] = useState('Need priority slot & doorstep document collection in Kochi.');

  const handleSelectService = (slug: TravelServiceItem['slug']) => {
    setActiveSlug(slug);
    setSelectedTierIndex(0);
    setSearchParams({ tab: slug });
  };

  const handleSubmitServiceRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const tier = currentService.tiers[selectedTierIndex] || currentService.tiers[0];
    const pnr = bookingAndPaymentService.generatePnr();
    const total = tier.price * applicantsCount;

    const newRecord: BookingRecord = {
      id: `BK-SVC-${Math.floor(1000 + Math.random() * 9000)}`,
      pnr,
      type: 'service',
      status: 'Confirmed',
      title: `${currentService.shortTitle} — ${tier.name}`,
      subtitle: `${destinationCountry} • ${applicantsCount} Applicant(s)`,
      createdAt: new Date().toISOString().slice(0, 10),
      travelDate,
      passengersCount: applicantsCount,
      primaryPassenger: applicantName,
      contactEmail: applicantEmail,
      contactPhone: applicantPhone,
      totalAmount: total,
      taxesAmount: Math.round(total * 0.05),
      paymentMethod: 'Service Concierge Retainer',
      gdsReference: `FT-SVC-${pnr}`,
      details: {
        serviceCategory: currentService.shortTitle,
        tier: tier.name,
        processingTime: currentService.processingTime,
        notes,
      },
    };

    addBooking(newRecord);
    showToast(
      `${currentService.shortTitle} Application Registered (#${pnr})`,
      `Dedicated officer assigned. Track status in your Customer Dashboard.`,
      'success'
    );
    triggerCloudTransition(`Filing ${currentService.shortTitle} Dossier...`, () => {
      navigate('/dashboard');
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header Banner */}
      <section className="relative bg-[var(--fc-surface-hover)] text-[var(--fc-ink)] border-b border-[var(--fc-rule)] pt-28 pb-14 overflow-hidden transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 space-y-6">
          <div className="max-w-3xl space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--fc-badge-bg)] border border-[var(--fc-rule)] text-xs font-semibold text-[var(--fc-accent)]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>IATA & Consular Accredited Travel Logistics</span>
            </span>
            <h1 className="font-serif text-4xl sm:text-6xl font-bold">
              Visa, Umrah, Cruise & Travel Concierge Services
            </h1>
            <p className="text-sm sm:text-base text-[var(--fc-ink-muted)]">
              Select a specialized division below to inspect documentation checklists, service tiers,
              and submit an online application or booking request.
            </p>
          </div>

          {/* 6 Service Category Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-2">
            {TRAVEL_SERVICES.map((svc) => {
              const Icon = SERVICE_ICONS[svc.slug];
              const active = svc.slug === activeSlug;
              return (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => handleSelectService(svc.slug)}
                  className={`p-3.5 rounded-2xl text-left border transition flex flex-col justify-between gap-2 ${
                    active
                      ? 'bg-[var(--fc-accent)] text-[var(--fc-accent-ink)] border-[var(--fc-accent)] shadow-md scale-[1.02]'
                      : 'bg-[var(--fc-surface)] text-[var(--fc-ink)] border-[var(--fc-rule-strong)] hover:bg-[var(--fc-badge-bg)]'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 ${active ? 'text-white' : 'text-[var(--fc-accent)]'}`}
                  />
                  <div>
                    <div className="text-xs font-extrabold leading-tight">
                      {svc.shortTitle}
                    </div>
                    <div
                      className={`text-[10px] mt-0.5 ${
                        active ? 'text-white/90 font-semibold' : 'text-[var(--fc-ink-muted)]'
                      }`}
                    >
                      From {formatPrice(svc.startingPrice)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="absolute bottom-0 inset-x-0 z-10 pointer-events-none">
          <HorizonCloudDivider />
        </div>
      </section>

      {/* Active Service Detail & Application Workspace */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 Columns: Service Overview, Tiers, Requirements & FAQs */}
          <div className="lg:col-span-7 space-y-6">
            {/* Hero Card */}
            <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm">
              <div className="relative h-64">
                <img
                  src={currentService.heroImage}
                  alt={currentService.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="px-3 py-1 rounded-full bg-emerald-500 text-slate-950 text-xs font-extrabold">
                      {currentService.successRate}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {currentService.processingTime}
                    </span>
                  </div>
                  <h2 className="font-serif text-3xl font-bold">{currentService.title}</h2>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <p className="text-sm font-semibold text-brand-700">
                  {currentService.tagline}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {currentService.description}
                </p>

                <div className="pt-2 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Key Service Advantages
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {currentService.features.map((feat) => (
                      <div
                        key={feat}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start gap-2 text-xs text-slate-700 font-medium"
                      >
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Pricing Tiers */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
              <h3 className="font-serif text-2xl font-bold text-slate-900">
                Select {currentService.shortTitle} Package Tier
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {currentService.tiers.map((tier, idx) => {
                  const isSelected = selectedTierIndex === idx;
                  return (
                    <div
                      key={tier.name}
                      onClick={() => setSelectedTierIndex(idx)}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition flex flex-col justify-between ${
                        isSelected
                          ? 'border-brand-600 bg-brand-50/40 shadow-md'
                          : 'border-slate-200 hover:border-brand-300'
                      }`}
                    >
                      <div className="space-y-2">
                        {tier.popular && (
                          <span className="inline-block px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-extrabold uppercase">
                            Most Popular
                          </span>
                        )}
                        <h4 className="font-bold text-slate-900 text-sm">{tier.name}</h4>
                        <div className="text-2xl font-serif font-extrabold text-brand-700">
                          {formatPrice(tier.price)}
                        </div>
                        <div className="text-[11px] text-slate-500 font-medium">
                          {tier.duration}
                        </div>
                        <ul className="pt-2 space-y-1 text-xs text-slate-600">
                          {tier.features.map((f) => (
                            <li key={f} className="flex items-start gap-1.5">
                              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-4 pt-2 border-t border-slate-200/70 text-xs font-bold text-brand-700 text-center">
                        {isSelected ? '✓ Selected for Application' : 'Select Plan'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Required Documents & FAQs */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-5">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-3">
                  <FileText className="w-4 h-4 text-brand-600" />
                  Documentation & Eligibility Checklist
                </h4>
                <ul className="space-y-2 text-xs text-slate-700">
                  {currentService.requirements.map((req) => (
                    <li
                      key={req}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center gap-2 font-medium"
                    >
                      <span className="w-2 h-2 rounded-full bg-brand-600" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-3">
                  <HelpCircle className="w-4 h-4 text-brand-600" />
                  Frequently Asked Questions
                </h4>
                <div className="space-y-3">
                  {currentService.faqs.map((faq) => (
                    <div
                      key={faq.q}
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1"
                    >
                      <div className="text-xs font-bold text-slate-900">{faq.q}</div>
                      <p className="text-xs text-slate-600 leading-relaxed">{faq.a}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right 5 Columns: Sticky Online Application & Enquiry Form */}
          <div className="lg:col-span-5 sticky top-24">
            <form
              onSubmit={handleSubmitServiceRequest}
              className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xl space-y-5"
            >
              <div className="border-b border-slate-100 pb-4">
                <span className="text-xs font-extrabold uppercase tracking-wider text-brand-600">
                  Online Service Desk & Instant Booking
                </span>
                <h3 className="font-serif text-2xl font-bold text-slate-900 mt-0.5">
                  Apply / Enquire: {currentService.shortTitle}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Selected Plan:{' '}
                  <strong className="text-slate-800">
                    {currentService.tiers[selectedTierIndex]?.name}
                  </strong>
                </p>
              </div>

              <div className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Primary Applicant Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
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
                      value={applicantEmail}
                      onChange={(e) => setApplicantEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={applicantPhone}
                      onChange={(e) => setApplicantPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Destination Country / Sector *
                  </label>
                  <input
                    type="text"
                    required
                    value={destinationCountry}
                    onChange={(e) => setDestinationCountry(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Target Travel Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={travelDate}
                      onChange={(e) => setTravelDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Travelers / Applicants
                    </label>
                    <select
                      value={applicantsCount}
                      onChange={(e) => setApplicantsCount(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                    >
                      {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? 'Person' : 'Persons'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Specific Instructions / Passport Pickup City
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs"
                  />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900 text-white flex items-center justify-between">
                <div>
                  <div className="text-[11px] text-slate-400">
                    Estimated Total ({applicantsCount} ×{' '}
                    {formatPrice(currentService.tiers[selectedTierIndex]?.price || 49)})
                  </div>
                  <div className="text-2xl font-serif font-extrabold text-amber-300">
                    {formatPrice(
                      (currentService.tiers[selectedTierIndex]?.price || 49) *
                        applicantsCount
                    )}
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-5 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit & Book Now</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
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
} from 'lucide-react';
import { BookingStepper } from '../components/booking/BookingStepper';
import { FareSummary } from '../components/booking/FareSummary';
import { PassengerForm } from '../components/booking/PassengerForm';
import { StatusBadge } from '../components/common/StatusBadge';
import { useTravelBooking } from '../context/TravelBookingContext';
import { PassengerDetail, BookingRecord } from '../types/travel';
import { bookingAndPaymentService } from '../services/api/travelApiService';

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    selectedFlight,
    selectedFareOption,
     setSelectedFareOption,
    flightQuery,
    bookingAddons,
    setBookingAddons,
    appliedPromo,
    savedPassengers,
    addBooking,
    formatPrice,
    showToast,
    triggerCloudTransition,
  } = useTravelBooking();

  const [step, setStep] = useState<number>(1);
  const [passengers, setPassengers] = useState<PassengerDetail[]>([]);
  const [errors, setErrors] = useState<Record<number, Record<string, string>>>({});

  // Contact & GST state (Step 3)
  const [contactEmail, setContactEmail] = useState('naeem.pm@eszestours.in');
  const [contactPhone, setContactPhone] = useState('+91 98470 44210');
  const [emergencyContact, setEmergencyContact] = useState('+91 98470 11200');
  const [enableGst, setEnableGst] = useState(false);
  const [gstNumber, setGstNumber] = useState('32AABCF8821K1Z5');
  const [companyName, setCompanyName] = useState('Eszes Global Ventures Pvt Ltd');

  // Payment state (Step 6)
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'netbanking'>('card');
  const [cardHolder, setCardHolder] = useState('NAEEM PM');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 4829');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvv, setCardCvv] = useState('•••');
  const [upiId, setUpiId] = useState('naeempm@okaxis');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Confirmed Booking state (Step 7)
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);

  // Initialize passenger forms based on flightQuery passenger counts
  useEffect(() => {
    const list: PassengerDetail[] = [];
    const { adults, children, infants } = flightQuery.passengers;

    for (let i = 0; i < adults; i++) {
      const saved = savedPassengers[i];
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
    setPassengers(list);
  }, [flightQuery.passengers]);

  const totalPax = Math.max(1, passengers.length);
  const baseFareTotal = (selectedFlight.baseFare + selectedFareOption.priceDelta) * totalPax;
  const taxesTotal = selectedFlight.taxesAndFees * totalPax;
  const serviceFeeTotal = selectedFlight.serviceCharge * totalPax;
  const addonsTotal =
    (bookingAddons.travelInsurance ? 24 * totalPax : 0) +
    (bookingAddons.airportTransfer ? 55 : 0) +
    (bookingAddons.loungeAccess ? 38 * totalPax : 0) +
    (bookingAddons.fastTrackSecurity ? 19 * totalPax : 0) +
    (bookingAddons.zeroCancellationProtection ? 32 * totalPax : 0);
  const discount = appliedPromo ? appliedPromo.discountUsd : 0;
  const finalTotal = Math.max(50, baseFareTotal + taxesTotal + serviceFeeTotal + addonsTotal - discount);

  const validateStep2 = () => {
    const newErrors: Record<number, Record<string, string>> = {};
    let valid = true;
    passengers.forEach((p, idx) => {
      const e: Record<string, string> = {};
      if (!p.firstName.trim()) {
        e.firstName = 'First name is required';
        valid = false;
      }
      if (!p.lastName.trim()) {
        e.lastName = 'Last name is required';
        valid = false;
      }
      if (!p.passportNumber.trim() || p.passportNumber.trim().length < 6) {
        e.passportNumber = 'Valid passport number required';
        valid = false;
      }
      if (Object.keys(e).length > 0) newErrors[idx] = e;
    });
    setErrors(newErrors);
    if (!valid) {
      showToast('Validation Error', 'Please complete all required passport details.', 'error');
    }
    return valid;
  };

  const handleNextStep = () => {
    if (step === 2 && !validateStep2()) return;
    if (step === 3 && (!contactEmail.includes('@') || contactPhone.trim().length < 7)) {
      showToast('Contact Required', 'Please provide a valid email and mobile number.', 'error');
      return;
    }
    setStep((prev) => Math.min(7, prev + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompletePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessingPayment(true);
    const paymentRes = await bookingAndPaymentService.processMockPayment({
      amount: finalTotal,
      currency: 'USD',
      method: paymentMethod,
    });
    const generatedPnr = bookingAndPaymentService.generatePnr();

    const newBooking: BookingRecord = {
      id: `BK-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      pnr: generatedPnr,
      type: 'flight',
      status: 'Confirmed',
      title: `${selectedFlight.originCity} (${selectedFlight.origin}) → ${selectedFlight.destinationCity} (${selectedFlight.destination})`,
      subtitle: `${selectedFlight.airline} ${selectedFlight.flightNumber} • ${selectedFareOption.name}`,
      createdAt: new Date().toISOString().slice(0, 10),
      travelDate: flightQuery.departureDate,
      returnDate: flightQuery.tripType === 'round-trip' ? flightQuery.returnDate : undefined,
      passengersCount: totalPax,
      primaryPassenger: `${passengers[0]?.title} ${passengers[0]?.firstName} ${passengers[0]?.lastName}`,
      contactEmail,
      contactPhone,
      totalAmount: finalTotal,
      taxesAmount: taxesTotal,
      paymentMethod:
        paymentMethod === 'card'
          ? `Card ${cardNumber.slice(-4)} (${paymentRes.transactionId})`
          : paymentMethod === 'upi'
          ? `UPI ${upiId} (${paymentRes.transactionId})`
          : `NetBanking (${paymentRes.transactionId})`,
      gdsReference: `${selectedFlight.gdsProvider.toUpperCase()}-${generatedPnr}`,
      details: {
        airline: selectedFlight.airline,
        flightNumber: selectedFlight.flightNumber,
        aircraft: selectedFlight.aircraft,
        origin: `${selectedFlight.origin} (${selectedFlight.originTerminal})`,
        destination: `${selectedFlight.destination} (${selectedFlight.destinationTerminal})`,
        departureTime: selectedFlight.departureTime,
        arrivalTime: selectedFlight.arrivalTime,
        baggage: `${selectedFareOption.checkInBag} Check-in + ${selectedFareOption.cabinBag} Cabin`,
        seats: passengers.map((p) => p.seatNumber),
        eTicketNumbers: passengers.map((_, i) => `176-${Math.floor(4000000000 + Math.random() * 900000000 + i)}`),
      },
    };

    await bookingAndPaymentService.dispatchItineraryNotification(newBooking);
    addBooking(newBooking);
    setConfirmedBooking(newBooking);
    setIsProcessingPayment(false);
    setStep(7);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-28 pb-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-brand-600">
              IATA GDS Express Checkout
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900">
              {step === 7 ? 'Booking Confirmed & E-Ticket Issued' : 'Complete Your Flight Reservation'}
            </h1>
          </div>
          {step < 7 && (
            <button
              type="button"
              onClick={() => navigate('/flights')}
              className="text-xs font-bold text-slate-600 hover:text-brand-600 inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Change Selected Flight</span>
            </button>
          )}
        </div>

        {/* 7-Step Progress Stepper */}
        <BookingStepper currentStep={step} onStepClick={(s) => setStep(s)} />

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 8 Columns: Active Checkout Step */}
          <div className="lg:col-span-8 space-y-6">
            {/* ==================== STEP 1: SELECT FLIGHT & FARE VERIFICATION ==================== */}
            {step === 1 && (
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                      Step 1 of 7 • Verify Flight & Fare Family
                    </span>
                    <h2 className="font-serif text-2xl font-bold text-slate-900 mt-0.5">
                      {selectedFlight.originCity} ({selectedFlight.origin}) to {selectedFlight.destinationCity} ({selectedFlight.destination})
                    </h2>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                    Live GDS Inventory Locked
                  </span>
                </div>

                {/* Flight Card Summary */}
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div
                      className="w-12 h-12 rounded-2xl text-white font-extrabold flex items-center justify-center"
                      style={{ backgroundColor: selectedFlight.airlineColor }}
                    >
                      {selectedFlight.airlineCode}
                    </div>
                    <div>
                      <div className="font-bold text-slate-900">
                        {selectedFlight.airline} • {selectedFlight.flightNumber}
                      </div>
                      <div className="text-xs text-slate-500">
                        {selectedFlight.aircraft} • Departure {flightQuery.departureDate}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div>
                      <div className="text-xl font-extrabold text-slate-900">
                        {selectedFlight.departureTime}
                      </div>
                      <div className="text-xs text-slate-500">{selectedFlight.origin}</div>
                    </div>
                    <Plane className="w-4 h-4 text-brand-600 rotate-45" />
                    <div className="text-right">
                      <div className="text-xl font-extrabold text-slate-900">
                        {selectedFlight.arrivalTime}
                      </div>
                      <div className="text-xs text-slate-500">{selectedFlight.destination}</div>
                    </div>
                  </div>
                </div>

                {/* Fare Upgrade Options */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Choose Your Fare Family
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {selectedFlight.fareOptions.map((fare) => {
                      const active = selectedFareOption.id === fare.id;
                      return (
                        <div
                          key={fare.id}
                          onClick={() => setSelectedFareOption(fare)}
                          className={`p-4 rounded-2xl border-2 cursor-pointer transition ${
                            active
                              ? 'border-brand-600 bg-brand-50/40 shadow-sm'
                              : 'border-slate-200 hover:border-brand-300'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-sm text-slate-900">{fare.name}</span>
                            <span className="font-serif font-extrabold text-brand-700">
                              {formatPrice(selectedFlight.totalPrice + fare.priceDelta)}
                            </span>
                          </div>
                          <ul className="mt-3 space-y-1 text-xs text-slate-600">
                            <li>• Baggage: {fare.checkInBag}</li>
                            <li>• Cancellation: {fare.cancellationFee}</li>
                            <li>• Changes: {fare.dateChangeFee}</li>
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="px-7 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-brand-600/20"
                  >
                    <span>Continue to Passenger Details</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ==================== STEP 2: PASSENGER INFORMATION ==================== */}
            {step === 2 && (
              <div className="space-y-5">
                <div className="bg-white rounded-3xl border border-slate-200/90 p-5 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                      Step 2 of 7 • Traveler Manifest
                    </span>
                    <h2 className="font-serif text-2xl font-bold text-slate-900">
                      Passenger Information ({passengers.length} {passengers.length === 1 ? 'Traveler' : 'Travelers'})
                    </h2>
                  </div>
                  <span className="text-xs text-slate-500 hidden sm:inline">
                    Click any Saved Traveler chip to auto-fill passport details
                  </span>
                </div>

                {passengers.map((pax, idx) => (
                  <PassengerForm
                    key={pax.id}
                    index={idx}
                    passenger={pax}
                    savedPassengers={savedPassengers}
                    errors={errors[idx]}
                    onChange={(updated) =>
                      setPassengers((prev) =>
                        prev.map((item, i) => (i === idx ? updated : item))
                      )
                    }
                  />
                ))}

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-5 py-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="px-7 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-brand-600/20"
                  >
                    <span>Continue to Contact Details</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ==================== STEP 3: CONTACT & CORPORATE GST INFORMATION ==================== */}
            {step === 3 && (
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                    Step 3 of 7 • E-Ticket Delivery & Tax Invoice
                  </span>
                  <h2 className="font-serif text-2xl font-bold text-slate-900 mt-0.5">
                    Contact Information
                  </h2>
                  <p className="text-xs text-slate-500">
                    Your live GDS PNR, e-Ticket PDF, and gate alerts will be sent to these coordinates.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      Primary Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="email"
                        required
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      Mobile / WhatsApp Number *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="tel"
                        required
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      Emergency Contact Number
                    </label>
                    <input
                      type="tel"
                      value={emergencyContact}
                      onChange={(e) => setEmergencyContact(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                    />
                  </div>
                </div>

                {/* Corporate GST Option */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="flex items-center gap-2 text-sm font-bold text-slate-800">
                      <Building2 className="w-4 h-4 text-brand-600" />
                      Add Corporate GST / VAT Details for Tax Invoice Credit
                    </span>
                    <input
                      type="checkbox"
                      checked={enableGst}
                      onChange={(e) => setEnableGst(e.target.checked)}
                      className="w-4 h-4 rounded accent-brand-600"
                    />
                  </label>

                  {enableGst && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">
                          GST Registration Number
                        </label>
                        <input
                          type="text"
                          value={gstNumber}
                          onChange={(e) => setGstNumber(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">
                          Registered Company Name
                        </label>
                        <input
                          type="text"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-5 py-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="px-7 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-brand-600/20"
                  >
                    <span>Continue to Add-ons & Seats</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ==================== STEP 4: ADD-ONS, PROTECTION & SEAT SELECTION ==================== */}
            {step === 4 && (
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                    Step 4 of 7 • Customize Your Journey
                  </span>
                  <h2 className="font-serif text-2xl font-bold text-slate-900 mt-0.5">
                    Add-ons, Seat Selection & Protection
                  </h2>
                </div>

                {/* Addon Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    {
                      key: 'travelInsurance' as const,
                      title: 'Comprehensive Global Travel Insurance',
                      desc: '$100,000 emergency medical, baggage delay & missed connection cover.',
                      price: 24 * totalPax,
                      icon: ShieldCheck,
                    },
                    {
                      key: 'zeroCancellationProtection' as const,
                      title: 'Eszes Zero-Cancellation Shield',
                      desc: '100% instant airfare refund if you cancel up to 12 hours before departure.',
                      price: 32 * totalPax,
                      icon: Sparkles,
                    },
                    {
                      key: 'airportTransfer' as const,
                      title: 'Chauffeur Airport Arrival Transfer',
                      desc: 'Executive Mercedes / SUV pickup with flight tracking & name-board meet.',
                      price: 55,
                      icon: Car,
                    },
                    {
                      key: 'loungeAccess' as const,
                      title: 'International Departure VIP Lounge',
                      desc: '3-hour buffet dining, shower suites & high-speed Wi-Fi before boarding.',
                      price: 38 * totalPax,
                      icon: Coffee,
                    },
                    {
                      key: 'fastTrackSecurity' as const,
                      title: 'Fast-Track Immigration & Security Lane',
                      desc: 'Dedicated priority diplomatic/business lane at departure and arrival.',
                      price: 19 * totalPax,
                      icon: Zap,
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = bookingAddons[item.key];
                    return (
                      <div
                        key={item.key}
                        onClick={() =>
                          setBookingAddons((prev) => ({
                            ...prev,
                            [item.key]: !prev[item.key],
                          }))
                        }
                        className={`p-4 rounded-2xl border-2 cursor-pointer transition flex items-start justify-between gap-3 ${
                          active
                            ? 'border-brand-600 bg-brand-50/40'
                            : 'border-slate-200 hover:border-brand-300'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center shrink-0">
                            <Icon className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="font-bold text-sm text-slate-900">
                              {item.title}
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                            <div className="text-xs font-extrabold text-brand-700 mt-1.5">
                              +{formatPrice(item.price)}
                            </div>
                          </div>
                        </div>
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center border shrink-0 ${
                            active
                              ? 'bg-brand-600 border-brand-600 text-white'
                              : 'border-slate-300'
                          }`}
                        >
                          {active && <Check className="w-3.5 h-3.5" />}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Quick Interactive Seat Assignment */}
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                      <Luggage className="w-4 h-4 text-brand-600" />
                      Assigned Aircraft Cabin Seats ({selectedFlight.aircraft})
                    </div>
                    <span className="text-xs text-emerald-700 font-semibold">
                      Complimentary Seat Lock
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {passengers.map((p, idx) => (
                      <div
                        key={p.id}
                        className="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between"
                      >
                        <div className="text-xs font-bold text-slate-800 truncate">
                          {p.firstName} {p.lastName}
                        </div>
                        <select
                          value={p.seatNumber}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPassengers((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, seatNumber: val } : item
                              )
                            );
                          }}
                          className="text-xs font-mono font-bold bg-brand-50 text-brand-800 px-2 py-1 rounded border border-brand-200"
                        >
                          {['12A', '12B', '14A', '14B', '14C', '15A', '15F', '18A'].map(
                            (seat) => (
                              <option key={seat} value={seat}>
                                Seat {seat}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="px-5 py-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="px-7 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-brand-600/20"
                  >
                    <span>Review Complete Booking</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ==================== STEP 5: REVIEW BOOKING ==================== */}
            {step === 5 && (
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                    Step 5 of 7 • Final Verification Before Ticketing
                  </span>
                  <h2 className="font-serif text-2xl font-bold text-slate-900 mt-0.5">
                    Review Itinerary & Passenger Manifest
                  </h2>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div className="font-bold text-slate-900 text-sm">
                    {selectedFlight.airline} ({selectedFlight.flightNumber}) — {selectedFareOption.name}
                  </div>
                  <div className="text-slate-600">
                    Route: <strong>{selectedFlight.originCity} ({selectedFlight.origin})</strong> at{' '}
                    {selectedFlight.departureTime} →{' '}
                    <strong>{selectedFlight.destinationCity} ({selectedFlight.destination})</strong> at{' '}
                    {selectedFlight.arrivalTime} • Date: {flightQuery.departureDate}
                  </div>
                  <div className="text-slate-600">
                    Baggage: {selectedFareOption.checkInBag} Check-in | Cancellation:{' '}
                    {selectedFareOption.cancellationFee}
                  </div>
                </div>

                {/* Passenger Table */}
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Verified Travelers
                  </h3>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                    {passengers.map((p, i) => (
                      <div
                        key={p.id}
                        className="p-3.5 bg-white flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <span className="font-bold text-slate-900">
                            {i + 1}. {p.title} {p.firstName} {p.lastName}
                          </span>{' '}
                          <span className="text-slate-500">({p.type})</span>
                        </div>
                        <div className="font-mono text-slate-600">
                          Passport: <strong>{p.passportNumber}</strong> • Seat:{' '}
                          <strong>{p.seatNumber}</strong> • {p.mealPreference}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>
                    I confirm that all passport names match government travel documents and accept
                    the IATA fare rules.
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="px-5 py-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="px-7 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-brand-600/20"
                  >
                    <span>Proceed to Secure Payment</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ==================== STEP 6: MOCK PAYMENT INTERFACE ==================== */}
            {step === 6 && (
              <form
                onSubmit={handleCompletePayment}
                className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                      Step 6 of 7 • Sandbox Payment Gateway
                    </span>
                    <h2 className="font-serif text-2xl font-bold text-slate-900 mt-0.5">
                      Authorize Payment ({formatPrice(finalTotal)})
                    </h2>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold">
                    Mock Payment Mode — Do Not Enter Real Cards
                  </span>
                </div>

                {/* Payment Method Tabs */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'card', label: 'Credit / Debit Card', icon: CreditCard },
                    { id: 'upi', label: 'Instant UPI / QR', icon: Smartphone },
                    { id: 'netbanking', label: 'Corporate NetBanking', icon: Landmark },
                  ].map((m) => {
                    const Icon = m.icon;
                    const active = paymentMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id as any)}
                        className={`p-3.5 rounded-2xl border-2 text-xs font-bold flex flex-col items-center gap-1.5 transition ${
                          active
                            ? 'border-brand-600 bg-brand-50 text-brand-900'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <Icon className="w-5 h-5 text-brand-600" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>

                {paymentMethod === 'card' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                        Name on Card (Mock)
                      </label>
                      <input
                        type="text"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                        Simulated Card Number
                      </label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                        Expiry
                      </label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                        Mock CVV
                      </label>
                      <input
                        type="password"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono text-sm font-bold"
                      />
                    </div>
                  </div>
                )}

                {paymentMethod === 'upi' && (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                      Enter Virtual Payment Address (VPA)
                    </label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold"
                    />
                  </div>
                )}

                {paymentMethod === 'netbanking' && (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs text-slate-700">
                    <div className="font-bold text-slate-900">
                      Selected Bank: HDFC Corporate / Federal Bank NRI Desk
                    </div>
                    <p>Instant GDS PNR release upon simulated bank authorization.</p>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(5)}
                    className="px-5 py-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="submit"
                    disabled={isProcessingPayment}
                    className="px-8 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center gap-2 shadow-xl shadow-emerald-600/25 disabled:opacity-60"
                  >
                    <ShieldCheck className="w-5 h-5" />
                    <span>
                      {isProcessingPayment
                        ? 'Issuing GDS PNR & E-Tickets...'
                        : `Authorize ${formatPrice(finalTotal)} & Issue Ticket`}
                    </span>
                  </button>
                </div>
              </form>
            )}

            {/* ==================== STEP 7: BOOKING CONFIRMATION ==================== */}
            {step === 7 && confirmedBooking && (
              <div className="bg-white rounded-3xl border-2 border-emerald-500/40 p-6 sm:p-8 shadow-xl space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/30">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status="Confirmed" />
                        <span className="text-xs font-mono font-bold text-slate-500">
                          Ref #{confirmedBooking.id}
                        </span>
                      </div>
                      <h2 className="font-serif text-3xl font-bold text-slate-900 mt-1">
                        E-Ticket Issued! Airline PNR: {confirmedBooking.pnr}
                      </h2>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print E-Ticket Receipt</span>
                  </button>
                </div>

                {/* Boarding Pass Style Ticket */}
                <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 text-white p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-8 space-y-3">
                    <div className="text-xs uppercase tracking-widest text-sky-400 font-bold">
                      {confirmedBooking.subtitle}
                    </div>
                    <div className="text-2xl sm:text-3xl font-serif font-bold">
                      {confirmedBooking.title}
                    </div>
                    <div className="flex flex-wrap gap-4 text-xs text-slate-300">
                      <span>Departure Date: <strong>{confirmedBooking.travelDate}</strong></span>
                      <span>Time: <strong>{selectedFlight.departureTime} – {selectedFlight.arrivalTime}</strong></span>
                      <span>Baggage: <strong>{confirmedBooking.details.baggage}</strong></span>
                    </div>
                  </div>
                  <div className="md:col-span-4 md:border-l border-white/15 md:pl-6 text-left md:text-right space-y-1">
                    <div className="text-[11px] uppercase tracking-wider text-slate-400">
                      GDS Record Locator
                    </div>
                    <div className="font-mono text-3xl font-extrabold text-amber-300 tracking-wider">
                      {confirmedBooking.pnr}
                    </div>
                    <div className="text-xs text-emerald-400 font-semibold">
                      Paid: {formatPrice(confirmedBooking.totalAmount)}
                    </div>
                  </div>
                </div>

                {/* Issued E-Ticket Numbers */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Passenger Manifest & E-Ticket Numbers
                  </h4>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl">
                    {passengers.map((p, idx) => (
                      <div
                        key={p.id}
                        className="p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div className="font-bold text-slate-900">
                          {p.title} {p.firstName} {p.lastName} ({p.type}) — Seat {p.seatNumber}
                        </div>
                        <div className="font-mono font-semibold text-brand-700">
                          e-Ticket #{confirmedBooking.details.eTicketNumbers[idx]}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() =>
                      triggerCloudTransition('Opening Customer Dashboard...', () =>
                        navigate('/dashboard')
                      )
                    }
                    className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-brand-600/25"
                  >
                    <span>View in Customer Dashboard (My Flights)</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/hotels')}
                    className="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
                  >
                    Book Hotel in {selectedFlight.destinationCity} →
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right 4 Columns: Live Fare Summary */}
          <div className="lg:col-span-4 sticky top-24">
            <FareSummary />
          </div>
        </div>
      </div>
    </div>
  );
};

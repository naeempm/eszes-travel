import React, { useState } from 'react';
import { ShieldCheck, Tag, Plane, Luggage, Sparkles } from 'lucide-react';
import { useTravelBooking } from '../../context/TravelBookingContext';
import { PROMOTIONAL_OFFERS } from '../../data/mockData';

export const FareSummary: React.FC = () => {
  const {
    selectedFlight,
    selectedFareOption,
    flightQuery,
    bookingAddons,
    appliedPromo,
    setAppliedPromo,
    formatPrice,
    showToast,
  } = useTravelBooking();

  const [promoInput, setPromoInput] = useState(appliedPromo?.code || '');

  const totalPax = Math.max(
    1,
    flightQuery.passengers.adults +
      flightQuery.passengers.children +
      flightQuery.passengers.infants
  );

  const baseFareTotal =
    (selectedFlight.baseFare + selectedFareOption.priceDelta) * totalPax;
  const taxesTotal = selectedFlight.taxesAndFees * totalPax;
  const serviceFeeTotal = selectedFlight.serviceCharge * totalPax;

  const addonsTotal =
    (bookingAddons.travelInsurance ? 24 * totalPax : 0) +
    (bookingAddons.airportTransfer ? 55 : 0) +
    (bookingAddons.loungeAccess ? 38 * totalPax : 0) +
    (bookingAddons.fastTrackSecurity ? 19 * totalPax : 0) +
    (bookingAddons.zeroCancellationProtection ? 32 * totalPax : 0);

  const discount = appliedPromo ? appliedPromo.discountUsd : 0;
  const finalTotal = Math.max(
    50,
    baseFareTotal + taxesTotal + serviceFeeTotal + addonsTotal - discount
  );

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    const matched = PROMOTIONAL_OFFERS.find((p) => p.code === code);
    if (matched) {
      setAppliedPromo({ code: matched.code, discountUsd: matched.discountValue });
      showToast(
        `Promo Code ${matched.code} Applied!`,
        `You saved ${formatPrice(matched.discountValue)} on your booking.`
      );
    } else if (code === 'ESZES50') {
      setAppliedPromo({ code: 'ESZES50', discountUsd: 50 });
      showToast('Promo Code ESZES50 Applied!', `You saved ${formatPrice(50)}.`);
    } else {
      showToast(
        'Invalid Promo Code',
        'Try ESZESSKY ($65 off) or ALPINE250 ($125 off).',
        'warning'
      );
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm space-y-5">
      {/* Selected Flight Header */}
      <div className="pb-4 border-b border-slate-100 space-y-2">
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-brand-700">
          <span className="flex items-center gap-1.5">
            <Plane className="w-4 h-4" />
            Live GDS Fare Summary
          </span>
          <span className="px-2 py-0.5 rounded bg-slate-900 text-white font-mono text-[10px]">
            {selectedFlight.gdsProvider}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-bold text-slate-900 text-base">
              {selectedFlight.origin} → {selectedFlight.destination}
            </h4>
            <p className="text-xs text-slate-500">
              {selectedFlight.airline} ({selectedFlight.flightNumber}) •{' '}
              {selectedFareOption.name}
            </p>
          </div>
          <div className="text-right text-xs font-semibold text-slate-600">
            <div>{flightQuery.departureDate}</div>
            <div>
              {selectedFlight.departureTime} – {selectedFlight.arrivalTime}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-slate-600 bg-slate-50 px-3 py-2 rounded-xl">
          <Luggage className="w-4 h-4 text-brand-600 shrink-0" />
          <span>
            Baggage Included: <strong>{selectedFareOption.cabinBag}</strong> Cabin +{' '}
            <strong>{selectedFareOption.checkInBag}</strong> Check-In
          </span>
        </div>
      </div>

      {/* Line-Item Fare Breakdown */}
      <div className="space-y-2.5 text-sm">
        <div className="flex justify-between text-slate-600">
          <span>
            Base Airfare ({totalPax} {totalPax === 1 ? 'Traveler' : 'Travelers'} ×{' '}
            {selectedFareOption.name})
          </span>
          <span className="font-semibold text-slate-900">
            {formatPrice(baseFareTotal)}
          </span>
        </div>

        <div className="flex justify-between text-slate-600">
          <span>Airline Fuel Surcharge, UDF & Airport Taxes</span>
          <span className="font-semibold text-slate-900">{formatPrice(taxesTotal)}</span>
        </div>

        <div className="flex justify-between text-slate-600">
          <span>IATA GDS Issuance & Service Fee</span>
          <span className="font-semibold text-slate-900">
            {formatPrice(serviceFeeTotal)}
          </span>
        </div>

        {addonsTotal > 0 && (
          <div className="flex justify-between text-brand-700 bg-brand-50/70 px-3 py-1.5 rounded-xl text-xs font-semibold">
            <span>Selected Travel Add-ons & Protection</span>
            <span>+{formatPrice(addonsTotal)}</span>
          </div>
        )}

        {appliedPromo && (
          <div className="flex justify-between text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl text-xs font-bold">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Promo ({appliedPromo.code})
            </span>
            <span>-{formatPrice(appliedPromo.discountUsd)}</span>
          </div>
        )}
      </div>

      {/* Promo Code Input */}
      <form onSubmit={handleApplyPromo} className="pt-3 border-t border-slate-100">
        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
          Apply Eszes Promo Code
        </label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
              placeholder="ESZESSKY"
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs font-bold uppercase focus:outline-none focus:border-brand-600"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[var(--fc-accent)] hover:bg-[var(--fc-accent-hover)] text-[var(--fc-accent-ink)] text-xs font-semibold transition-colors duration-150 cursor-pointer"
          >
            Apply
          </button>
        </div>
      </form>

      {/* Final Total */}
      <div className="pt-4 border-t-2 border-slate-100 flex items-end justify-between">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Final Payable Total
          </div>
          <div className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 mt-0.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            No Hidden Payment Gateway Markup
          </div>
        </div>
        <div className="text-3xl font-serif font-extrabold text-slate-900">
          {formatPrice(finalTotal)}
        </div>
      </div>
    </div>
  );
};

export const BookingSummary = FareSummary;

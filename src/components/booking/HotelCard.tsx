import React from 'react';
import {
  Star,
  MapPin,
  Coffee,
  ShieldCheck,
  Sparkles,
  Check,
  ArrowRight,
  BedDouble,
} from 'lucide-react';
import { HotelOffer } from '../../types/travel';
import { useTravelBooking } from '../../context/TravelBookingContext';

interface HotelCardProps {
  hotel: HotelOffer;
  nights: number;
  onViewDetails: (hotel: HotelOffer) => void;
  onBookNow: (hotel: HotelOffer) => void;
}

export const HotelCard: React.FC<HotelCardProps> = ({
  hotel,
  nights,
  onViewDetails,
  onBookNow,
}) => {
  const { formatPrice, hotelQuery } = useTravelBooking();
  const totalNights = Math.max(1, nights);
  const totalPrice =
    (hotel.pricePerNight + hotel.taxesPerNight) *
    totalNights *
    Math.max(1, hotelQuery.rooms);

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 hover:border-brand-300 shadow-sm hover:shadow-xl transition-all overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      {/* Image Gallery Preview */}
      <div className="lg:col-span-4 relative min-h-[240px] lg:min-h-full overflow-hidden group">
        <img
          src={hotel.images[0]}
          alt={hotel.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-slate-950/30" />

        <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5">
          <span className="px-3 py-1 rounded-full bg-slate-900/85 backdrop-blur-md text-white text-xs font-bold">
            {hotel.propertyType}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> {hotel.supplier}
          </span>
        </div>

        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between text-white">
          <div className="flex items-center gap-0.5 text-amber-400">
            {Array.from({ length: hotel.starRating }).map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-amber-400" />
            ))}
          </div>
          <span className="text-xs font-semibold bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-full">
            {hotel.rooms.length} Room Categories
          </span>
        </div>
      </div>

      {/* Middle Details */}
      <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-brand-700 font-semibold">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>
              {hotel.location} • {hotel.city}, {hotel.country}
            </span>
          </div>

          <h3 className="font-serif text-2xl font-bold text-slate-900 leading-snug">
            {hotel.name}
          </h3>

          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {hotel.description}
          </p>

          {/* Featured Room Type */}
          <div className="pt-1 flex items-center gap-2 text-xs font-bold text-slate-800">
            <BedDouble className="w-4 h-4 text-brand-600 shrink-0" />
            <span>Lead Category: {hotel.rooms[0]?.name}</span>
          </div>
        </div>

        {/* Amenities Pills */}
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {hotel.amenities.slice(0, 5).map((amenity) => (
              <span
                key={amenity}
                className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-medium"
              >
                {amenity}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold pt-2 border-t border-slate-100">
            {hotel.breakfastIncluded && (
              <span className="inline-flex items-center gap-1.5 text-emerald-700">
                <Coffee className="w-3.5 h-3.5" />
                Gourmet Breakfast Included
              </span>
            )}
            {hotel.freeCancellation ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700">
                <ShieldCheck className="w-3.5 h-3.5" />
                Free Cancellation before Check-In
              </span>
            ) : (
              <span className="text-amber-700">Special Non-Refundable Contract</span>
            )}
          </div>
        </div>
      </div>

      {/* Right Pricing & CTAs */}
      <div className="lg:col-span-3 p-5 sm:p-6 bg-slate-50/70 border-t lg:border-t-0 lg:border-l border-slate-100 flex flex-col justify-between">
        {/* Guest Rating */}
        <div className="flex items-center justify-between lg:justify-end gap-2.5">
          <div className="text-left lg:text-right">
            <div className="text-xs font-extrabold text-slate-900">
              {hotel.reviewLabel}
            </div>
            <div className="text-[11px] text-slate-500">
              {hotel.reviewCount.toLocaleString()} verified guests
            </div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-brand-600 text-white font-extrabold text-sm flex items-center justify-center shadow-md">
            {hotel.guestRating}
          </div>
        </div>

        {/* Price Breakdown */}
        <div className="my-4 lg:text-right">
          <div className="text-[11px] font-semibold text-emerald-700 inline-flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-md mb-1">
            <Check className="w-3 h-3" /> Contracted OTA Rate
          </div>
          <div className="text-xs text-slate-500">Price per night</div>
          <div className="text-3xl font-serif font-extrabold text-slate-900">
            {formatPrice(hotel.pricePerNight)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            +{formatPrice(hotel.taxesPerNight)} taxes/night • Total{' '}
            <strong className="text-slate-800">{formatPrice(totalPrice)}</strong> ({totalNights}{' '}
            {totalNights === 1 ? 'night' : 'nights'})
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => onBookNow(hotel)}
            className="w-full py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-brand-600/20 transition"
          >
            <span>Select Room & Book</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onViewDetails(hotel)}
            className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 text-xs font-bold transition"
          >
            View Details & Rooms
          </button>
        </div>
      </div>
    </div>
  );
};

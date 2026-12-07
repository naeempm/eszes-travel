import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Hotel,
  Star,
  MapPin,
  Coffee,
  ShieldCheck,
  Check,
  BedDouble,
  Maximize2,
  Users,
  Sparkles,
} from 'lucide-react';
import { HotelSearchWidget } from '../components/booking/HotelSearchWidget';
import { HotelCard } from '../components/booking/HotelCard';
import { HotelFilters, HotelFilterState } from '../components/booking/HotelFilters';
import { Modal } from '../components/common/Modal';
import { HorizonCloudDivider } from '../components/animations/CloudTransitionOverlay';
import { useTravelBooking } from '../context/TravelBookingContext';
import { hotelSupplierService, bookingAndPaymentService } from '../services/api/travelApiService';
import { HotelOffer, HotelRoomType, BookingRecord } from '../types/travel';

export const HotelBookingPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    hotelQuery,
    setSelectedHotel,
    setSelectedRoom,
    addBooking,
    formatPrice,
    triggerCloudTransition,
    user,
  } = useTravelBooking();

  const [hotels, setHotels] = useState<HotelOffer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeHotelModal, setActiveHotelModal] = useState<HotelOffer | null>(null);
  const [chosenRoom, setChosenRoom] = useState<HotelRoomType | null>(null);
  const [guestName, setGuestName] = useState(user?.name || 'Mr. Naeem pm');
  const [guestEmail, setGuestEmail] = useState(user?.email || 'naeem.pm@eszestours.in');
  const [specialRequest, setSpecialRequest] = useState('High floor, quiet wing, early check-in if available');

  const [filters, setFilters] = useState<HotelFilterState>({
    maxPrice: 1500,
    starRatings: [],
    minGuestRating: 0,
    propertyTypes: [],
    freeCancellationOnly: false,
    breakfastOnly: false,
  });

  const loadHotels = async () => {
    setIsLoading(true);
    const res = await hotelSupplierService.searchHotels(hotelQuery);
    setHotels(res.hotels);
    setIsLoading(false);
  };

  useEffect(() => {
    loadHotels();
  }, [hotelQuery.destination]);

  const nights = useMemo(() => {
    const start = new Date(hotelQuery.checkIn);
    const end = new Date(hotelQuery.checkOut);
    const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 4;
  }, [hotelQuery.checkIn, hotelQuery.checkOut]);

  const filteredHotels = useMemo(() => {
    return hotels.filter((h) => {
      if (h.pricePerNight > filters.maxPrice) return false;
      if (filters.minGuestRating > 0 && h.guestRating < filters.minGuestRating)
        return false;
      if (
        filters.starRatings.length > 0 &&
        !filters.starRatings.includes(h.starRating)
      )
        return false;
      if (
        filters.propertyTypes.length > 0 &&
        !filters.propertyTypes.includes(h.propertyType)
      )
        return false;
      if (filters.freeCancellationOnly && !h.freeCancellation) return false;
      if (filters.breakfastOnly && !h.breakfastIncluded) return false;
      return true;
    });
  }, [hotels, filters]);

  const resetFilters = () => {
    setFilters({
      maxPrice: 1500,
      starRatings: [],
      minGuestRating: 0,
      propertyTypes: [],
      freeCancellationOnly: false,
      breakfastOnly: false,
    });
  };

  const openHotelDetails = (hotel: HotelOffer) => {
    setSelectedHotel(hotel);
    setActiveHotelModal(hotel);
    setChosenRoom(hotel.rooms[0]);
  };

  const handleConfirmRoomBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeHotelModal || !chosenRoom) return;

    const pnr = bookingAndPaymentService.generatePnr();
    const totalRoomRate =
      (chosenRoom.pricePerNight + activeHotelModal.taxesPerNight) *
      nights *
      Math.max(1, hotelQuery.rooms);

    const newBooking: BookingRecord = {
      id: `BK-HTL-${Math.floor(1000 + Math.random() * 9000)}`,
      pnr,
      type: 'hotel',
      status: 'Confirmed',
      title: activeHotelModal.name,
      subtitle: `${chosenRoom.name} • ${nights} Nights (${hotelQuery.rooms} Room)`,
      createdAt: new Date().toISOString().slice(0, 10),
      travelDate: hotelQuery.checkIn,
      returnDate: hotelQuery.checkOut,
      passengersCount: hotelQuery.adults + hotelQuery.children,
      primaryPassenger: guestName,
      contactEmail: guestEmail,
      contactPhone: '+91 98470 44210',
      totalAmount: totalRoomRate,
      taxesAmount: activeHotelModal.taxesPerNight * nights * hotelQuery.rooms,
      paymentMethod: 'Guaranteed Hotelbeds Voucher •••• 4829',
      gdsReference: `${activeHotelModal.supplier.toUpperCase()}-${pnr}`,
      details: {
        roomType: chosenRoom.name,
        boardBasis: chosenRoom.breakfastIncluded ? 'Breakfast Included' : 'Room Only',
        checkIn: `${hotelQuery.checkIn} (${activeHotelModal.checkInTime})`,
        checkOut: `${hotelQuery.checkOut} (${activeHotelModal.checkOutTime})`,
        specialRequest,
      },
    };

    setSelectedRoom(chosenRoom);
    addBooking(newBooking);
    setActiveHotelModal(null);
    triggerCloudTransition('Issuing Luxury Resort Confirmation Voucher...', () => {
      navigate('/dashboard');
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header Banner */}
      <section className="relative bg-[var(--fc-surface-hover)] text-[var(--fc-ink)] border-b border-[var(--fc-rule)] pt-28 pb-14 overflow-hidden transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--fc-badge-bg)] border border-[var(--fc-rule)] text-xs font-semibold text-[var(--fc-accent)] mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Direct Hotelbeds, Expedia Rapid & TBO Luxury Contracts</span>
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold">
              Luxury Hotels, Overwater Villas & Alpine Chalets
            </h1>
          </div>

          <HotelSearchWidget onSearch={loadHotels} />
        </div>

        <div className="absolute bottom-0 inset-x-0 z-10 pointer-events-none">
          <HorizonCloudDivider />
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Filters */}
          <div className="lg:col-span-3">
            <HotelFilters
              filters={filters}
              setFilters={setFilters}
              onReset={resetFilters}
            />
          </div>

          {/* Right Hotel Results */}
          <div className="lg:col-span-9 space-y-5">
            <div className="bg-white rounded-3xl border border-slate-200/90 p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
              <div className="text-sm font-bold text-slate-800">
                Found <span className="text-brand-600">{filteredHotels.length}</span>{' '}
                contracted properties for{' '}
                <span className="underline decoration-brand-400">
                  {hotelQuery.destination || 'All Global Destinations'}
                </span>{' '}
                ({nights} {nights === 1 ? 'night' : 'nights'})
              </div>
              <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                Includes Eszes VIP Welcome & Late Check-Out Priority
              </div>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {[1, 2].map((n) => (
                  <div
                    key={n}
                    className="h-64 rounded-3xl bg-white border border-slate-200 p-6 animate-pulse"
                  />
                ))}
              </div>
            ) : filteredHotels.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4">
                <Hotel className="w-12 h-12 text-brand-600 mx-auto" />
                <h3 className="font-serif text-2xl font-bold text-slate-900">
                  No Properties Match Your Current Filters
                </h3>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-6 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-bold"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {filteredHotels.map((hotel) => (
                  <HotelCard
                    key={hotel.id}
                    hotel={hotel}
                    nights={nights}
                    onViewDetails={openHotelDetails}
                    onBookNow={openHotelDetails}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Hotel Details, Room Selection & Instant Reservation Modal */}
      {activeHotelModal && (
        <Modal
          isOpen={!!activeHotelModal}
          onClose={() => setActiveHotelModal(null)}
          title={activeHotelModal.name}
          subtitle={`${activeHotelModal.location} • ${activeHotelModal.city}, ${activeHotelModal.country}`}
          maxWidth="4xl"
        >
          <div className="space-y-6">
            {/* Photo Strip */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {activeHotelModal.images.map((img, i) => (
                <img
                  key={i}
                  src={img}
                  alt={`${activeHotelModal.name} ${i + 1}`}
                  className="w-full h-44 object-cover rounded-2xl"
                />
              ))}
            </div>

            {/* Highlights & Description */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="flex text-amber-400">
                    {Array.from({ length: activeHotelModal.starRating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                  <span className="text-xs font-bold text-brand-700">
                    {activeHotelModal.reviewLabel} ({activeHotelModal.guestRating}/10)
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {activeHotelModal.description}
                </p>
                <div className="space-y-1.5 pt-1">
                  {activeHotelModal.highlights.map((hl) => (
                    <div
                      key={hl}
                      className="flex items-center gap-2 text-xs font-semibold text-emerald-800"
                    >
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{hl}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <div className="font-bold text-slate-900 uppercase tracking-wider">
                  Stay Policy & Coordinates
                </div>
                <p className="text-slate-600 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-brand-600" />
                  {activeHotelModal.distanceFromCenter}
                </p>
                <p className="text-slate-600">
                  Check-In: <strong>{activeHotelModal.checkInTime}</strong> • Check-Out:{' '}
                  <strong>{activeHotelModal.checkOutTime}</strong>
                </p>
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {activeHotelModal.amenities.map((a) => (
                    <span
                      key={a}
                      className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] font-medium"
                    >
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Room Selection Grid */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                 Step 1: Select Your Room / Suite Category
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeHotelModal.rooms.map((rm) => {
                  const isSelected = chosenRoom?.id === rm.id;
                  return (
                    <div
                      key={rm.id}
                      onClick={() => setChosenRoom(rm)}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition flex flex-col justify-between ${
                        isSelected
                          ? 'border-brand-600 bg-brand-50/40 shadow-md'
                          : 'border-slate-200 hover:border-brand-300'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h5 className="font-bold text-slate-900 text-sm">
                            {rm.name}
                          </h5>
                          <span className="font-serif font-extrabold text-lg text-brand-700 shrink-0">
                            {formatPrice(rm.pricePerNight)}
                            <span className="text-[10px] font-sans font-normal text-slate-500">
                              /nt
                            </span>
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-3 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <Maximize2 className="w-3.5 h-3.5 text-brand-600" />
                            {rm.sizeSqm} m²
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <BedDouble className="w-3.5 h-3.5 text-brand-600" />
                            {rm.bedType}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-brand-600" />
                            Max {rm.maxGuests}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {rm.amenities.map((am) => (
                            <span
                              key={am}
                              className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px]"
                            >
                              {am}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3 mt-3 border-t border-slate-200/70 flex items-center justify-between text-xs">
                        <span className="text-emerald-700 font-semibold flex items-center gap-1">
                          <Coffee className="w-3.5 h-3.5" />
                          {rm.breakfastIncluded ? 'Breakfast Included' : 'Room Only'}
                        </span>
                        <span className="font-bold text-brand-700">
                          {isSelected ? '✓ Selected' : 'Click to Select'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Instant Guest Confirmation Form */}
            {chosenRoom && (
              <form
                onSubmit={handleConfirmRoomBooking}
                className="p-5 rounded-2xl bg-slate-900 text-white space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-sky-400">
                      Step 2: Instant Hotelbeds Voucher Issuance
                    </span>
                    <h4 className="font-serif text-xl font-bold">
                      Confirm {chosenRoom.name} ({nights} Nights)
                    </h4>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-400">Total incl. Taxes</div>
                    <div className="text-2xl font-serif font-extrabold text-amber-300">
                      {formatPrice(
                        (chosenRoom.pricePerNight + activeHotelModal.taxesPerNight) *
                          nights *
                          hotelQuery.rooms
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-slate-900">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-300 mb-1">
                      Primary Guest Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-300 mb-1">
                      Confirmation Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-300 mb-1">
                      Special Concierge Request
                    </label>
                    <input
                      type="text"
                      value={specialRequest}
                      onChange={(e) => setSpecialRequest(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl text-xs font-semibold"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveHotelModal(null)}
                    className="px-4 py-2.5 rounded-xl bg-white/10 text-white text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 shadow-lg"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Issue Confirmed Hotel Voucher</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};

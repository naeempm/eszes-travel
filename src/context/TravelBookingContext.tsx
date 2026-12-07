import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  FlightSearchQuery,
  FlightOffer,
  FareOption,
  HotelSearchQuery,
  HotelOffer,
  HotelRoomType,
  HolidayPackage,
  BookingRecord,
  SavedPassenger,
  BookingAddons,
} from '../types/travel';
import {
  MOCK_FLIGHTS,
  MOCK_HOTELS,
  INITIAL_BOOKINGS,
  INITIAL_SAVED_PASSENGERS,
} from '../data/mockData';

export type CurrencyCode = 'USD' | 'INR' | 'AED' | 'EUR';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

interface UserProfile {
  name: string;
  email: string;
  phone: string;
  tier: string;
  points: number;
  avatar: string;
  isAdmin?: boolean;
}

interface TravelBookingContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  formatPrice: (usdAmount: number) => string;

  // Cloud & Cinematic Transition Controls
  isCloudTransitionActive: boolean;
  cloudTransitionLabel: string;
  triggerCloudTransition: (label?: string, onMidpoint?: () => void) => void;

  // Flight Search & Checkout State
  flightQuery: FlightSearchQuery;
  setFlightQuery: React.Dispatch<React.SetStateAction<FlightSearchQuery>>;
  selectedFlight: FlightOffer;
  setSelectedFlight: (flight: FlightOffer) => void;
  selectedFareOption: FareOption;
  setSelectedFareOption: (fare: FareOption) => void;
  bookingAddons: BookingAddons;
  setBookingAddons: React.Dispatch<React.SetStateAction<BookingAddons>>;
  appliedPromo: { code: string; discountUsd: number } | null;
  setAppliedPromo: (promo: { code: string; discountUsd: number } | null) => void;

  // Hotel Search & Selection State
  hotelQuery: HotelSearchQuery;
  setHotelQuery: React.Dispatch<React.SetStateAction<HotelSearchQuery>>;
  selectedHotel: HotelOffer;
  setSelectedHotel: (hotel: HotelOffer) => void;
  selectedRoom: HotelRoomType;
  setSelectedRoom: (room: HotelRoomType) => void;

  // Holiday Package Selection
  selectedPackage: HolidayPackage | null;
  setSelectedPackage: (pkg: HolidayPackage | null) => void;

  // Bookings & Saved Passengers
  bookings: BookingRecord[];
  addBooking: (booking: BookingRecord) => void;
  cancelBooking: (id: string) => void;
  savedPassengers: SavedPassenger[];
  addSavedPassenger: (pax: SavedPassenger) => void;
  removeSavedPassenger: (id: string) => void;

  // Auth & Modals
  user: UserProfile | null;
  loginUser: (email: string, name?: string) => void;
  logoutUser: () => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;

  // Toast Notifications
  toasts: ToastMessage[];
  showToast: (title: string, description?: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
}

const CURRENCY_RATES: Record<CurrencyCode, { symbol: string; rate: number }> = {
  USD: { symbol: '$', rate: 1 },
  INR: { symbol: '₹', rate: 84.5 },
  AED: { symbol: 'AED ', rate: 3.67 },
  EUR: { symbol: '€', rate: 0.92 },
};

const TravelBookingContext = createContext<TravelBookingContextType | undefined>(undefined);

export const TravelBookingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('eszes-theme');
      if (saved === 'dark' || saved === 'light') return saved;
    }
    return 'light';
  });

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', theme === 'dark');
      localStorage.setItem('eszes-theme', theme);
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [isCloudTransitionActive, setIsCloudTransitionActive] = useState(false);
  const [cloudTransitionLabel, setCloudTransitionLabel] = useState('Ascending Through the Clouds...');

  const [flightQuery, setFlightQuery] = useState<FlightSearchQuery>({
    tripType: 'round-trip',
    origin: 'COK',
    destination: 'DXB',
    departureDate: '2026-11-24',
    returnDate: '2026-12-01',
    multiCityLegs: [
      { id: 'leg-1', origin: 'COK', destination: 'DXB', departureDate: '2026-11-24' },
      { id: 'leg-2', origin: 'DXB', destination: 'ZRH', departureDate: '2026-11-28' },
    ],
    passengers: { adults: 2, children: 0, infants: 0 },
    cabinClass: 'Economy',
    specialFare: 'Regular',
    directOnly: false,
  });

  const [selectedFlight, setSelectedFlightState] = useState<FlightOffer>(MOCK_FLIGHTS[0]);
  const [selectedFareOption, setSelectedFareOption] = useState<FareOption>(
    MOCK_FLIGHTS[0].fareOptions[0]
  );

  const [bookingAddons, setBookingAddons] = useState<BookingAddons>({
    travelInsurance: true,
    airportTransfer: false,
    loungeAccess: false,
    fastTrackSecurity: false,
    zeroCancellationProtection: false,
  });

  const [appliedPromo, setAppliedPromo] = useState<{ code: string; discountUsd: number } | null>({
    code: 'ESZESSKY',
    discountUsd: 45,
  });

  const [hotelQuery, setHotelQuery] = useState<HotelSearchQuery>({
    destination: 'Dubai',
    checkIn: '2026-11-24',
    checkOut: '2026-11-28',
    rooms: 1,
    adults: 2,
    children: 0,
  });

  const [selectedHotel, setSelectedHotelState] = useState<HotelOffer>(MOCK_HOTELS[0]);
  const [selectedRoom, setSelectedRoom] = useState<HotelRoomType>(MOCK_HOTELS[0].rooms[0]);
  const [selectedPackage, setSelectedPackage] = useState<HolidayPackage | null>(null);

  const [bookings, setBookings] = useState<BookingRecord[]>(INITIAL_BOOKINGS);
  const [savedPassengers, setSavedPassengers] = useState<SavedPassenger[]>(INITIAL_SAVED_PASSENGERS);

  const [user, setUser] = useState<UserProfile | null>({
    name: 'Naeem pm',
    email: 'naeem.pm@eszestours.in',
    phone: '+91 98470 44210',
    tier: 'Eszes Platinum Skywards',
    points: 18450,
    avatar: '',
    isAdmin: true,
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback(
    (title: string, description?: string, type: ToastMessage['type'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, description, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const formatPrice = useCallback(
    (usdAmount: number) => {
      const cfg = CURRENCY_RATES[currency];
      const converted = Math.round(usdAmount * cfg.rate);
      return `${cfg.symbol}${converted.toLocaleString()}`;
    },
    [currency]
  );

  const triggerCloudTransition = useCallback((_label?: string, onMidpoint?: () => void) => {
    if (onMidpoint) {
      onMidpoint();
    }
  }, []);

  const setSelectedFlight = useCallback((flight: FlightOffer) => {
    setSelectedFlightState(flight);
    if (flight.fareOptions && flight.fareOptions.length > 0) {
      setSelectedFareOption(flight.fareOptions[0]);
    }
  }, []);

  const setSelectedHotel = useCallback((hotel: HotelOffer) => {
    setSelectedHotelState(hotel);
    if (hotel.rooms && hotel.rooms.length > 0) {
      setSelectedRoom(hotel.rooms[0]);
    }
  }, []);

  const addBooking = useCallback(
    (booking: BookingRecord) => {
      setBookings((prev) => [booking, ...prev]);
      showToast(
        `Booking Confirmed • PNR ${booking.pnr}`,
        `${booking.title} has been issued and added to My Trips.`,
        'success'
      );
    },
    [showToast]
  );

  const cancelBooking = useCallback(
    (id: string) => {
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: 'Cancelled' } : b))
      );
      showToast(
        'Booking Cancelled',
        'Refund initiated to original payment source via GDS settlement.',
        'warning'
      );
    },
    [showToast]
  );

  const addSavedPassenger = useCallback(
    (pax: SavedPassenger) => {
      setSavedPassengers((prev) => [...prev, pax]);
      showToast('Co-Traveler Saved', `${pax.firstName} ${pax.lastName} added to your profile.`);
    },
    [showToast]
  );

  const removeSavedPassenger = useCallback(
    (id: string) => {
      setSavedPassengers((prev) => prev.filter((p) => p.id !== id));
      showToast('Traveler Removed', 'Saved passenger removed from your profile.', 'info');
    },
    [showToast]
  );

  const loginUser = useCallback(
    (email: string, name?: string) => {
      setUser({
        name: name || 'Naeem pm',
        email,
        phone: '+91 98470 44210',
        tier: 'Eszes Platinum Skywards',
        points: 18450,
        avatar: '',
        isAdmin: true,
      });
      setIsAuthModalOpen(false);
      showToast('Welcome Back to Eszes Tours', `Signed in as ${name || 'Naeem pm'}`);
    },
    [showToast]
  );

  const logoutUser = useCallback(() => {
    setUser(null);
    showToast('Signed Out', 'You have been signed out of your traveler account.', 'info');
  }, [showToast]);

  return (
    <TravelBookingContext.Provider
      value={{
        theme,
        toggleTheme,
        currency,
        setCurrency,
        formatPrice,
        isCloudTransitionActive,
        cloudTransitionLabel,
        triggerCloudTransition,
        flightQuery,
        setFlightQuery,
        selectedFlight,
        setSelectedFlight,
        selectedFareOption,
        setSelectedFareOption,
        bookingAddons,
        setBookingAddons,
        appliedPromo,
        setAppliedPromo,
        hotelQuery,
        setHotelQuery,
        selectedHotel,
        setSelectedHotel,
        selectedRoom,
        setSelectedRoom,
        selectedPackage,
        setSelectedPackage,
        bookings,
        addBooking,
        cancelBooking,
        savedPassengers,
        addSavedPassenger,
        removeSavedPassenger,
        user,
        loginUser,
        logoutUser,
        isAuthModalOpen,
        setIsAuthModalOpen,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </TravelBookingContext.Provider>
  );
};

export const useTravelBooking = () => {
  const ctx = useContext(TravelBookingContext);
  if (!ctx) throw new Error('useTravelBooking must be used within TravelBookingProvider');
  return ctx;
};

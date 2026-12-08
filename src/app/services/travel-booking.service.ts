import { Injectable, PLATFORM_ID, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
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
} from '../../types/travel';
import {
  MOCK_FLIGHTS,
  MOCK_HOTELS,
  INITIAL_BOOKINGS,
  INITIAL_SAVED_PASSENGERS,
} from '../../data/mockData';

export type CurrencyCode = 'USD' | 'INR' | 'AED' | 'EUR';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  tier: string;
  points: number;
  avatar: string;
  isAdmin?: boolean;
}

const CURRENCY_RATES: Record<CurrencyCode, { symbol: string; rate: number }> = {
  USD: { symbol: '$', rate: 1 },
  INR: { symbol: '₹', rate: 84.5 },
  AED: { symbol: 'AED ', rate: 3.67 },
  EUR: { symbol: '€', rate: 0.92 },
};

@Injectable({ providedIn: 'root' })
export class TravelBookingService {
  private readonly platformId = inject(PLATFORM_ID);

  readonly theme = signal<'light' | 'dark'>(this.readInitialTheme());
  readonly currency = signal<CurrencyCode>('USD');
  readonly isCloudTransitionActive = signal(false);
  readonly cloudTransitionLabel = signal('Ascending Through the Clouds...');

  readonly flightQuery = signal<FlightSearchQuery>({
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

  readonly selectedFlight = signal<FlightOffer>(MOCK_FLIGHTS[0]);
  readonly selectedFareOption = signal<FareOption>(MOCK_FLIGHTS[0].fareOptions[0]);

  readonly bookingAddons = signal<BookingAddons>({
    travelInsurance: true,
    airportTransfer: false,
    loungeAccess: false,
    fastTrackSecurity: false,
    zeroCancellationProtection: false,
  });

  readonly appliedPromo = signal<{ code: string; discountUsd: number } | null>({
    code: 'ESZESSKY',
    discountUsd: 45,
  });

  readonly hotelQuery = signal<HotelSearchQuery>({
    destination: 'Dubai',
    checkIn: '2026-11-24',
    checkOut: '2026-11-28',
    rooms: 1,
    adults: 2,
    children: 0,
  });

  readonly selectedHotel = signal<HotelOffer>(MOCK_HOTELS[0]);
  readonly selectedRoom = signal<HotelRoomType>(MOCK_HOTELS[0].rooms[0]);
  readonly selectedPackage = signal<HolidayPackage | null>(null);

  readonly bookings = signal<BookingRecord[]>(INITIAL_BOOKINGS);
  readonly savedPassengers = signal<SavedPassenger[]>(INITIAL_SAVED_PASSENGERS);

  readonly user = signal<UserProfile | null>({
    name: 'Naeem pm',
    email: 'naeem.pm@eszestours.in',
    phone: '+91 98470 44210',
    tier: 'Eszes Platinum Skywards',
    points: 18450,
    avatar: '',
    isAdmin: true,
  });

  readonly isAuthModalOpen = signal(false);
  readonly toasts = signal<ToastMessage[]>([]);

  constructor() {
    effect(() => {
      const currentTheme = this.theme();
      if (isPlatformBrowser(this.platformId)) {
        document.documentElement.classList.toggle('dark', currentTheme === 'dark');
        localStorage.setItem('eszes-theme', currentTheme);
      }
    });
  }

  private readInitialTheme(): 'light' | 'dark' {
    if (isPlatformBrowser(this.platformId)) {
      const saved = localStorage.getItem('eszes-theme');
      if (saved === 'dark' || saved === 'light') return saved;
    }
    return 'light';
  }

  toggleTheme(): void {
    this.theme.update((prev) => (prev === 'light' ? 'dark' : 'light'));
  }

  setCurrency(c: CurrencyCode): void {
    this.currency.set(c);
  }

  formatPrice(usdAmount: number): string {
    const cfg = CURRENCY_RATES[this.currency()];
    const converted = Math.round(usdAmount * cfg.rate);
    return `${cfg.symbol}${converted.toLocaleString()}`;
  }

  triggerCloudTransition(_label?: string, onMidpoint?: () => void): void {
    if (onMidpoint) {
      onMidpoint();
    }
  }

  updateFlightQuery(updater: (prev: FlightSearchQuery) => FlightSearchQuery): void {
    this.flightQuery.update(updater);
  }

  setFlightQuery(
    valueOrUpdater: FlightSearchQuery | ((prev: FlightSearchQuery) => FlightSearchQuery)
  ): void {
    if (typeof valueOrUpdater === 'function') {
      this.flightQuery.update(valueOrUpdater);
    } else {
      this.flightQuery.set(valueOrUpdater);
    }
  }

  setHotelQuery(
    valueOrUpdater: HotelSearchQuery | ((prev: HotelSearchQuery) => HotelSearchQuery)
  ): void {
    if (typeof valueOrUpdater === 'function') {
      this.hotelQuery.update(valueOrUpdater);
    } else {
      this.hotelQuery.set(valueOrUpdater);
    }
  }

  setBookingAddons(
    valueOrUpdater: BookingAddons | ((prev: BookingAddons) => BookingAddons)
  ): void {
    if (typeof valueOrUpdater === 'function') {
      this.bookingAddons.update(valueOrUpdater);
    } else {
      this.bookingAddons.set(valueOrUpdater);
    }
  }

  setSelectedFlight(flight: FlightOffer): void {
    this.selectedFlight.set(flight);
    if (flight.fareOptions && flight.fareOptions.length > 0) {
      this.selectedFareOption.set(flight.fareOptions[0]);
    }
  }

  setSelectedFareOption(fare: FareOption): void {
    this.selectedFareOption.set(fare);
  }

  updateBookingAddons(updater: (prev: BookingAddons) => BookingAddons): void {
    this.bookingAddons.update(updater);
  }

  setAppliedPromo(promo: { code: string; discountUsd: number } | null): void {
    this.appliedPromo.set(promo);
  }

  updateHotelQuery(updater: (prev: HotelSearchQuery) => HotelSearchQuery): void {
    this.hotelQuery.update(updater);
  }

  setSelectedHotel(hotel: HotelOffer): void {
    this.selectedHotel.set(hotel);
    if (hotel.rooms && hotel.rooms.length > 0) {
      this.selectedRoom.set(hotel.rooms[0]);
    }
  }

  setSelectedRoom(room: HotelRoomType): void {
    this.selectedRoom.set(room);
  }

  setSelectedPackage(pkg: HolidayPackage | null): void {
    this.selectedPackage.set(pkg);
  }

  showToast(
    title: string,
    description?: string,
    type: ToastMessage['type'] = 'success'
  ): void {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    this.toasts.update((prev) => [...prev, { id, title, description, type }]);
    if (isPlatformBrowser(this.platformId)) {
      window.setTimeout(() => {
        this.toasts.update((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    }
  }

  dismissToast(id: string): void {
    this.toasts.update((prev) => prev.filter((t) => t.id !== id));
  }

  addBooking(booking: BookingRecord): void {
    this.bookings.update((prev) => [booking, ...prev]);
    this.showToast(
      `Booking Confirmed • PNR ${booking.pnr}`,
      `${booking.title} has been issued and added to My Trips.`,
      'success'
    );
  }

  cancelBooking(id: string): void {
    this.bookings.update((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: 'Cancelled' } : b))
    );
    this.showToast(
      'Booking Cancelled',
      'Refund initiated to original payment source via GDS settlement.',
      'warning'
    );
  }

  addSavedPassenger(pax: SavedPassenger): void {
    this.savedPassengers.update((prev) => [...prev, pax]);
    this.showToast(
      'Co-Traveler Saved',
      `${pax.firstName} ${pax.lastName} added to your profile.`
    );
  }

  removeSavedPassenger(id: string): void {
    this.savedPassengers.update((prev) => prev.filter((p) => p.id !== id));
    this.showToast(
      'Traveler Removed',
      'Saved passenger removed from your profile.',
      'info'
    );
  }

  loginUser(email: string, name?: string): void {
    this.user.set({
      name: name || 'Naeem pm',
      email,
      phone: '+91 98470 44210',
      tier: 'Eszes Platinum Skywards',
      points: 18450,
      avatar: '',
      isAdmin: true,
    });
    this.isAuthModalOpen.set(false);
    this.showToast('Welcome Back to Eszes Tours', `Signed in as ${name || 'Naeem pm'}`);
  }

  logoutUser(): void {
    this.user.set(null);
    this.showToast(
      'Signed Out',
      'You have been signed out of your traveler account.',
      'info'
    );
  }

  setIsAuthModalOpen(open: boolean): void {
    this.isAuthModalOpen.set(open);
  }
}

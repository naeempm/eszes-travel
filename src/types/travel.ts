export type TripType = 'round-trip' | 'one-way' | 'multi-city';

export type CabinClass = 'Economy' | 'Premium Economy' | 'Business' | 'First Class';

export type SpecialFareType = 'Regular' | 'Armed Forces' | 'Senior Citizen' | 'Student' | 'Corporate';

export interface Airport {
  code: string;
  name: string;
  city: string;
  country: string;
  terminal: string;
  popular?: boolean;
}

export interface MultiCityLeg {
  id: string;
  origin: string;
  destination: string;
  departureDate: string;
}

export interface PassengerCounts {
  adults: number;
  children: number;
  infants: number;
}

export interface FlightSearchQuery {
  tripType: TripType;
  origin: string;
  destination: string;
  departureDate: string;
  returnDate: string;
  multiCityLegs: MultiCityLeg[];
  passengers: PassengerCounts;
  cabinClass: CabinClass;
  specialFare: SpecialFareType;
  directOnly?: boolean;
}

export interface FareOption {
  id: string;
  name: string;
  cabin: CabinClass;
  priceDelta: number;
  cabinBag: string;
  checkInBag: string;
  cancellationFee: string;
  dateChangeFee: string;
  mealIncluded: boolean;
  seatSelection: string;
  milesEarned: number;
}

export interface FlightOffer {
  id: string;
  gdsProvider: 'Amadeus' | 'Sabre' | 'Travelport';
  airline: string;
  airlineCode: string;
  airlineColor: string;
  flightNumber: string;
  aircraft: string;
  origin: string;
  originCity: string;
  originTerminal: string;
  destination: string;
  destinationCity: string;
  destinationTerminal: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  durationMinutes: number;
  stops: number;
  stopCities: string[];
  layoverDuration?: string;
  baggage: {
    cabin: string;
    checkIn: string;
  };
  refundable: boolean;
  cabinClass: CabinClass;
  baseFare: number;
  taxesAndFees: number;
  serviceCharge: number;
  totalPrice: number;
  seatsLeft: number;
  onTimeRating: number;
  amenities: string[];
  fareOptions: FareOption[];
  recommendedScore: number;
}

export interface PassengerDetail {
  id: string;
  type: 'Adult' | 'Child' | 'Infant';
  title: 'Mr' | 'Ms' | 'Mrs' | 'Master' | 'Miss';
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  nationality: string;
  passportNumber: string;
  passportExpiry: string;
  frequentFlyerAirline?: string;
  frequentFlyerNumber?: string;
  mealPreference: string;
  seatNumber: string;
  extraBaggageKg: number;
}

export interface BookingAddons {
  travelInsurance: boolean;
  airportTransfer: boolean;
  loungeAccess: boolean;
  fastTrackSecurity: boolean;
  zeroCancellationProtection: boolean;
}

export interface HotelSearchQuery {
  destination: string;
  checkIn: string;
  checkOut: string;
  rooms: number;
  adults: number;
  children: number;
}

export interface HotelRoomType {
  id: string;
  name: string;
  sizeSqm: number;
  bedType: string;
  maxGuests: number;
  view: string;
  breakfastIncluded: boolean;
  freeCancellation: boolean;
  pricePerNight: number;
  amenities: string[];
  image: string;
  roomsLeft: number;
}

export interface HotelOffer {
  id: string;
  supplier: 'Hotelbeds' | 'Expedia Rapid' | 'TBO Holidays';
  name: string;
  starRating: number;
  location: string;
  city: string;
  country: string;
  distanceFromCenter: string;
  guestRating: number;
  reviewCount: number;
  reviewLabel: string;
  propertyType: 'Luxury Resort' | 'City Hotel' | 'Boutique Heritage' | 'Overwater Villa' | 'Alpine Chalet';
  images: string[];
  amenities: string[];
  breakfastIncluded: boolean;
  freeCancellation: boolean;
  pricePerNight: number;
  taxesPerNight: number;
  description: string;
  highlights: string[];
  checkInTime: string;
  checkOutTime: string;
  rooms: HotelRoomType[];
}

export interface HolidayItineraryDay {
  day: number;
  title: string;
  description: string;
  meals: string[];
  accommodation: string;
  highlights: string[];
}

export interface HolidayPackage {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  destination: string;
  country: string;
  region: 'Domestic' | 'International';
  category: 'Honeymoon' | 'Group Departure' | 'Family' | 'Luxury' | 'Adventure' | 'Spiritual';
  duration: string;
  days: number;
  nights: number;
  price: number;
  originalPrice: number;
  rating: number;
  reviewsCount: number;
  image: string;
  gallery: string[];
  tag: string;
  nextDeparture: string;
  groupSize: string;
  inclusions: string[];
  exclusions: string[];
  highlights: string[];
  itinerary: HolidayItineraryDay[];
}

export interface TravelServiceItem {
  id: string;
  slug: 'visa' | 'insurance' | 'transfers' | 'umrah' | 'cruise' | 'custom-tours';
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  heroImage: string;
  startingPrice: number;
  priceUnit: string;
  processingTime: string;
  successRate: string;
  features: string[];
  requirements: string[];
  tiers: {
    name: string;
    price: number;
    duration: string;
    features: string[];
    popular?: boolean;
  }[];
  faqs: {
    q: string;
    a: string;
  }[];
}

export interface BookingRecord {
  id: string;
  pnr: string;
  type: 'flight' | 'hotel' | 'holiday' | 'service';
  status: 'Confirmed' | 'Upcoming' | 'Completed' | 'Cancelled' | 'Pending';
  title: string;
  subtitle: string;
  createdAt: string;
  travelDate: string;
  returnDate?: string;
  passengersCount: number;
  primaryPassenger: string;
  contactEmail: string;
  contactPhone: string;
  totalAmount: number;
  taxesAmount: number;
  paymentMethod: string;
  gdsReference?: string;
  details: Record<string, any>;
}

export interface SavedPassenger {
  id: string;
  title: 'Mr' | 'Ms' | 'Mrs' | 'Master' | 'Miss';
  firstName: string;
  lastName: string;
  type: 'Adult' | 'Child' | 'Infant';
  dateOfBirth: string;
  nationality: string;
  passportNumber: string;
  passportExpiry: string;
  frequentFlyer: string;
}

export interface HeroScene {
  id: string;
  title: string;
  subtitle: string;
  location: string;
  country: string;
  coordinates: string;
  temperature: string;
  videoUrl: string;
  posterUrl: string;
  accentColor: string;
  packagePrice: number;
  flightCode: string;
}

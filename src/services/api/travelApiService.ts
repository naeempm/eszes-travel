import {
  FlightOffer,
  FlightSearchQuery,
  HotelOffer,
  HotelSearchQuery,
  BookingRecord,
} from '../../types/travel';
import { AIRPORTS, MOCK_FLIGHTS, MOCK_HOTELS } from '../../data/mockData';

/**
 * ============================================================================
 * BACKEND & GDS INTEGRATION ARCHITECTURE LAYER
 * ============================================================================
 * Clearly separates mock simulation data from future live production endpoints:
 * - Amadeus Self-Service / Enterprise GDS API (/v2/shopping/flight-offers)
 * - Sabre Bargain Finder Max & Travelport Universal API
 * - Hotelbeds APItude / Expedia Rapid / TBO Holidays Hotel API
 * - Stripe / Razorpay Payment Intents API
 * - Transactional Email / WhatsApp Itinerary Notification Webhook
 */

const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};

export const API_CONFIG = {
  USE_MOCK_INVENTORY: true,
  AMADEUS_BASE_URL: metaEnv['VITE_AMADEUS_API_URL'] || 'https://api.amadeus.com/v2',
  SABRE_BASE_URL: metaEnv['VITE_SABRE_API_URL'] || 'https://api.sabre.com/v4',
  HOTELBEDS_BASE_URL: metaEnv['VITE_HOTELBEDS_API_URL'] || 'https://api.hotelbeds.com/hotel-api/1.0',
  BACKEND_API_URL: metaEnv['VITE_BACKEND_API_URL'] || 'https://api.fortunetours-ota.in/v1',
  SIMULATED_LATENCY_MS: 380,
};

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * 1. AMADEUS / SABRE / TRAVELPORT GDS FLIGHT INVENTORY SERVICE
 */
export const gdsFlightService = {
  async searchFlights(query: FlightSearchQuery): Promise<{
    offers: FlightOffer[];
    meta: { provider: string; inventoryMode: 'MOCK_SIMULATION' | 'LIVE_GDS'; timestamp: string };
  }> {
    await delay(API_CONFIG.SIMULATED_LATENCY_MS);

    if (!API_CONFIG.USE_MOCK_INVENTORY) {
      // Production integration hook for Amadeus /v2/shopping/flight-offers
      const res = await fetch(`${API_CONFIG.BACKEND_API_URL}/gds/flights/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(query),
      });
      return res.json();
    }

    const originAirport = AIRPORTS.find((a) => a.code === query.origin) || AIRPORTS[0];
    const destAirport = AIRPORTS.find((a) => a.code === query.destination) || AIRPORTS[1];

    // Multiplier for cabin class and special fares
    const cabinMultiplier =
      query.cabinClass === 'First Class'
        ? 3.2
        : query.cabinClass === 'Business'
        ? 2.2
        : query.cabinClass === 'Premium Economy'
        ? 1.45
        : 1;

    const specialDiscount =
      query.specialFare === 'Armed Forces'
        ? 0.88
        : query.specialFare === 'Senior Citizen'
        ? 0.91
        : query.specialFare === 'Student'
        ? 0.92
        : query.specialFare === 'Corporate'
        ? 0.94
        : 1;

    // Adapt mock inventory dynamically so ANY origin/destination pair returns realistic schedules
    const adaptedOffers: FlightOffer[] = MOCK_FLIGHTS.map((flight, idx) => {
      const exactMatch =
        flight.origin === originAirport.code && flight.destination === destAirport.code;

      const baseFare = Math.round(flight.baseFare * cabinMultiplier * specialDiscount);
      const taxesAndFees = Math.round(flight.taxesAndFees * (cabinMultiplier > 1 ? 1.35 : 1));
      const totalPrice = baseFare + taxesAndFees + flight.serviceCharge;

      return {
        ...flight,
        id: `${flight.id}-${originAirport.code}-${destAirport.code}-${idx}`,
        origin: originAirport.code,
        originCity: originAirport.city.split(' ')[0],
        originTerminal: originAirport.terminal.replace('Terminal ', 'T'),
        destination: destAirport.code,
        destinationCity: destAirport.city.split(' ')[0],
        destinationTerminal: destAirport.terminal.replace('Terminal ', 'T'),
        cabinClass: query.cabinClass,
        baseFare,
        taxesAndFees,
        totalPrice,
        recommendedScore: exactMatch ? flight.recommendedScore + 5 : flight.recommendedScore,
      };
    });

    const filtered = query.directOnly
      ? adaptedOffers.filter((f) => f.stops === 0)
      : adaptedOffers;

    return {
      offers: filtered,
      meta: {
        provider: 'Amadeus + Sabre + Travelport Multi-GDS Aggregator',
        inventoryMode: 'MOCK_SIMULATION',
        timestamp: new Date().toISOString(),
      },
    };
  },
};

/**
 * 2. HOTEL SUPPLIER API SERVICE (Hotelbeds / Expedia Rapid / TBO)
 */
export const hotelSupplierService = {
  async searchHotels(query: HotelSearchQuery): Promise<{
    hotels: HotelOffer[];
    meta: { supplier: string; inventoryMode: 'MOCK_SIMULATION' | 'LIVE_SUPPLIER' };
  }> {
    await delay(API_CONFIG.SIMULATED_LATENCY_MS);

    if (!API_CONFIG.USE_MOCK_INVENTORY) {
      const res = await fetch(`${API_CONFIG.BACKEND_API_URL}/hotels/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(query),
      });
      return res.json();
    }

    const q = query.destination.trim().toLowerCase();
    const matched = MOCK_HOTELS.filter(
      (h) =>
        !q ||
        q === 'all' ||
        h.city.toLowerCase().includes(q) ||
        h.country.toLowerCase().includes(q) ||
        h.name.toLowerCase().includes(q) ||
        h.location.toLowerCase().includes(q)
    );

    return {
      hotels: matched.length > 0 ? matched : MOCK_HOTELS,
      meta: {
        supplier: 'Hotelbeds APItude + Expedia Rapid + TBO Holidays',
        inventoryMode: 'MOCK_SIMULATION',
      },
    };
  },
};

/**
 * 3. PAYMENT GATEWAY & BOOKING ENGINE SERVICE
 */
export const bookingAndPaymentService = {
  async processMockPayment(payload: {
    amount: number;
    currency: string;
    method: 'card' | 'upi' | 'netbanking' | 'wallet';
  }): Promise<{
    success: boolean;
    transactionId: string;
    authorizedAt: string;
  }> {
    await delay(650);
    return {
      success: true,
      transactionId: `TXN-FT-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      authorizedAt: new Date().toISOString(),
    };
  },

  generatePnr(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let pnr = 'EZ';
    for (let i = 0; i < 4; i++) {
      pnr += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pnr;
  },

  async dispatchItineraryNotification(booking: BookingRecord): Promise<{
    emailQueued: boolean;
    whatsappQueued: boolean;
  }> {
    await delay(200);
    return {
      emailQueued: true,
      whatsappQueued: true,
    };
  },
};

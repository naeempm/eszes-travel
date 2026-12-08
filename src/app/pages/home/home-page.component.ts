import {
  Component,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  Inject,
  PLATFORM_ID,
  NgZone,
  inject,
  signal,
  computed,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import {
  LucideAngularModule,
  Plane,
  Hotel,
  Palmtree,
  FileCheck2,
  ShieldCheck,
  Clock,
  Headphones,
  Award,
  Copy,
  Check,
  Star,
  ArrowRight,
  X,
} from 'lucide-angular';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { HeroVideoStageComponent } from '../../components/animations/hero-video-stage/hero-video-stage.component';
import {
  CircularGalleryComponent,
  GalleryItem,
} from '../../components/animations/circular-gallery/circular-gallery.component';
import { FlightSearchWidgetComponent } from '../../components/booking/flight-search-widget/flight-search-widget.component';
import { MasterFlightCardComponent } from '../../components/booking/master-flight-card/master-flight-card.component';
import { HotelRegisterComponent } from '../../components/booking/hotel-register/hotel-register.component';
import { HotelSearchWidgetComponent } from '../../components/booking/hotel-search-widget/hotel-search-widget.component';
import {
  DestinationCardComponent,
  DestinationItem,
} from '../../components/booking/destination-card/destination-card.component';
import {
  MOCK_FLIGHTS,
  MOCK_HOTELS,
  PROMOTIONAL_OFFERS,
  TESTIMONIALS,
  TRAVEL_SERVICES,
} from '../../../data/mockData';
import { TravelBookingService } from '../../services/travel-booking.service';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip, ScrollToPlugin);

const POPULAR_DESTINATIONS: DestinationItem[] = [
  {
    id: 'dest-swiss',
    city: 'Zurich, Lucerne & Zermatt',
    country: 'Switzerland',
    tagline: 'Glacier Express panoramic rail, Mount Titlis eternal snow & Alpine chalets.',
    image:
      'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=900&q=75&fm=webp',
    flightCode: 'COK / DEL → ZRH',
    startingFare: 714,
    packagesCount: 14,
    spanWide: true,
    region: 'Europe',
  },
  {
    id: 'dest-dubai',
    city: 'Dubai & Palm Jumeirah',
    country: 'United Arab Emirates',
    tagline: 'Sky-high infinity pools, desert conservation reserves & luxury yachts.',
    image:
      'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=75&fm=webp',
    flightCode: 'COK → DXB Direct',
    startingFare: 234,
    packagesCount: 22,
    region: 'Middle East',
  },
  {
    id: 'dest-maldives',
    city: 'Baa & Noonu Atolls',
    country: 'Maldives',
    tagline: 'Private overwater lagoon villas with curved slides & seaplane transfers.',
    image:
      'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=900&q=75&fm=webp',
    flightCode: 'COK → MLE Direct',
    startingFare: 340,
    packagesCount: 18,
    region: 'Indian Ocean',
  },
  {
    id: 'dest-kerala',
    city: 'Munnar & Kumarakom',
    country: 'Kerala, India',
    tagline: 'Misty high-altitude tea estates, spice trails & private luxury Kettuvallams.',
    image:
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=75&fm=webp',
    flightCode: 'DXB / BOM → COK',
    startingFare: 185,
    packagesCount: 29,
    spanWide: true,
    region: 'India',
  },
];

const DESTINATION_CIRCULAR_GALLERIES: Record<string, GalleryItem[]> = {
  'dest-swiss': [
    {
      common: 'Zermatt & Matterhorn Peak',
      binomial: 'Valais Alps • 4,478m Iconic Pyramid',
      photo: {
        url: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Zermatt and Matterhorn Peak in Switzerland',
        by: 'Eszes Alpine Curators',
      },
    },
    {
      common: 'Lucerne Chapel Bridge',
      binomial: 'Lake Lucerne • 14th-Century Kapellbrücke',
      photo: {
        url: 'https://images.unsplash.com/photo-1527668752968-14dc70a27c95?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Lucerne Lakefront and Alpine Panorama',
        by: 'Eszes Swiss Desk',
      },
    },
    {
      common: 'Glacier Express Panoramic',
      binomial: 'St. Moritz to Zermatt • 291 Bridges',
      photo: {
        url: 'https://images.unsplash.com/photo-1502784444187-359ac186c5bb?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Swiss Alpine Train and Chalets',
        by: 'Eszes Rail Collection',
      },
    },
    {
      common: 'Jungfraujoch Top of Europe',
      binomial: 'Bernese Oberland • 3,454m Glacier Saddle',
      photo: {
        url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Snow Peaks of Jungfraujoch',
        by: 'Eszes Mountain Guides',
      },
    },
    {
      common: 'Lauterbrunnen 72 Waterfalls',
      binomial: 'Staubbach Falls • Glacial Valley',
      photo: {
        url: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Alpine Peaks under Starlight',
        by: 'Eszes Luxury Tours',
      },
    },
    {
      common: 'Lake Brienz Turquoise Cruise',
      binomial: 'Interlaken • Emerald Glacial Waters',
      photo: {
        url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Swiss Mountain Valley Vista',
        by: 'Eszes Private Charters',
      },
    },
    {
      common: 'Mount Titlis Rotair Gondola',
      binomial: 'Engelberg • Cliff Walk & Glacier Cave',
      photo: {
        url: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Luxury Alpine Lodge Sanctuary',
        by: 'Eszes Hospitality',
      },
    },
  ],
  'dest-dubai': [
    {
      common: 'Burj Khalifa SKY 148th Floor',
      binomial: 'Downtown Dubai • 828m Architectural Icon',
      photo: {
        url: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Downtown Dubai Skyline at Sunset',
        by: 'Eszes UAE Concierge',
      },
    },
    {
      common: 'Atlantis The Royal Palm',
      binomial: 'Palm Jumeirah • Cloud 22 Sky Infinity Pool',
      photo: {
        url: '/images/palm-jumeirah-hotel.webp',
        text: 'Palm Jumeirah Luxury Resort',
        by: 'Eszes Royal Stays',
      },
    },
    {
      common: 'Dubai Harbour Yacht Charter',
      binomial: 'Dubai Marina • Private Sunset Superyacht',
      photo: {
        url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Waterfront Luxury Pool & Yachts',
        by: 'Eszes Marine Desk',
      },
    },
    {
      common: 'Al Maha Desert Conservation',
      binomial: 'Arabian Dunes • Private Bedouin Pool Suite',
      photo: {
        url: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Arabian Desert Luxury Retreat',
        by: 'Eszes Desert Safaris',
      },
    },
    {
      common: 'Museum of the Future',
      binomial: 'Sheikh Zayed Road • Calligraphic Torus',
      photo: {
        url: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Dubai Futuristic Architecture',
        by: 'Eszes VIP Access',
      },
    },
    {
      common: 'Sheikh Zayed Grand Mosque',
      binomial: 'Abu Dhabi • 82 White Marble Domes',
      photo: {
        url: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Palatial Royal Suite Interiors',
        by: 'Eszes Cultural Tours',
      },
    },
    {
      common: 'Madinat Jumeirah Waterways',
      binomial: 'Jumeirah • Traditional Abra Canal Cruise',
      photo: {
        url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Arabian Sea View Terrace',
        by: 'Eszes Signature Stays',
      },
    },
  ],
  'dest-maldives': [
    {
      common: 'Soneva Jani Overwater Retreat',
      binomial: 'Noonu Atoll • Retractable Stargazing Roof',
      photo: {
        url: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Maldives Overwater Villas',
        by: 'Eszes Atoll Specialists',
      },
    },
    {
      common: 'Baa Atoll UNESCO Biosphere',
      binomial: 'Hanifaru Bay • Manta Ray & Reef Sanctuary',
      photo: {
        url: 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Turquoise Lagoon Overwater Deck',
        by: 'Eszes Marine Biologists',
      },
    },
    {
      common: 'Private Sandbank Candlelight',
      binomial: 'South Malé Atoll • Starlit 5-Course Dining',
      photo: {
        url: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Tropical Infinity Pool Overlooking Ocean',
        by: 'Eszes Culinary Concierge',
      },
    },
    {
      common: 'Trans-Maldivian Seaplane Hop',
      binomial: 'Velana VIP Lounge • Aerial Coral Atoll Views',
      photo: {
        url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Pristine White Sand Beach',
        by: 'Eszes Aviation Desk',
      },
    },
    {
      common: 'Ithaa Underwater Fine Dining',
      binomial: 'Rangali Island • 5m Below the Indian Ocean',
      photo: {
        url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Oceanfront Villa Sanctuary',
        by: 'Eszes Romance Collection',
      },
    },
    {
      common: 'Traditional Sunset Dhoni Sail',
      binomial: 'Ari Atoll • Spinner Dolphin Horizon Cruise',
      photo: {
        url: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Tropical Island Palms',
        by: 'Eszes Island Charters',
      },
    },
  ],
  'dest-kerala': [
    {
      common: 'Munnar Kolukkumalai Cloud Tea',
      binomial: 'Western Ghats • 7,900ft Organic Tea Sanctuary',
      photo: {
        url: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Kerala Backwaters and Palm Canals',
        by: 'Eszes Kerala Heritage',
      },
    },
    {
      common: 'Kumarakom Meandering Villas',
      binomial: 'Vembanad Lake • 16th-Century Illam Homesteads',
      photo: {
        url: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Kumarakom Lakefront Heritage Pool',
        by: 'Eszes Ayurveda Retreats',
      },
    },
    {
      common: 'Alleppey Private Kettuvallam',
      binomial: 'Punnamada Lake • Upper-Deck Luxury Houseboat',
      photo: {
        url: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Alleppey Houseboat on Emerald Backwaters',
        by: 'Eszes Spice Coast Fleet',
      },
    },
    {
      common: 'Thekkady Periyar Spice Reserve',
      binomial: 'Cardamom Hills • Bamboo Rafting & Wildlife',
      photo: {
        url: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Lush Tropical Spice Plantation',
        by: 'Eszes Wilderness Guides',
      },
    },
    {
      common: 'Fort Kochi Chinese Fishing Nets',
      binomial: 'Malabar Coast • Colonial Mansions & Art Cafes',
      photo: {
        url: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Coastal Sunset Reflection',
        by: 'Eszes Cochin Curators',
      },
    },
    {
      common: 'Varkala & Kovalam Cliff Resorts',
      binomial: 'Arabian Sea • Holistic Kalari & Ayurveda Spa',
      photo: {
        url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=75&fm=webp',
        text: 'Cliffside Infinity Pool Overlooking Sea',
        by: 'Eszes Wellness Collection',
      },
    },
  ],
};

const AIRLINE_PARTNERS = [
  { code: 'EK', name: 'Emirates', hub: 'Dubai (DXB)', color: '#D71921' },
  { code: 'QR', name: 'Qatar Airways', hub: 'Doha (DOH)', color: '#5C0632' },
  { code: 'SQ', name: 'Singapore Airlines', hub: 'Singapore (SIN)', color: '#F59E0B' },
  { code: 'LX', name: 'SWISS International', hub: 'Zurich (ZRH)', color: '#DC2626' },
  { code: 'BA', name: 'British Airways', hub: 'London (LHR)', color: '#1D4ED8' },
  { code: 'AI', name: 'Air India', hub: 'New Delhi / Kochi', color: '#E11D48' },
];

type EngineTabId = 'flights' | 'hotels' | 'holidays' | 'visa';
type RegionFilter = 'All' | 'Europe' | 'Middle East' | 'Indian Ocean' | 'India';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    HeroVideoStageComponent,
    CircularGalleryComponent,
    FlightSearchWidgetComponent,
    MasterFlightCardComponent,
    HotelRegisterComponent,
    HotelSearchWidgetComponent,
    DestinationCardComponent,
  ],
  template: `
    <div
      #homeScopeRef
      class="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white transition-colors duration-300"
    >
      <!-- 1. FULL-VIEWPORT HERO WITH COMPACT GLASS MODE BAR BELOW HERO TEXT -->
      <app-hero-video-stage>
        <div
          topBar
          class="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-black/25 backdrop-blur-md border border-white/15 relative"
        >
          @for (tab of engineTabs; track tab.id) {
            <button
              type="button"
              (click)="handleEngineTabSwitch(tab.id)"
              [class]="
                'relative px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-medium tracking-wide whitespace-nowrap flex items-center gap-1.5 transition-colors ' +
                (activeEngineTab() === tab.id
                  ? 'text-white'
                  : 'text-white/75 hover:text-white hover:bg-white/10')
              "
            >
              @if (activeEngineTab() === tab.id) {
                <span
                  data-flip-id="hero-mode-active-pill"
                  class="gsap-hero-mode-pill absolute inset-0 rounded-full bg-white/20 border border-white/25 shadow-sm backdrop-blur-md -z-0"
                ></span>
              }
              <lucide-icon
                [img]="tab.icon"
                [class]="'relative z-10 w-3.5 h-3.5 ' + (activeEngineTab() === tab.id ? 'text-sky-300' : 'text-white/60')"
              ></lucide-icon>
              <span class="relative z-10">{{ tab.label }}</span>
            </button>
          }
        </div>

        <div class="space-y-3">
          @if (activeEngineTab() === 'flights') {
            <app-flight-search-widget></app-flight-search-widget>
          }
          @if (activeEngineTab() === 'hotels') {
            <app-hotel-search-widget></app-hotel-search-widget>
          }
          @if (activeEngineTab() === 'holidays') {
            <div class="rounded-2xl p-6 sm:p-8 bg-[var(--fc-surface)] text-[var(--fc-ink)] border border-[var(--fc-rule-strong)] shadow-[var(--fc-shadow)] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 transition-colors duration-200">
              <div class="space-y-1.5">
                <span class="text-xs font-semibold text-[var(--fc-accent)]">
                  Eszes Escorted &amp; Tailor-Made Holidays
                </span>
                <h3 class="font-serif text-2xl sm:text-3xl font-bold text-[var(--fc-ink)] tracking-tight">
                  Explore 60+ Handcrafted Europe, Maldives, Dubai, Japan &amp; Kerala Packages
                </h3>
                <p class="text-xs sm:text-sm text-[var(--fc-ink-muted)] max-w-xl">
                  All-inclusive itineraries with flights, visa assistance, 5★ stays, and tour directors.
                </p>
              </div>
              <button
                type="button"
                (click)="goWithCloud('Opening Holiday Marketplace...', '/holidays')"
                class="px-7 py-3.5 rounded-xl bg-[var(--fc-accent)] hover:bg-[var(--fc-accent-hover)] text-[var(--fc-accent-ink)] font-semibold text-sm flex items-center gap-2 transition-colors duration-150 btn-tactile shrink-0 cursor-pointer"
              >
                <span>Browse Holiday Packages</span>
                <lucide-icon [img]="ArrowRightIcon" class="w-4 h-4"></lucide-icon>
              </button>
            </div>
          }
          @if (activeEngineTab() === 'visa') {
            <div class="rounded-2xl p-6 sm:p-8 bg-[var(--fc-surface)] text-[var(--fc-ink)] border border-[var(--fc-rule-strong)] shadow-[var(--fc-shadow)] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 transition-colors duration-200">
              <div class="space-y-1.5">
                <span class="text-xs font-semibold text-[var(--fc-accent)]">
                  99.2% Consular Approval Success
                </span>
                <h3 class="font-serif text-2xl sm:text-3xl font-bold text-[var(--fc-ink)] tracking-tight">
                  Schengen, UK, US, UAE 24h Express e-Visa, Chauffeur Transfers &amp; 5★ Umrah
                </h3>
                <p class="text-xs sm:text-sm text-[var(--fc-ink-muted)] max-w-xl">
                  Doorstep document pickup in Kochi, Trivandrum, Mumbai, Bengaluru &amp; Delhi.
                </p>
              </div>
              <button
                type="button"
                (click)="goWithCloud('Loading Global Visa & Travel Services...', '/services')"
                class="px-7 py-3.5 rounded-xl bg-[var(--fc-accent)] hover:bg-[var(--fc-accent-hover)] text-[var(--fc-accent-ink)] font-semibold text-sm flex items-center gap-2 transition-colors duration-150 btn-tactile shrink-0 cursor-pointer"
              >
                <span>Open Visa &amp; Services Desk</span>
                <lucide-icon [img]="ArrowRightIcon" class="w-4 h-4"></lucide-icon>
              </button>
            </div>
          }
        </div>
      </app-hero-video-stage>

      <!-- 2. PRIORITY #1: LIVE FLIGHT SECTORS & DAILY AIRLINE DEPARTURES -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 reveal-on-scroll">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
          <div>
            <h2 class="gsap-split-heading font-serif text-4xl sm:text-6xl font-bold text-slate-900 dark:text-white tracking-tight leading-[1.08]">
              Popular Flight Routes &amp; Daily Departures
            </h2>
            <p class="text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-2xl leading-relaxed">
              Curated non-stop airline departures and live contracted fares connecting Kochi, Mumbai, and Delhi to world capitals.
            </p>
          </div>
          <button
            type="button"
            (click)="navigateTo('/flights')"
            class="px-6 py-3 rounded-xl bg-[var(--fc-accent)] hover:bg-[var(--fc-accent-hover)] text-[var(--fc-accent-ink)] text-xs font-semibold inline-flex items-center gap-2 transition-opacity duration-150 btn-tactile self-start sm:self-auto shrink-0 cursor-pointer"
          >
            <span>Open full flight timetable</span>
            <lucide-icon [img]="ArrowRightIcon" class="w-4 h-4"></lucide-icon>
          </button>
        </div>

        <app-master-flight-card [flights]="featuredFlights"></app-master-flight-card>
      </section>

      <!-- 3. PRIORITY #2: CONTRACTED LUXURY HOTELS & CITY STAYS -->
      <section class="border-t border-[var(--fc-rule)] py-24 reveal-on-scroll">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div>
              <h2 class="gsap-split-heading font-serif text-4xl sm:text-6xl font-bold text-[var(--fc-ink)] tracking-tight leading-[1.08]">
                Featured Hotels &amp; Luxury Stays
              </h2>
              <p class="text-base text-[var(--fc-ink-muted)] mt-3 max-w-xl leading-relaxed">
                Beachfront resorts, overwater suites and palace hotels we contract with directly.
              </p>
            </div>
            <button
              type="button"
              (click)="navigateTo('/hotels')"
              class="px-6 py-3 rounded-xl bg-[var(--fc-accent)] hover:bg-[var(--fc-accent-hover)] text-[var(--fc-accent-ink)] text-sm font-semibold inline-flex items-center gap-2 transition-opacity duration-150 btn-tactile self-start sm:self-auto shrink-0 cursor-pointer"
            >
              <span>Browse all hotels</span>
              <lucide-icon [img]="ArrowRightIcon" class="w-4 h-4"></lucide-icon>
            </button>
          </div>

          <app-hotel-register [hotels]="featuredHotels"></app-hotel-register>
        </div>
      </section>

      <!-- 4. PROMOTIONAL TRAVEL OFFERS & SEASONAL DEALS -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
          <div>
            <h2 class="gsap-split-heading font-serif text-4xl sm:text-6xl font-bold text-[var(--fc-ink)] tracking-tight leading-[1.08]">
              Promotional Travel Offers
            </h2>
            <p class="text-sm sm:text-base text-[var(--fc-ink-muted)] mt-2 max-w-xl leading-relaxed">
              Apply any verified seasonal code to receive instant savings on your flight or holiday checkout.
            </p>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          @for (offer of promoOffers; track offer.id) {
            <div
              [class]="
                'gsap-batch-card relative rounded-2xl overflow-hidden text-white p-6 sm:p-7 flex flex-col justify-between min-h-[260px] bg-gradient-to-br ' +
                offer.gradient +
                ' border border-white/10 shadow-lg group transition-transform duration-300 hover:-translate-y-1 will-change-transform'
              "
            >
              <img
                [src]="offer.image"
                [alt]="offer.title"
                loading="lazy"
                class="absolute inset-0 w-full h-full object-cover opacity-25 group-hover:scale-105 transition-transform duration-700"
              />
              <div class="relative z-10 space-y-3">
                <div class="flex items-center justify-between gap-2 text-xs">
                  <span class="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-white font-semibold border border-white/20">
                    {{ offer.badge }}
                  </span>
                  <span class="text-white/75 tabular-nums">Valid till {{ offer.validUntil }}</span>
                </div>
                <h3 class="font-serif text-2xl sm:text-3xl font-bold leading-snug">{{ offer.title }}</h3>
                <p class="text-xs sm:text-sm text-white/85 leading-relaxed">{{ offer.description }}</p>
              </div>

              <div class="relative z-10 pt-5 mt-4 border-t border-white/15 flex items-center justify-between gap-3">
                <div>
                  <div class="text-xs text-white/70">Code</div>
                  <div class="font-mono text-sm font-bold text-white tracking-wide">
                    {{ offer.code }}
                  </div>
                </div>
                <button
                  type="button"
                  (click)="handleApplyPromoCard(offer.code, offer.discountValue)"
                  class="px-4 py-2.5 rounded-xl bg-[var(--fc-accent)] hover:bg-[var(--fc-accent-hover)] text-[var(--fc-accent-ink)] text-xs font-semibold flex items-center gap-1.5 shadow-md transition-colors duration-150 btn-tactile cursor-pointer"
                >
                  @if (copiedCode() === offer.code) {
                    <lucide-icon [img]="CheckIcon" class="w-3.5 h-3.5"></lucide-icon>
                    <span>Applied!</span>
                  } @else {
                    <lucide-icon [img]="CopyIcon" class="w-3.5 h-3.5"></lucide-icon>
                    <span>Apply {{ booking.formatPrice(offer.discountValue) }} Off</span>
                  }
                </button>
              </div>
            </div>
          }
        </div>
      </section>

      <!-- 5. POPULAR INTERNATIONAL & DOMESTIC DESTINATIONS -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-[var(--fc-rule)]">
        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <h2 class="gsap-split-heading font-serif text-4xl sm:text-6xl font-bold text-[var(--fc-ink)] tracking-tight leading-[1.08]">
              Popular Destinations
            </h2>
            <p class="text-sm sm:text-base text-[var(--fc-ink-muted)] mt-2 max-w-xl leading-relaxed">
              Handpicked gateway sectors with daily direct flights, private transfers, and bespoke local guides.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <!-- GSAP Flip Region Filter Bar -->
            <div class="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-[var(--fc-surface-hover)] border border-[var(--fc-rule)] relative">
              @for (region of regionOptions; track region) {
                <button
                  type="button"
                  (click)="handleDestRegionSwitch(region)"
                  [class]="
                    'relative px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ' +
                    (destRegionFilter() === region
                      ? 'text-white'
                      : 'text-[var(--fc-ink-muted)] hover:text-[var(--fc-ink)]')
                  "
                >
                  @if (destRegionFilter() === region) {
                    <span
                      data-flip-id="dest-region-active-pill"
                      class="gsap-dest-region-pill absolute inset-0 rounded-full bg-[var(--fc-accent)] shadow-sm -z-0"
                    ></span>
                  }
                  <span class="relative z-10">
                    {{ region === 'All' ? 'All Regions' : region }}
                  </span>
                </button>
              }
            </div>

            <button
              type="button"
              (click)="goWithCloud('Exploring All Flight Sectors...', '/flights')"
              class="text-sm font-semibold text-[var(--fc-accent)] hover:text-[var(--fc-accent-hover)] inline-flex items-center gap-1.5 btn-tactile shrink-0 cursor-pointer"
            >
              <span>View all 85+</span>
              <lucide-icon [img]="ArrowRightIcon" class="w-4 h-4"></lucide-icon>
            </button>
          </div>
        </div>

        <div #destGridRef class="grid grid-cols-1 md:grid-cols-3 gap-6">
          @for (dest of filteredDestinations(); track dest.id) {
            <app-destination-card
              [item]="dest"
              (selectDestination)="handleDestinationClick($event)"
            ></app-destination-card>
          }
        </div>

        <!-- 3D Circular Gallery Transition Stage -->
        @if (activeCircularDest(); as activeDest) {
          <div
            id="destination-circular-stage"
            class="mt-8 rounded-2xl bg-black text-white border border-white/15 shadow-2xl overflow-hidden"
          >
            <div class="p-5 sm:p-6 border-b border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-black/80 backdrop-blur-xl">
              <div class="space-y-1">
                <h3 class="font-serif text-2xl sm:text-3xl font-bold text-white">
                  {{ activeDest.city }}, {{ activeDest.country }}
                </h3>
                <p class="text-xs sm:text-sm text-white/70">{{ activeDest.tagline }}</p>
              </div>

              <div class="flex flex-wrap items-center gap-2">
                @for (d of popularDestinations; track d.id) {
                  <button
                    type="button"
                    (click)="activeCircularDest.set(d)"
                    [class]="
                      'px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ' +
                      (activeDest.id === d.id
                        ? 'bg-[var(--fc-accent)] text-white'
                        : 'bg-white/10 text-white/75 hover:bg-white/20 hover:text-white')
                    "
                  >
                    {{ d.country }}
                  </button>
                }
                <button
                  type="button"
                  (click)="handleBookFlightsForDestination(activeDest)"
                  class="px-4 py-2 rounded-full bg-[var(--fc-accent)] hover:bg-[var(--fc-accent-hover)] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <lucide-icon [img]="PlaneIcon" class="w-3.5 h-3.5"></lucide-icon>
                  <span>Book {{ activeDest.flightCode }}</span>
                </button>
                <button
                  type="button"
                  (click)="activeCircularDest.set(null)"
                  aria-label="Close 3D gallery"
                  title="Close 3D Gallery"
                  class="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
                >
                  <lucide-icon [img]="XIcon" class="w-4 h-4"></lucide-icon>
                </button>
              </div>
            </div>

            <div class="relative h-[540px] sm:h-[600px] w-full overflow-hidden bg-black">
              <app-circular-gallery
                [items]="getGalleryItems(activeDest.id)"
                [radius]="520"
                [autoRotateSpeed]="0.12"
              ></app-circular-gallery>
            </div>
          </div>
        }
      </section>

      <!-- 6. VISA & CONCIERGE SERVICES SHOWCASE -->
      <section class="relative bg-[var(--fc-surface-hover)] text-[var(--fc-ink)] py-24 border-y border-[var(--fc-rule)] transition-colors duration-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div>
              <h2 class="gsap-split-heading font-serif text-4xl sm:text-6xl font-bold text-[var(--fc-ink)] tracking-tight leading-[1.08]">
                Visa, Umrah, Cruises &amp; Chauffeur Services
              </h2>
            </div>
            <p class="text-sm sm:text-base text-[var(--fc-ink-muted)] max-w-md leading-relaxed">
              Beyond flights and hotels, Eszes Tours handles every regulatory and logistical detail
              of your international journey.
            </p>
          </div>

          <div class="border-t border-[var(--fc-rule-strong)] divide-y divide-[var(--fc-rule)]">
            @for (svc of travelServices; track svc.id) {
              <div
                (click)="goServiceWithCloud(svc.shortTitle, svc.slug)"
                class="gsap-batch-card group py-6 sm:py-7 px-3 sm:px-4 grid grid-cols-1 md:grid-cols-12 items-center gap-5 cursor-pointer hover:bg-[var(--fc-badge-bg)] transition-colors duration-150 will-change-transform"
              >
                <div class="md:col-span-2">
                  <div class="h-20 w-full sm:w-32 rounded-xl overflow-hidden bg-[var(--fc-surface)]">
                    <img
                      [src]="svc.heroImage"
                      [alt]="svc.title"
                      loading="lazy"
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>

                <div class="md:col-span-6 space-y-1">
                  <div class="text-xs font-semibold text-[var(--fc-accent)]">
                    {{ svc.processingTime }}, {{ svc.successRate }}
                  </div>
                  <h3 class="font-serif text-2xl sm:text-3xl font-bold text-[var(--fc-ink)]">
                    {{ svc.shortTitle }}
                  </h3>
                  <p class="text-xs sm:text-sm text-[var(--fc-ink-muted)] line-clamp-2 leading-relaxed">
                    {{ svc.description }}
                  </p>
                </div>

                <div class="md:col-span-2 md:text-right">
                  <div class="text-xs text-[var(--fc-ink-muted)]">From</div>
                  <div class="text-2xl font-serif font-bold text-[var(--fc-ink)] tabular-nums">
                    {{ booking.formatPrice(svc.startingPrice) }}
                  </div>
                  <div class="text-xs text-[var(--fc-ink-muted)]">{{ svc.priceUnit }}</div>
                </div>

                <div class="md:col-span-2 flex md:justify-end">
                  <span class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--fc-accent)] group-hover:bg-[var(--fc-accent-hover)] text-[var(--fc-accent-ink)] text-xs font-semibold transition-colors duration-150">
                    <span>Explore</span>
                    <lucide-icon [img]="ArrowRightIcon" class="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform"></lucide-icon>
                  </span>
                </div>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- 7. AGENCY GUARANTEES, TESTIMONIALS & AIRLINE PARTNERS -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-20">
        <div class="border-y border-[var(--fc-rule-strong)] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[var(--fc-rule)]">
          @for (item of guarantees; track item.title) {
            <div class="gsap-batch-card p-6 sm:p-7 space-y-3 will-change-transform">
              <div class="flex items-center justify-between gap-2">
                <div class="w-10 h-10 rounded-xl bg-[var(--fc-badge-bg)] text-[var(--fc-accent)] flex items-center justify-center">
                  <lucide-icon [img]="item.icon" class="w-5 h-5"></lucide-icon>
                </div>
                <span
                  [attr.data-target]="item.statTarget"
                  [attr.data-suffix]="item.statSuffix"
                  [attr.data-decimals]="item.statDecimals"
                  class="gsap-stat-counter font-serif text-xl font-bold text-[var(--fc-accent)] tabular-nums"
                >
                  {{ item.statTarget.toLocaleString() }}{{ item.statSuffix }}
                </span>
              </div>
              <h3 class="font-serif text-xl font-bold text-[var(--fc-ink)]">
                {{ item.title }}
              </h3>
              <p class="text-xs sm:text-sm text-[var(--fc-ink-muted)] leading-relaxed">
                {{ item.desc }}
              </p>
            </div>
          }
        </div>

        <!-- Customer Testimonials -->
        <div class="space-y-8">
          <div class="max-w-2xl">
            <h2 class="gsap-split-heading font-serif text-3xl sm:text-5xl font-bold text-[var(--fc-ink)] tracking-tight">
              Loved by Global Flyers &amp; Holidaymakers
            </h2>
          </div>

          <div class="border-t border-[var(--fc-rule-strong)] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--fc-rule)]">
            @for (t of testimonials; track t.id) {
              <div class="gsap-batch-card py-6 md:px-6 first:md:pl-0 last:md:pr-0 flex flex-col justify-between space-y-5 will-change-transform">
                <div class="space-y-3">
                  <div class="flex items-center gap-1 text-[var(--fc-accent)]">
                    @for (i of range(t.rating); track i) {
                      <lucide-icon [img]="StarIcon" class="w-4 h-4 fill-current"></lucide-icon>
                    }
                  </div>
                  <p class="font-serif text-lg sm:text-xl text-[var(--fc-ink)] italic leading-relaxed">
                    “{{ t.quote }}”
                  </p>
                </div>

                <div class="flex items-center gap-3 pt-4 border-t border-[var(--fc-rule)]">
                  <img
                    [src]="t.avatar"
                    [alt]="t.name"
                    loading="lazy"
                    class="w-11 h-11 rounded-full object-cover"
                  />
                  <div>
                    <div class="text-sm font-semibold text-[var(--fc-ink)]">{{ t.name }}</div>
                    <div class="text-xs text-[var(--fc-accent)] font-medium">{{ t.trip }}</div>
                    <div class="text-xs text-[var(--fc-ink-muted)]">{{ t.location }}</div>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>

        <!-- Official Airline & GDS Partners Strip -->
        <div class="pt-10 border-t border-[var(--fc-rule)]">
          <div class="text-sm font-medium text-[var(--fc-ink-muted)] mb-6">
            Preferred Airline &amp; Global Distribution System (GDS) Partners
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            @for (partner of airlinePartners; track partner.code) {
              <div
                (click)="goWithCloud('Searching ' + partner.name + ' Flights...', '/flights')"
                class="p-4 rounded-2xl bg-[var(--fc-surface-hover)] hover:bg-[var(--fc-badge-bg)] border border-[var(--fc-rule)] flex flex-col items-center text-center cursor-pointer transition-colors duration-150 group"
              >
                <div
                  class="w-10 h-10 rounded-xl text-white font-bold text-xs flex items-center justify-center mb-2 shadow-sm group-hover:scale-105 transition-transform"
                  [style.background-color]="partner.color"
                >
                  {{ partner.code }}
                </div>
                <div class="text-xs font-semibold text-[var(--fc-ink)]">{{ partner.name }}</div>
                <div class="text-xs text-[var(--fc-ink-muted)] mt-0.5">{{ partner.hub }}</div>
              </div>
            }
          </div>
        </div>
      </section>
    </div>
  `,
})
export class HomePageComponent implements AfterViewInit, OnDestroy {
  @ViewChild('homeScopeRef', { static: true }) homeScopeRef!: ElementRef<HTMLDivElement>;
  @ViewChild('destGridRef') destGridRef?: ElementRef<HTMLDivElement>;

  readonly booking = inject(TravelBookingService);
  private readonly router = inject(Router);

  readonly PlaneIcon = Plane;
  readonly ArrowRightIcon = ArrowRight;
  readonly CopyIcon = Copy;
  readonly CheckIcon = Check;
  readonly StarIcon = Star;
  readonly XIcon = X;

  readonly featuredFlights = MOCK_FLIGHTS.slice(0, 6);
  readonly featuredHotels = MOCK_HOTELS.slice(0, 6);
  readonly promoOffers = PROMOTIONAL_OFFERS;
  readonly popularDestinations = POPULAR_DESTINATIONS;
  readonly travelServices = TRAVEL_SERVICES;
  readonly testimonials = TESTIMONIALS;
  readonly airlinePartners = AIRLINE_PARTNERS;

  readonly engineTabs: { id: EngineTabId; label: string; icon: typeof Plane }[] = [
    { id: 'flights', label: 'International & Domestic Flights', icon: Plane },
    { id: 'hotels', label: 'Luxury Hotels & Resorts', icon: Hotel },
    { id: 'holidays', label: 'Holiday Packages', icon: Palmtree },
    { id: 'visa', label: 'Express Visa & Umrah', icon: FileCheck2 },
  ];

  readonly regionOptions: RegionFilter[] = [
    'All',
    'Europe',
    'Middle East',
    'Indian Ocean',
    'India',
  ];

  readonly guarantees = [
    {
      icon: ShieldCheck,
      statTarget: 500,
      statSuffix: '+ Airlines',
      statDecimals: 0,
      title: 'IATA Accredited & Direct GDS',
      desc: 'Direct ticketing pipes into Amadeus, Sabre, and Travelport with instant live PNR and e-Ticket generation.',
    },
    {
      icon: Award,
      statTarget: 250000,
      statSuffix: '+ Flyers',
      statDecimals: 0,
      title: '18+ Years of Travel Legacy',
      desc: 'Trusted by 250,000+ families and corporate travelers across Kerala, India, UAE, and Europe since 2006.',
    },
    {
      icon: Headphones,
      statTarget: 99.4,
      statSuffix: '% Visa Success',
      statDecimals: 1,
      title: '24/7 Live Human Concierge',
      desc: 'Dedicated WhatsApp trip captains and emergency airport desk support, with zero chatbot runarounds.',
    },
    {
      icon: Clock,
      statTarget: 18,
      statSuffix: '+ Years Legacy',
      statDecimals: 0,
      title: 'Transparent Zero-Markup Fares',
      desc: 'Clear separation of base fare, airline fuel surcharges, and airport taxes before you pay.',
    },
  ];

  readonly activeEngineTab = signal<EngineTabId>('flights');
  readonly copiedCode = signal<string | null>(null);
  readonly activeCircularDest = signal<DestinationItem | null>(null);
  readonly destRegionFilter = signal<RegionFilter>('All');

  readonly filteredDestinations = computed(() => {
    const region = this.destRegionFilter();
    if (region === 'All') return POPULAR_DESTINATIONS;
    return POPULAR_DESTINATIONS.filter((d) => d.region === region);
  });

  private mm: gsap.MatchMedia | null = null;
  private revealObserver: IntersectionObserver | null = null;

  constructor(
    @Inject(PLATFORM_ID) private platformId: object,
    private ngZone: NgZone
  ) {}

  range(n: number): number[] {
    return Array.from({ length: n }, (_, i) => i);
  }

  getGalleryItems(destId: string): GalleryItem[] {
    return (
      DESTINATION_CIRCULAR_GALLERIES[destId] ||
      DESTINATION_CIRCULAR_GALLERIES['dest-swiss']
    );
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.ngZone.runOutsideAngular(() => {
      const scope = this.homeScopeRef.nativeElement;

      // IntersectionObserver for .reveal-on-scroll
      this.revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
      );
      scope.querySelectorAll('.reveal-on-scroll').forEach((el) => {
        this.revealObserver!.observe(el);
      });

      // Master GSAP ScrollTrigger + SplitText + Batch + Live Counters
      this.mm = gsap.matchMedia();
      this.mm.add(
        {
          motionOk: '(prefers-reduced-motion: no-preference)',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { reduceMotion } = context.conditions || {};
          if (reduceMotion) return;

          // 1. SplitText Editorial Section Headings on Scroll
          const splits: SplitText[] = [];
          const headings = gsap.utils.toArray<HTMLElement>('.gsap-split-heading', scope);
          headings.forEach((heading) => {
            const split = SplitText.create(heading, {
              type: 'words',
              mask: 'words',
            });
            splits.push(split);

            gsap.from(split.words, {
              yPercent: 105,
              autoAlpha: 0,
              duration: 0.65,
              stagger: 0.045,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: heading,
                start: 'top 88%',
                toggleActions: 'play none none none',
              },
            });
          });

          // 2. ScrollTrigger.batch() Coordinated Card Cascades
          const batchCards = gsap.utils.toArray<HTMLElement>('.gsap-batch-card', scope);
          gsap.set(batchCards, { autoAlpha: 0, y: 36 });

          ScrollTrigger.batch(batchCards, {
            interval: 0.08,
            batchMax: 3,
            start: 'top 88%',
            onEnter: (batch) => {
              gsap.to(batch, {
                autoAlpha: 1,
                y: 0,
                duration: 0.65,
                stagger: 0.1,
                ease: 'power3.out',
                overwrite: true,
                clearProps: 'transform',
              });
            },
          });

          // 3. Live Animated Stat Counters using gsap.utils.snap
          const counterEls = gsap.utils.toArray<HTMLElement>('.gsap-stat-counter', scope);
          counterEls.forEach((el) => {
            const targetVal = parseFloat(el.dataset['target'] || '0');
            const suffix = el.dataset['suffix'] || '';
            const decimals = parseInt(el.dataset['decimals'] || '0', 10);
            const snapStep = decimals > 0 ? Math.pow(10, -decimals) : 1;
            const snapFn = gsap.utils.snap(snapStep);
            const proxy = { val: 0 };

            gsap.to(proxy, {
              val: targetVal,
              duration: 1.8,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 90%',
                once: true,
              },
              onUpdate: () => {
                const snapped = snapFn(proxy.val);
                el.textContent =
                  (decimals > 0
                    ? snapped.toFixed(decimals)
                    : Math.round(snapped).toLocaleString()) + suffix;
              },
            });
          });

          return () => {
            splits.forEach((s) => s.revert());
          };
        }
      );
    });
  }

  handleEngineTabSwitch(tabId: EngineTabId): void {
    if (!isPlatformBrowser(this.platformId)) {
      this.activeEngineTab.set(tabId);
      return;
    }
    const scope = this.homeScopeRef.nativeElement;
    const state = Flip.getState(scope.querySelectorAll('.gsap-hero-mode-pill'));
    this.activeEngineTab.set(tabId);

    this.ngZone.runOutsideAngular(() => {
      requestAnimationFrame(() => {
        Flip.from(state, {
          targets: scope.querySelectorAll('.gsap-hero-mode-pill'),
          duration: 0.4,
          ease: 'power3.out',
          absolute: true,
        });
      });
    });
  }

  handleDestRegionSwitch(region: RegionFilter): void {
    if (!isPlatformBrowser(this.platformId)) {
      this.destRegionFilter.set(region);
      return;
    }
    const scope = this.homeScopeRef.nativeElement;
    const state = Flip.getState(
      scope.querySelectorAll('.gsap-dest-region-pill, .gsap-dest-card')
    );
    this.destRegionFilter.set(region);

    this.ngZone.runOutsideAngular(() => {
      requestAnimationFrame(() => {
        Flip.from(state, {
          targets: scope.querySelectorAll('.gsap-dest-region-pill, .gsap-dest-card'),
          duration: 0.55,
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
            gsap.to(elements, {
              autoAlpha: 0,
              scale: 0.92,
              duration: 0.3,
              ease: 'power2.in',
            }),
        });
        ScrollTrigger.refresh();
      });
    });
  }

  handleApplyPromoCard(code: string, discountValue: number): void {
    this.copiedCode.set(code);
    this.booking.setAppliedPromo({ code, discountUsd: discountValue });
    this.booking.showToast(
      `Promo Code ${code} Activated!`,
      `${this.booking.formatPrice(discountValue)} discount automatically applied to your checkout session.`
    );
    setTimeout(() => this.copiedCode.set(null), 3000);
  }

  handleDestinationClick(dest: DestinationItem): void {
    this.activeCircularDest.set(dest);
    if (!isPlatformBrowser(this.platformId)) return;
    this.ngZone.runOutsideAngular(() => {
      setTimeout(() => {
        const el = document.getElementById('destination-circular-stage');
        if (el) {
          gsap.to(window, {
            duration: 0.9,
            scrollTo: { y: el, offsetY: 80 },
            ease: 'power3.inOut',
          });
        }
      }, 60);
    });
  }

  handleBookFlightsForDestination(dest: DestinationItem): void {
    if (dest.id === 'dest-swiss') {
      this.booking.setFlightQuery((prev) => ({ ...prev, origin: 'DEL', destination: 'ZRH' }));
    } else if (dest.id === 'dest-dubai') {
      this.booking.setFlightQuery((prev) => ({ ...prev, origin: 'COK', destination: 'DXB' }));
    } else if (dest.id === 'dest-maldives') {
      this.booking.setFlightQuery((prev) => ({ ...prev, origin: 'COK', destination: 'MLE' }));
    } else if (dest.id === 'dest-kerala') {
      this.booking.setFlightQuery((prev) => ({ ...prev, origin: 'DXB', destination: 'COK' }));
    }
    this.booking.triggerCloudTransition(`Flying to ${dest.city}...`, () => {
      this.router.navigate(['/flights']);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
  }

  goWithCloud(msg: string, path: string): void {
    this.booking.triggerCloudTransition(msg, () => {
      this.router.navigate([path]);
    });
  }

  goServiceWithCloud(title: string, slug: string): void {
    this.booking.triggerCloudTransition(`Opening ${title}...`, () => {
      this.router.navigate(['/services'], { queryParams: { tab: slug } });
    });
  }

  ngOnDestroy(): void {
    this.mm?.revert();
    this.revealObserver?.disconnect();
  }
}

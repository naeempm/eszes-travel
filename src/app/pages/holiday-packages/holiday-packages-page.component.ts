import {
  Component,
  ElementRef,
  ViewChild,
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
  Search,
  Check,
  X,
  Calendar,
  Users,
  ShieldCheck,
  Sparkles,
  Send,
} from 'lucide-angular';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { HolidayPackageCardComponent } from '../../components/booking/holiday-package-card/holiday-package-card.component';
import { ModalComponent } from '../../components/common/modal/modal.component';
import {
  TiltedGridHeroComponent,
  TiltedGridImage,
} from '../../components/animations/tilted-grid-hero/tilted-grid-hero.component';
import { MOCK_PACKAGES } from '../../../data/mockData';
import { HolidayPackage, BookingRecord } from '../../../types/travel';
import { TravelBookingService } from '../../services/travel-booking.service';
import { bookingAndPaymentService } from '../../../services/api/travelApiService';

gsap.registerPlugin(Flip);

const HOLIDAY_CYLINDER_IMAGES: TiltedGridImage[] = [
  {
    src: 'https://images.unsplash.com/photo-1527668752968-14dc70a27c95?auto=format&fit=crop&w=900&q=75&fm=webp',
    alt: 'Lake Lucerne & Swiss Alps',
  },
  {
    src: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=900&q=75&fm=webp',
    alt: 'Meghalaya Waterfalls & Misty Canyons',
  },
  {
    src: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=900&q=75&fm=webp',
    alt: 'Kumarakom Heritage Lagoon Kerala',
  },
  {
    src: 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=900&q=75&fm=webp',
    alt: 'Noonu Atoll Overwater Sanctuary',
  },
  {
    src: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=900&q=75&fm=webp',
    alt: 'Alpine Starlight Snow Peaks',
  },
  {
    src: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=75&fm=webp',
    alt: 'Ubud Rice Terraces Bali',
  },
  {
    src: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=900&q=75&fm=webp',
    alt: 'Paris Seine & Eiffel Promenade',
  },
  {
    src: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=75&fm=webp',
    alt: 'Glacier Lake & Pine Valley',
  },
  {
    src: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=900&q=75&fm=webp',
    alt: 'Marina Bay Sands Singapore',
  },
  {
    src: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=900&q=75&fm=webp',
    alt: 'Tropical Lagoon Infinity Deck',
  },
  {
    src: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=900&q=75&fm=webp',
    alt: 'Alleppey Backwater Shikara Cruise',
  },
];

type HolidayRegion = 'All' | 'International' | 'Domestic';

@Component({
  selector: 'app-holiday-packages-page',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    HolidayPackageCardComponent,
    ModalComponent,
    TiltedGridHeroComponent,
  ],
  template: `
    <div #pageScopeRef class="min-h-screen bg-slate-50 pb-20">
      <!-- 3D Curved Cylinder TiltedGridHero Banner -->
      <app-tilted-grid-hero
        [images]="cylinderImages"
        [axis]="54"
        [tileHeight]="32"
        [gap]="8"
        [curve]="65"
        [speed]="4"
        [fade]="12"
        className="h-[540px] sm:h-[600px] w-full bg-slate-950 text-white"
      >
        @if (showHeroNotice()) {
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
            <div class="relative max-w-xl bg-slate-950/80 backdrop-blur-xl p-4 sm:p-5 pr-11 rounded-2xl border border-white/20 shadow-2xl transition-all">
              <button
                type="button"
                (click)="showHeroNotice.set(false)"
                aria-label="Close notification"
                title="Dismiss notification"
                class="absolute top-3.5 right-3.5 w-7 h-7 rounded-full bg-white/10 hover:bg-white/25 border border-white/15 flex items-center justify-center text-slate-200 hover:text-white transition"
              >
                <lucide-icon [img]="XIcon" class="w-4 h-4"></lucide-icon>
              </button>
              <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-500/20 border border-sky-400/30 text-[11px] font-semibold text-sky-300">
                <lucide-icon [img]="SparklesIcon" class="w-3 h-3"></lucide-icon>
                <span>Escorted Group Departures &amp; Bespoke Private Holidays</span>
              </span>
              <h1 class="font-serif text-xl sm:text-2xl font-bold text-white mt-1.5 leading-snug">
                Curated Domestic &amp; International Holiday Packages
              </h1>
              <p class="text-xs text-slate-300 mt-1 leading-relaxed">
                Every Eszes Tours holiday includes verified 4★/5★ stays, transparent inclusions,
                in-house visa processing, and 24/7 tour manager support.
              </p>
            </div>
          </div>
        }
      </app-tilted-grid-hero>

      <!-- Filter Control Bar -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-20">
        <div class="bg-white text-slate-900 rounded-3xl p-5 sm:p-6 shadow-2xl border border-slate-200/90 space-y-4">
          <div class="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div class="inline-flex p-1.5 rounded-2xl bg-slate-100 border border-slate-200/70 self-start relative">
              @for (reg of regions; track reg) {
                <button
                  type="button"
                  (click)="handleRegionFilterSwitch(reg)"
                  [class]="
                    'relative px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ' +
                    (regionFilter() === reg
                      ? 'text-white'
                      : 'text-slate-600 hover:text-slate-900')
                  "
                >
                  @if (regionFilter() === reg) {
                    <span
                      data-flip-id="holiday-region-active-pill"
                      class="gsap-reg-pill absolute inset-0 rounded-xl bg-slate-900 shadow-sm -z-0"
                    ></span>
                  }
                  <span class="relative z-10">
                    {{ reg === 'All' ? 'All Destinations' : reg + ' Tours' }}
                  </span>
                </button>
              }
            </div>

            <div class="relative w-full md:w-80 lg:w-96">
              <lucide-icon [img]="SearchIcon" class="w-4 h-4 text-slate-400 absolute left-3.5 top-3"></lucide-icon>
              <input
                type="text"
                [value]="searchQuery()"
                (input)="searchQuery.set($any($event.target).value)"
                placeholder="Search Switzerland, Kerala, Maldives..."
                class="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:border-brand-600"
              />
            </div>
          </div>

          <div class="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
              <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 shrink-0 mr-1">
                Theme:
              </span>
              @for (cat of categories; track cat) {
                <button
                  type="button"
                  (click)="handleCategoryFilterSwitch(cat)"
                  [class]="
                    'relative px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors ' +
                    (categoryFilter() === cat
                      ? 'text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200')
                  "
                >
                  @if (categoryFilter() === cat) {
                    <span
                      data-flip-id="holiday-cat-active-pill"
                      class="gsap-cat-pill absolute inset-0 rounded-xl bg-brand-600 shadow-md shadow-brand-600/25 -z-0"
                    ></span>
                  }
                  <span class="relative z-10">{{ cat }}</span>
                </button>
              }
            </div>

            <div class="text-xs font-semibold text-slate-500 shrink-0">
              Showing <span class="font-bold text-slate-900">{{ filteredPackages().length }}</span> curated itineraries
            </div>
          </div>
        </div>
      </div>

      <!-- Packages Grid -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          @for (pkg of filteredPackages(); track pkg.id) {
            <app-holiday-package-card
              [pkg]="pkg"
              (viewItinerary)="detailModalPkg.set($event)"
              (bookNow)="bookingPkg.set($event)"
              (enquireNow)="enquirePkg.set($event)"
            ></app-holiday-package-card>
          }
        </div>
      </div>

      <!-- Full Day-by-Day Itinerary Modal -->
      @if (detailModalPkg(); as dPkg) {
        <app-modal
          [isOpen]="true"
          (closed)="closeDetailModal()"
          [title]="dPkg.title"
          [subtitle]="dPkg.duration + ' • ' + dPkg.destination + ' (' + dPkg.groupSize + ')'"
          maxWidth="4xl"
        >
          <div class="space-y-6">
            <img
              [src]="dPkg.image"
              [alt]="dPkg.title"
              class="w-full h-64 object-cover rounded-2xl"
            />

            <div class="p-4 rounded-2xl bg-brand-50/70 border border-brand-200 space-y-2">
              <div class="text-xs font-bold uppercase tracking-wider text-brand-800">
                Signature Experience Highlights
              </div>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                @for (hl of dPkg.highlights; track hl) {
                  <div class="p-3 rounded-xl bg-white border border-brand-100 text-xs font-semibold text-slate-800">
                    ✦ {{ hl }}
                  </div>
                }
              </div>
            </div>

            <div class="space-y-3">
              <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500">
                Comprehensive Day-by-Day Itinerary
              </h4>
              <div class="space-y-3">
                @for (dayItem of dPkg.itinerary; track dayItem.day) {
                  <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <div class="flex items-center gap-2.5">
                        <span class="px-2.5 py-1 rounded-lg bg-brand-600 text-white text-xs font-extrabold">
                          Day {{ dayItem.day }}
                        </span>
                        <h5 class="font-bold text-slate-900 text-sm">{{ dayItem.title }}</h5>
                      </div>
                      <span class="text-[11px] font-semibold text-slate-500">
                        Stay: {{ dayItem.accommodation }}
                      </span>
                    </div>
                    <p class="text-xs text-slate-600 leading-relaxed">{{ dayItem.description }}</p>
                    <div class="flex flex-wrap gap-2 pt-1 text-[11px]">
                      @for (m of dayItem.meals; track m) {
                        <span class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                          🍴 {{ m }}
                        </span>
                      }
                      @for (h of dayItem.highlights; track h) {
                        <span class="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 font-medium">
                          ★ {{ h }}
                        </span>
                      }
                    </div>
                  </div>
                }
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-2">
                <h5 class="text-xs font-bold uppercase tracking-wider text-emerald-900">
                  What’s Included in Your Fare
                </h5>
                <ul class="space-y-1.5 text-xs text-emerald-950">
                  @for (inc of dPkg.inclusions; track inc) {
                    <li class="flex items-start gap-2">
                      <lucide-icon [img]="CheckIcon" class="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"></lucide-icon>
                      <span>{{ inc }}</span>
                    </li>
                  }
                </ul>
              </div>

              <div class="p-4 rounded-2xl bg-rose-50/50 border border-rose-200 space-y-2">
                <h5 class="text-xs font-bold uppercase tracking-wider text-rose-900">
                  Exclusions
                </h5>
                <ul class="space-y-1.5 text-xs text-rose-950">
                  @for (exc of dPkg.exclusions; track exc) {
                    <li class="flex items-start gap-2">
                      <lucide-icon [img]="XIcon" class="w-4 h-4 text-rose-500 shrink-0 mt-0.5"></lucide-icon>
                      <span>{{ exc }}</span>
                    </li>
                  }
                </ul>
              </div>
            </div>

            <div class="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div class="text-xs text-slate-500">All-Inclusive Package Fare</div>
                <div class="text-3xl font-serif font-extrabold text-slate-900">
                  {{ booking.formatPrice(dPkg.price) }}
                  <span class="text-xs font-sans font-normal text-slate-500">/ person</span>
                </div>
              </div>
              <div class="flex items-center gap-3">
                <button
                  type="button"
                  (click)="openEnquireFromDetail(dPkg)"
                  class="px-5 py-3 rounded-xl border border-slate-200 hover:border-brand-600 text-xs font-bold text-slate-800"
                >
                  Customize &amp; Enquire
                </button>
                <button
                  type="button"
                  (click)="openBookFromDetail(dPkg)"
                  class="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-lg shadow-brand-600/20"
                >
                  Book This Holiday Now
                </button>
              </div>
            </div>
          </div>
        </app-modal>
      }

      <!-- Book Holiday Modal -->
      @if (bookingPkg(); as bPkg) {
        <app-modal
          [isOpen]="true"
          (closed)="bookingPkg.set(null)"
          [title]="'Reserve Holiday: ' + bPkg.title"
          [subtitle]="bPkg.duration + ' • Instant PNR & Tour Voucher Confirmation'"
          maxWidth="xl"
        >
          <form (submit)="handleConfirmPackageBooking($event)" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Preferred Departure Date *
                </label>
                <div class="relative">
                  <lucide-icon [img]="CalendarIcon" class="w-4 h-4 text-slate-400 absolute left-3 top-3"></lucide-icon>
                  <input
                    type="date"
                    required
                    [value]="travelDate()"
                    (input)="travelDate.set($any($event.target).value)"
                    class="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
                  />
                </div>
              </div>
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Number of Travelers *
                </label>
                <div class="relative">
                  <lucide-icon [img]="UsersIcon" class="w-4 h-4 text-slate-400 absolute left-3 top-3"></lucide-icon>
                  <select
                    [value]="guestsCount()"
                    (change)="guestsCount.set(+$any($event.target).value)"
                    class="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
                  >
                    @for (n of [1, 2, 3, 4, 5, 6, 8, 10]; track n) {
                      <option [value]="n">{{ n }} {{ n === 1 ? 'Traveler' : 'Travelers' }}</option>
                    }
                  </select>
                </div>
              </div>
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Lead Traveler Name *
                </label>
                <input
                  type="text"
                  required
                  [value]="leadName()"
                  (input)="leadName.set($any($event.target).value)"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
                />
              </div>
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">
                  WhatsApp / Phone *
                </label>
                <input
                  type="tel"
                  required
                  [value]="leadPhone()"
                  (input)="leadPhone.set($any($event.target).value)"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
                />
              </div>
              <div class="sm:col-span-2">
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Dietary / Rooming Preferences
                </label>
                <input
                  type="text"
                  [value]="customNotes()"
                  (input)="customNotes.set($any($event.target).value)"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div class="p-4 rounded-2xl bg-slate-900 text-white flex items-center justify-between">
              <div>
                <div class="text-xs text-slate-400">
                  Total Package Fare ({{ guestsCount() }} Guests)
                </div>
                <div class="text-2xl font-serif font-extrabold text-amber-300">
                  {{ booking.formatPrice(bPkg.price * guestsCount()) }}
                </div>
              </div>
              <button
                type="submit"
                class="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5"
              >
                <lucide-icon [img]="ShieldCheckIcon" class="w-4 h-4"></lucide-icon>
                <span>Confirm Holiday Booking</span>
              </button>
            </div>
          </form>
        </app-modal>
      }

      <!-- Enquire Now Modal -->
      @if (enquirePkg(); as ePkg) {
        <app-modal
          [isOpen]="true"
          (closed)="enquirePkg.set(null)"
          [title]="'Customize Itinerary: ' + ePkg.title"
          subtitle="Request a bespoke day-by-day adjustment or private group quote from our Holiday Desk."
          maxWidth="lg"
        >
          <form (submit)="handleEnquirySubmit($event)" class="space-y-4">
            <div>
              <label class="block text-xs font-bold uppercase text-slate-600 mb-1">
                Your Full Name *
              </label>
              <input
                type="text"
                required
                [value]="leadName()"
                (input)="leadName.set($any($event.target).value)"
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
              />
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  [value]="leadEmail()"
                  (input)="leadEmail.set($any($event.target).value)"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
                />
              </div>
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Mobile / WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  [value]="leadPhone()"
                  (input)="leadPhone.set($any($event.target).value)"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
                />
              </div>
            </div>
            <div>
              <label class="block text-xs font-bold uppercase text-slate-600 mb-1">
                Customization Requirements
              </label>
              <textarea
                rows="3"
                [value]="customNotes()"
                (input)="customNotes.set($any($event.target).value)"
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              ></textarea>
            </div>
            <button
              type="submit"
              class="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center justify-center gap-2"
            >
              <lucide-icon [img]="SendIcon" class="w-4 h-4"></lucide-icon>
              <span>Submit Custom Holiday Request</span>
            </button>
          </form>
        </app-modal>
      }
    </div>
  `,
})
export class HolidayPackagesPageComponent {
  @ViewChild('pageScopeRef', { static: true }) pageScopeRef!: ElementRef<HTMLDivElement>;

  readonly booking = inject(TravelBookingService);
  private readonly router = inject(Router);

  readonly SearchIcon = Search;
  readonly CheckIcon = Check;
  readonly XIcon = X;
  readonly CalendarIcon = Calendar;
  readonly UsersIcon = Users;
  readonly ShieldCheckIcon = ShieldCheck;
  readonly SparklesIcon = Sparkles;
  readonly SendIcon = Send;

  readonly cylinderImages = HOLIDAY_CYLINDER_IMAGES;
  readonly regions: HolidayRegion[] = ['All', 'International', 'Domestic'];
  readonly categories = [
    'All',
    'Group Departure',
    'Honeymoon',
    'Luxury',
    'Family',
    'Adventure',
  ];

  readonly regionFilter = signal<HolidayRegion>('All');
  readonly categoryFilter = signal<string>('All');
  readonly searchQuery = signal('');
  readonly showHeroNotice = signal(true);

  readonly detailModalPkg = signal<HolidayPackage | null>(this.booking.selectedPackage());
  readonly enquirePkg = signal<HolidayPackage | null>(null);
  readonly bookingPkg = signal<HolidayPackage | null>(null);

  readonly travelDate = signal('2026-12-15');
  readonly guestsCount = signal(2);
  readonly leadName = signal(this.booking.user()?.name || 'Mr. Naeem pm');
  readonly leadEmail = signal(this.booking.user()?.email || 'naeem.pm@eszestours.in');
  readonly leadPhone = signal('+91 98470 44210');
  readonly customNotes = signal(
    'Include vegetarian/Indian meals and interconnecting rooms if possible.'
  );

  readonly filteredPackages = computed(() => {
    const reg = this.regionFilter();
    const cat = this.categoryFilter();
    const q = this.searchQuery().trim().toLowerCase();
    return MOCK_PACKAGES.filter((pkg) => {
      if (reg !== 'All' && pkg.region !== reg) return false;
      if (cat !== 'All' && pkg.category !== cat) return false;
      if (
        q &&
        !pkg.title.toLowerCase().includes(q) &&
        !pkg.destination.toLowerCase().includes(q) &&
        !pkg.country.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  });

  constructor(
    @Inject(PLATFORM_ID) private platformId: object,
    private ngZone: NgZone
  ) {}

  handleRegionFilterSwitch(reg: HolidayRegion): void {
    if (!isPlatformBrowser(this.platformId)) {
      this.regionFilter.set(reg);
      return;
    }
    const scope = this.pageScopeRef.nativeElement;
    const state = Flip.getState(scope.querySelectorAll('.gsap-reg-pill, .gsap-pkg-card'));
    this.regionFilter.set(reg);
    this.runFlip(state, '.gsap-reg-pill, .gsap-pkg-card');
  }

  handleCategoryFilterSwitch(cat: string): void {
    if (!isPlatformBrowser(this.platformId)) {
      this.categoryFilter.set(cat);
      return;
    }
    const scope = this.pageScopeRef.nativeElement;
    const state = Flip.getState(scope.querySelectorAll('.gsap-cat-pill, .gsap-pkg-card'));
    this.categoryFilter.set(cat);
    this.runFlip(state, '.gsap-cat-pill, .gsap-pkg-card');
  }

  private runFlip(state: Flip.FlipState, selector: string): void {
    const scope = this.pageScopeRef.nativeElement;
    this.ngZone.runOutsideAngular(() => {
      requestAnimationFrame(() => {
        Flip.from(state, {
          targets: scope.querySelectorAll(selector),
          duration: 0.5,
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
      });
    });
  }

  closeDetailModal(): void {
    this.detailModalPkg.set(null);
    this.booking.setSelectedPackage(null);
  }

  openEnquireFromDetail(p: HolidayPackage): void {
    this.detailModalPkg.set(null);
    this.enquirePkg.set(p);
  }

  openBookFromDetail(p: HolidayPackage): void {
    this.detailModalPkg.set(null);
    this.bookingPkg.set(p);
  }

  handleConfirmPackageBooking(e: Event): void {
    e.preventDefault();
    const pkg = this.bookingPkg();
    if (!pkg) return;

    const pnr = bookingAndPaymentService.generatePnr();
    const guests = this.guestsCount();
    const total = pkg.price * guests;

    const record: BookingRecord = {
      id: `BK-HOL-${Math.floor(1000 + Math.random() * 9000)}`,
      pnr,
      type: 'holiday',
      status: 'Confirmed',
      title: `${pkg.title} (${pkg.duration})`,
      subtitle: `${pkg.destination} • ${pkg.category}`,
      createdAt: new Date().toISOString().slice(0, 10),
      travelDate: this.travelDate(),
      passengersCount: guests,
      primaryPassenger: this.leadName(),
      contactEmail: this.leadEmail(),
      contactPhone: this.leadPhone(),
      totalAmount: total,
      taxesAmount: Math.round(total * 0.08),
      paymentMethod: 'Holiday Tour Deposit / Full Voucher',
      gdsReference: `FT-TOUR-${pnr}`,
      details: {
        tourManager: 'Assigned 7 Days Prior to Departure',
        customNotes: this.customNotes(),
        inclusionsCount: pkg.inclusions.length,
      },
    };

    this.booking.addBooking(record);
    this.bookingPkg.set(null);
    this.detailModalPkg.set(null);
    this.booking.setSelectedPackage(null);
    this.booking.triggerCloudTransition('Generating Holiday Tour Dossier & Vouchers...', () => {
      this.router.navigate(['/dashboard']);
    });
  }

  handleEnquirySubmit(e: Event): void {
    e.preventDefault();
    const pkg = this.enquirePkg();
    if (!pkg) return;
    this.booking.showToast(
      `Custom Proposal Requested for ${pkg.destination}`,
      `Our Senior Holiday Architect will call ${this.leadPhone()} within 2 hours with a tailored quote.`,
      'success'
    );
    this.enquirePkg.set(null);
  }
}

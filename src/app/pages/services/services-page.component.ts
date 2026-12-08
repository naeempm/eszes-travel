import { Component, OnInit, OnDestroy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import {
  LucideAngularModule,
  FileCheck2,
  ShieldCheck,
  Car,
  Compass,
  Ship,
  Sparkles,
  Check,
  Clock,
  HelpCircle,
  Send,
  FileText,
} from 'lucide-angular';
import { TRAVEL_SERVICES } from '../../../data/mockData';
import { TravelServiceItem, BookingRecord } from '../../../types/travel';
import { TravelBookingService } from '../../services/travel-booking.service';
import { bookingAndPaymentService } from '../../../services/api/travelApiService';

const SERVICE_ICONS: Record<TravelServiceItem['slug'], typeof FileCheck2> = {
  visa: FileCheck2,
  insurance: ShieldCheck,
  transfers: Car,
  umrah: Sparkles,
  cruise: Ship,
  'custom-tours': Compass,
};

@Component({
  selector: 'app-services-page',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="min-h-screen bg-slate-50 pb-20">
      <!-- Header Banner -->
      <section class="relative bg-[var(--fc-surface-hover)] text-[var(--fc-ink)] border-b border-[var(--fc-rule)] pt-28 pb-14 overflow-hidden transition-colors duration-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 space-y-6">
          <div class="max-w-3xl space-y-2">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--fc-badge-bg)] border border-[var(--fc-rule)] text-xs font-semibold text-[var(--fc-accent)]">
              <lucide-icon [img]="ShieldCheckIcon" class="w-3.5 h-3.5"></lucide-icon>
              <span>IATA &amp; Consular Accredited Travel Logistics</span>
            </span>
            <h1 class="font-serif text-4xl sm:text-6xl font-bold">
              Visa, Umrah, Cruise &amp; Travel Concierge Services
            </h1>
            <p class="text-sm sm:text-base text-[var(--fc-ink-muted)]">
              Select a specialized division below to inspect documentation checklists, service tiers,
              and submit an online application or booking request.
            </p>
          </div>

          <!-- 6 Service Category Tabs -->
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-2">
            @for (svc of travelServices; track svc.id) {
              <button
                type="button"
                (click)="handleSelectService(svc.slug)"
                [class]="
                  'p-3.5 rounded-2xl text-left border transition flex flex-col justify-between gap-2 ' +
                  (svc.slug === activeSlug()
                    ? 'bg-[var(--fc-accent)] text-[var(--fc-accent-ink)] border-[var(--fc-accent)] shadow-md scale-[1.02]'
                    : 'bg-[var(--fc-surface)] text-[var(--fc-ink)] border-[var(--fc-rule-strong)] hover:bg-[var(--fc-badge-bg)]')
                "
              >
                <lucide-icon
                  [img]="serviceIcons[svc.slug]"
                  [class]="'w-5 h-5 ' + (svc.slug === activeSlug() ? 'text-white' : 'text-[var(--fc-accent)]')"
                ></lucide-icon>
                <div>
                  <div class="text-xs font-extrabold leading-tight">{{ svc.shortTitle }}</div>
                  <div
                    [class]="
                      'text-[10px] mt-0.5 ' +
                      (svc.slug === activeSlug()
                        ? 'text-white/90 font-semibold'
                        : 'text-[var(--fc-ink-muted)]')
                    "
                  >
                    From {{ booking.formatPrice(svc.startingPrice) }}
                  </div>
                </div>
              </button>
            }
          </div>
        </div>
      </section>

      <!-- Active Service Detail & Application Workspace -->
      @if (currentService(); as svc) {
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <!-- Left 7 Columns -->
            <div class="lg:col-span-7 space-y-6">
              <div class="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm">
                <div class="relative h-64">
                  <img
                    [src]="svc.heroImage"
                    [alt]="svc.title"
                    class="w-full h-full object-cover"
                  />
                  <div class="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent"></div>
                  <div class="absolute bottom-5 left-5 right-5 text-white">
                    <div class="flex flex-wrap items-center gap-2 mb-2">
                      <span class="px-3 py-1 rounded-full bg-emerald-500 text-slate-950 text-xs font-extrabold">
                        {{ svc.successRate }}
                      </span>
                      <span class="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold flex items-center gap-1">
                        <lucide-icon [img]="ClockIcon" class="w-3.5 h-3.5"></lucide-icon>
                        {{ svc.processingTime }}
                      </span>
                    </div>
                    <h2 class="font-serif text-3xl font-bold">{{ svc.title }}</h2>
                  </div>
                </div>

                <div class="p-6 space-y-4">
                  <p class="text-sm font-semibold text-brand-700">{{ svc.tagline }}</p>
                  <p class="text-sm text-slate-600 leading-relaxed">{{ svc.description }}</p>

                  <div class="pt-2 space-y-2">
                    <h3 class="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Key Service Advantages
                    </h3>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      @for (feat of svc.features; track feat) {
                        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start gap-2 text-xs text-slate-700 font-medium">
                          <lucide-icon [img]="CheckIcon" class="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"></lucide-icon>
                          <span>{{ feat }}</span>
                        </div>
                      }
                    </div>
                  </div>
                </div>
              </div>

              <!-- Pricing Tiers -->
              <div class="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
                <h3 class="font-serif text-2xl font-bold text-slate-900">
                  Select {{ svc.shortTitle }} Package Tier
                </h3>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                  @for (tier of svc.tiers; track tier.name; let idx = $index) {
                    <div
                      (click)="selectedTierIndex.set(idx)"
                      [class]="
                        'p-4 rounded-2xl border-2 cursor-pointer transition flex flex-col justify-between ' +
                        (selectedTierIndex() === idx
                          ? 'border-brand-600 bg-brand-50/40 shadow-md'
                          : 'border-slate-200 hover:border-brand-300')
                      "
                    >
                      <div class="space-y-2">
                        @if (tier.popular) {
                          <span class="inline-block px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-extrabold uppercase">
                            Most Popular
                          </span>
                        }
                        <h4 class="font-bold text-slate-900 text-sm">{{ tier.name }}</h4>
                        <div class="text-2xl font-serif font-extrabold text-brand-700">
                          {{ booking.formatPrice(tier.price) }}
                        </div>
                        <div class="text-[11px] text-slate-500 font-medium">{{ tier.duration }}</div>
                        <ul class="pt-2 space-y-1 text-xs text-slate-600">
                          @for (f of tier.features; track f) {
                            <li class="flex items-start gap-1.5">
                              <lucide-icon [img]="CheckIcon" class="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5"></lucide-icon>
                              <span>{{ f }}</span>
                            </li>
                          }
                        </ul>
                      </div>

                      <div class="mt-4 pt-2 border-t border-slate-200/70 text-xs font-bold text-brand-700 text-center">
                        {{ selectedTierIndex() === idx ? '✓ Selected for Application' : 'Select Plan' }}
                      </div>
                    </div>
                  }
                </div>
              </div>

              <!-- Required Documents & FAQs -->
              <div class="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-5">
                <div>
                  <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-3">
                    <lucide-icon [img]="FileTextIcon" class="w-4 h-4 text-brand-600"></lucide-icon>
                    Documentation &amp; Eligibility Checklist
                  </h4>
                  <ul class="space-y-2 text-xs text-slate-700">
                    @for (req of svc.requirements; track req) {
                      <li class="p-3 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center gap-2 font-medium">
                        <span class="w-2 h-2 rounded-full bg-brand-600"></span>
                        <span>{{ req }}</span>
                      </li>
                    }
                  </ul>
                </div>

                <div class="pt-4 border-t border-slate-100">
                  <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-3">
                    <lucide-icon [img]="HelpCircleIcon" class="w-4 h-4 text-brand-600"></lucide-icon>
                    Frequently Asked Questions
                  </h4>
                  <div class="space-y-3">
                    @for (faq of svc.faqs; track faq.q) {
                      <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
                        <div class="text-xs font-bold text-slate-900">{{ faq.q }}</div>
                        <p class="text-xs text-slate-600 leading-relaxed">{{ faq.a }}</p>
                      </div>
                    }
                  </div>
                </div>
              </div>
            </div>

            <!-- Right 5 Columns: Sticky Online Application Form -->
            <div class="lg:col-span-5 sticky top-24">
              <form
                (submit)="handleSubmitServiceRequest($event)"
                class="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xl space-y-5"
              >
                <div class="border-b border-slate-100 pb-4">
                  <span class="text-xs font-extrabold uppercase tracking-wider text-brand-600">
                    Online Service Desk &amp; Instant Booking
                  </span>
                  <h3 class="font-serif text-2xl font-bold text-slate-900 mt-0.5">
                    Apply / Enquire: {{ svc.shortTitle }}
                  </h3>
                  <p class="text-xs text-slate-500 mt-0.5">
                    Selected Plan:
                    <strong class="text-slate-800">
                      {{ svc.tiers[selectedTierIndex()].name }}
                    </strong>
                  </p>
                </div>

                <div class="space-y-3.5">
                  <div>
                    <label class="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Primary Applicant Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      [value]="applicantName()"
                      (input)="applicantName.set($any($event.target).value)"
                      class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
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
                        [value]="applicantEmail()"
                        (input)="applicantEmail.set($any($event.target).value)"
                        class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label class="block text-xs font-bold uppercase text-slate-600 mb-1">
                        WhatsApp Number *
                      </label>
                      <input
                        type="tel"
                        required
                        [value]="applicantPhone()"
                        (input)="applicantPhone.set($any($event.target).value)"
                        class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                      />
                    </div>
                  </div>

                  <div>
                    <label class="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Destination Country / Sector *
                    </label>
                    <input
                      type="text"
                      required
                      [value]="destinationCountry()"
                      (input)="destinationCountry.set($any($event.target).value)"
                      class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                    />
                  </div>

                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <label class="block text-xs font-bold uppercase text-slate-600 mb-1">
                        Target Travel Date *
                      </label>
                      <input
                        type="date"
                        required
                        [value]="travelDate()"
                        (input)="travelDate.set($any($event.target).value)"
                        class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label class="block text-xs font-bold uppercase text-slate-600 mb-1">
                        Travelers / Applicants
                      </label>
                      <select
                        [value]="applicantsCount()"
                        (change)="applicantsCount.set(+$any($event.target).value)"
                        class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                      >
                        @for (n of [1, 2, 3, 4, 5, 6, 8, 10]; track n) {
                          <option [value]="n">{{ n }} {{ n === 1 ? 'Person' : 'Persons' }}</option>
                        }
                      </select>
                    </div>
                  </div>

                  <div>
                    <label class="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Specific Instructions / Passport Pickup City
                    </label>
                    <textarea
                      rows="3"
                      [value]="notes()"
                      (input)="notes.set($any($event.target).value)"
                      class="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs"
                    ></textarea>
                  </div>
                </div>

                <div class="p-4 rounded-2xl bg-slate-900 text-white flex items-center justify-between">
                  <div>
                    <div class="text-[11px] text-slate-400">
                      Estimated Total ({{ applicantsCount() }} ×
                      {{ booking.formatPrice(svc.tiers[selectedTierIndex()].price || 49) }})
                    </div>
                    <div class="text-2xl font-serif font-extrabold text-amber-300">
                      {{
                        booking.formatPrice(
                          (svc.tiers[selectedTierIndex()].price || 49) * applicantsCount()
                        )
                      }}
                    </div>
                  </div>
                  <button
                    type="submit"
                    class="px-5 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg"
                  >
                    <lucide-icon [img]="SendIcon" class="w-4 h-4"></lucide-icon>
                    <span>Submit &amp; Book Now</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class ServicesPageComponent implements OnInit, OnDestroy {
  readonly booking = inject(TravelBookingService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly ShieldCheckIcon = ShieldCheck;
  readonly CheckIcon = Check;
  readonly ClockIcon = Clock;
  readonly HelpCircleIcon = HelpCircle;
  readonly SendIcon = Send;
  readonly FileTextIcon = FileText;

  readonly travelServices = TRAVEL_SERVICES;
  readonly serviceIcons = SERVICE_ICONS;

  readonly activeSlug = signal<TravelServiceItem['slug']>('visa');
  readonly selectedTierIndex = signal(0);
  readonly applicantName = signal(this.booking.user()?.name || 'Naeem pm');
  readonly applicantEmail = signal(this.booking.user()?.email || 'naeem.pm@eszestours.in');
  readonly applicantPhone = signal('+91 98470 44210');
  readonly destinationCountry = signal('United Arab Emirates / Schengen');
  readonly travelDate = signal('2026-12-05');
  readonly applicantsCount = signal(2);
  readonly notes = signal('Need priority slot & doorstep document collection in Kochi.');

  readonly currentService = computed(
    () =>
      TRAVEL_SERVICES.find((s) => s.slug === this.activeSlug()) || TRAVEL_SERVICES[0]
  );

  private querySub: Subscription | null = null;

  ngOnInit(): void {
    this.querySub = this.route.queryParamMap.subscribe((params) => {
      const tab = params.get('tab') as TravelServiceItem['slug'] | null;
      if (tab && TRAVEL_SERVICES.some((s) => s.slug === tab)) {
        this.activeSlug.set(tab);
        this.selectedTierIndex.set(0);
      }
    });
  }

  handleSelectService(slug: TravelServiceItem['slug']): void {
    this.activeSlug.set(slug);
    this.selectedTierIndex.set(0);
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab: slug },
      queryParamsHandling: 'merge',
    });
  }

  handleSubmitServiceRequest(e: Event): void {
    e.preventDefault();
    const svc = this.currentService();
    const tier = svc.tiers[this.selectedTierIndex()] || svc.tiers[0];
    const pnr = bookingAndPaymentService.generatePnr();
    const count = this.applicantsCount();
    const total = tier.price * count;

    const newRecord: BookingRecord = {
      id: `BK-SVC-${Math.floor(1000 + Math.random() * 9000)}`,
      pnr,
      type: 'service',
      status: 'Confirmed',
      title: `${svc.shortTitle} — ${tier.name}`,
      subtitle: `${this.destinationCountry()} • ${count} Applicant(s)`,
      createdAt: new Date().toISOString().slice(0, 10),
      travelDate: this.travelDate(),
      passengersCount: count,
      primaryPassenger: this.applicantName(),
      contactEmail: this.applicantEmail(),
      contactPhone: this.applicantPhone(),
      totalAmount: total,
      taxesAmount: Math.round(total * 0.05),
      paymentMethod: 'Service Concierge Retainer',
      gdsReference: `FT-SVC-${pnr}`,
      details: {
        serviceCategory: svc.shortTitle,
        tier: tier.name,
        processingTime: svc.processingTime,
        notes: this.notes(),
      },
    };

    this.booking.addBooking(newRecord);
    this.booking.showToast(
      `${svc.shortTitle} Application Registered (#${pnr})`,
      `Dedicated officer assigned. Track status in your Customer Dashboard.`,
      'success'
    );
    this.booking.triggerCloudTransition(`Filing ${svc.shortTitle} Dossier...`, () => {
      this.router.navigate(['/dashboard']);
    });
  }

  ngOnDestroy(): void {
    this.querySub?.unsubscribe();
  }
}

import { Component, PLATFORM_ID, computed, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { LucideAngularModule, Globe, Briefcase, Shield } from 'lucide-angular';
import {
  CurrencyCode,
  TravelBookingService,
} from '../../../services/travel-booking.service';
import { ValeWaitlistFooterComponent } from '../../ui/vale-waitlist-footer/vale-waitlist-footer.component';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, ValeWaitlistFooterComponent],
  template: `
    <footer class="bg-[var(--fc-surface)] border-t border-[var(--fc-rule)] transition-colors duration-200">
      <div class="bg-[var(--fc-surface-hover)] border-b border-[var(--fc-rule)]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3 text-xs text-[var(--fc-ink-muted)]">
            <span class="font-semibold text-[var(--fc-ink)]">
              Eszes Plaza, MG Road, Kochi
            </span>
            <span class="hidden sm:inline opacity-40">|</span>
            <span class="hidden sm:inline tabular-nums">
              IATA #14-3-88291 · 24/7 Air Desk: +91 484 239 8800
            </span>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <div class="flex items-center gap-1.5 bg-[var(--fc-surface)] px-3 py-1.5 rounded-xl border border-[var(--fc-rule-strong)] text-[var(--fc-ink)]">
              <lucide-icon [img]="GlobeIcon" class="w-3.5 h-3.5 text-[var(--fc-accent)]"></lucide-icon>
              <span class="text-xs text-[var(--fc-ink-muted)] font-medium">Currency:</span>
              <select
                aria-label="Select Currency"
                [value]="booking.currency()"
                (change)="onCurrencyChange($event)"
                class="bg-transparent text-xs font-bold text-[var(--fc-ink)] focus:outline-none cursor-pointer"
              >
                <option value="USD">USD ($)</option>
                <option value="INR">INR (₹)</option>
                <option value="AED">AED</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>

            <button
              type="button"
              (click)="goTo('/dashboard')"
              class="px-3.5 py-1.5 rounded-xl bg-[var(--fc-surface)] hover:bg-[var(--fc-badge-bg)] border border-[var(--fc-rule-strong)] text-xs font-semibold text-[var(--fc-ink)] transition-colors duration-150 flex items-center gap-1.5 cursor-pointer"
            >
              <lucide-icon [img]="BriefcaseIcon" class="w-3.5 h-3.5 text-[var(--fc-accent)]"></lucide-icon>
              <span class="tabular-nums">My Trips ({{ activeTripsCount() }})</span>
            </button>

            <button
              type="button"
              (click)="goTo('/admin')"
              class="px-3.5 py-1.5 rounded-xl bg-[var(--fc-accent)] hover:bg-[var(--fc-accent-hover)] text-[var(--fc-accent-ink)] text-xs font-semibold transition-colors duration-150 flex items-center gap-1.5 cursor-pointer"
            >
              <lucide-icon [img]="ShieldIcon" class="w-3.5 h-3.5"></lucide-icon>
              <span>Backoffice Admin</span>
            </button>
          </div>
        </div>
      </div>

      <app-vale-waitlist-footer
        height="min(740px, 92svh)"
        brand="Eszes Tours"
        headline="First access to private airfares"
        subline="Direct GDS fare drops and seasonal Europe, Maldives & Kerala departures."
        cta="Join the private fare list"
        placeholder="you@example.com"
        submitLabel="Join"
        doneHeadline="You're on the fare list"
        doneLabel="Added"
        contactTitle="Planning a bespoke journey?"
        contactLine="24/7 concierge in Kochi & Dubai for flights, visas, and 5★ stays."
        [links]="footerLinks"
        accentColor="#C84B31"
        accentHoverColor="#B03E26"
        [onJoin]="handleJoin"
      ></app-vale-waitlist-footer>

      <div class="border-t border-[var(--fc-rule)] bg-[var(--fc-surface)]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--fc-ink-muted)]">
          <span>
            © {{ currentYear }} Eszes Tours &amp; Travels Pvt. Ltd. · Kochi, Dubai &amp; London
          </span>
          <div class="flex flex-wrap items-center gap-5">
            <a routerLink="/flights" class="hover:text-[var(--fc-ink)] transition-colors">Flights</a>
            <a routerLink="/hotels" class="hover:text-[var(--fc-ink)] transition-colors">Hotels</a>
            <a routerLink="/holidays" class="hover:text-[var(--fc-ink)] transition-colors">Holidays</a>
            <a routerLink="/services" class="hover:text-[var(--fc-ink)] transition-colors">Visa &amp; Umrah</a>
            <a routerLink="/about" class="hover:text-[var(--fc-ink)] transition-colors">About &amp; Fare Rules</a>
          </div>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  readonly booking = inject(TravelBookingService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  readonly GlobeIcon = Globe;
  readonly BriefcaseIcon = Briefcase;
  readonly ShieldIcon = Shield;
  readonly currentYear = new Date().getFullYear();

  readonly footerLinks: [{ label: string; href: string }, { label: string; href: string }] = [
    { label: 'Explore Flights', href: '/flights' },
    { label: 'Contact Desk', href: '/contact' },
  ];

  readonly activeTripsCount = computed(
    () => this.booking.bookings().filter((b) => b.status !== 'Cancelled').length
  );

  readonly handleJoin = async (email: string) => {
    await new Promise((resolve) => setTimeout(resolve, 650));
    this.booking.showToast(
      'Subscribed to Eszes Travel Dispatch',
      `Private airfare alerts and seasonal Europe/Kerala deals will be sent to ${email}.`,
      'success'
    );
  };

  onCurrencyChange(e: Event): void {
    const val = (e.target as HTMLSelectElement).value as CurrencyCode;
    this.booking.setCurrency(val);
  }

  goTo(path: string): void {
    this.router.navigateByUrl(path);
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}

import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideAngularModule,
  MapPin,
  Phone,
  Mail,
  Send,
  Clock,
} from 'lucide-angular';
import { TravelBookingService } from '../../services/travel-booking.service';

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="min-h-screen bg-slate-50 pb-20">
      <section class="relative bg-[var(--fc-surface-hover)] text-[var(--fc-ink)] border-b border-[var(--fc-rule)] pt-28 pb-16 overflow-hidden transition-colors duration-200">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-20 space-y-3">
          <span class="text-xs font-extrabold uppercase tracking-[0.2em] text-sky-400">
            24/7 Global Support &amp; Branch Network
          </span>
          <h1 class="font-serif text-4xl sm:text-6xl font-bold">
            Connect With Our Travel Architects
          </h1>
          <p class="text-sm sm:text-base text-[var(--fc-ink-muted)] max-w-xl mx-auto">
            Visit our lounges in Kochi, Trivandrum, Thrissur, or Dubai, or reach our 24/7 GDS Air
            Desk anytime.
          </p>
        </div>
      </section>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <!-- Left 7 Columns: Branch Hubs -->
          <div class="lg:col-span-7 space-y-4">
            <h2 class="font-serif text-2xl font-bold text-slate-900">
              Our Regional Hubs &amp; Lounges
            </h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              @for (off of offices; track off.city) {
                <div class="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-2.5 text-xs">
                  <h3 class="font-serif text-xl font-bold text-slate-900">{{ off.city }}</h3>
                  <p class="text-slate-600 flex items-start gap-2">
                    <lucide-icon [img]="MapPinIcon" class="w-4 h-4 text-brand-600 shrink-0 mt-0.5"></lucide-icon>
                    <span>{{ off.address }}</span>
                  </p>
                  <p class="text-slate-800 font-semibold flex items-center gap-2">
                    <lucide-icon [img]="PhoneIcon" class="w-4 h-4 text-brand-600 shrink-0"></lucide-icon>
                    <span>{{ off.phone }}</span>
                  </p>
                  <p class="text-brand-700 font-semibold flex items-center gap-2">
                    <lucide-icon [img]="MailIcon" class="w-4 h-4 text-brand-600 shrink-0"></lucide-icon>
                    <span>{{ off.email }}</span>
                  </p>
                  <p class="text-slate-500 flex items-center gap-2 pt-1 border-t border-slate-100">
                    <lucide-icon [img]="ClockIcon" class="w-3.5 h-3.5 text-emerald-600 shrink-0"></lucide-icon>
                    <span>{{ off.hours }}</span>
                  </p>
                </div>
              }
            </div>
          </div>

          <!-- Right 5 Columns: Direct Contact Form -->
          <div class="lg:col-span-5">
            <form
              (submit)="handleSubmit($event)"
              class="bg-white rounded-3xl border border-slate-200 p-6 shadow-xl space-y-4"
            >
              <h3 class="font-serif text-2xl font-bold text-slate-900">
                Send a Direct Concierge Inquiry
              </h3>
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Your Full Name *
                </label>
                <input
                  type="text"
                  required
                  [value]="name()"
                  (input)="name.set($any($event.target).value)"
                  placeholder="e.g. Dr. Arvind Nair"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                />
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold uppercase text-slate-600 mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    [value]="email()"
                    (input)="email.set($any($event.target).value)"
                    placeholder="you@domain.com"
                    class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                  />
                </div>
                <div>
                  <label class="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Phone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    [value]="phone()"
                    (input)="phone.set($any($event.target).value)"
                    placeholder="+91 98470..."
                    class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                  />
                </div>
              </div>
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Preferred Branch Lounge
                </label>
                <select
                  [value]="hub()"
                  (change)="hub.set($any($event.target).value)"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                >
                  <option>Kochi Corporate HQ (Ernakulam)</option>
                  <option>Trivandrum Regional Hub</option>
                  <option>Thrissur Branch Lounge</option>
                  <option>Dubai Downtown Desk</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold uppercase text-slate-600 mb-1">
                  How Can We Assist Your Journey? *
                </label>
                <textarea
                  rows="4"
                  required
                  [value]="message()"
                  (input)="message.set($any($event.target).value)"
                  placeholder="Share your travel dates, destination ideas, or group size..."
                  class="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                ></textarea>
              </div>
              <button
                type="submit"
                class="w-full py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-brand-600/20"
              >
                <lucide-icon [img]="SendIcon" class="w-4 h-4"></lucide-icon>
                <span>Send Message to Travel Desk</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ContactPageComponent {
  readonly booking = inject(TravelBookingService);

  readonly MapPinIcon = MapPin;
  readonly PhoneIcon = Phone;
  readonly MailIcon = Mail;
  readonly SendIcon = Send;
  readonly ClockIcon = Clock;

  readonly name = signal('');
  readonly email = signal('');
  readonly phone = signal('');
  readonly hub = signal('Kochi Corporate HQ (Ernakulam)');
  readonly message = signal('');

  readonly offices = [
    {
      city: 'Kochi (Corporate HQ)',
      address: 'Eszes Plaza, MG Road, Ravipuram, Ernakulam, Kochi — 682016, Kerala',
      phone: '+91 484 239 8800 / +91 98470 44210',
      email: 'kochi@eszestours.in',
      hours: 'Mon–Sat: 09:00 – 20:00 (24/7 Emergency Ticketing)',
    },
    {
      city: 'Trivandrum Regional Hub',
      address: 'Level 3, Kowdiar Royal Square, Vellayambalam, Thiruvananthapuram — 695003',
      phone: '+91 471 272 4400',
      email: 'trivandrum@eszestours.in',
      hours: 'Mon–Sat: 09:30 – 19:00',
    },
    {
      city: 'Thrissur Branch Office',
      address: 'Swaraj Round North, Opposite Vadakkunnathan Greens, Thrissur — 680001',
      phone: '+91 487 233 9900',
      email: 'thrissur@eszestours.in',
      hours: 'Mon–Sat: 09:30 – 19:00',
    },
    {
      city: 'Dubai International Desk',
      address: 'Suite 1404, Boulevard Plaza Tower 1, Downtown Dubai, UAE',
      phone: '+971 4 552 9910',
      email: 'dubai@eszestours.in',
      hours: 'Daily: 09:00 – 21:00 GST',
    },
  ];

  handleSubmit(e: Event): void {
    e.preventDefault();
    this.booking.showToast(
      'Message Received by Concierge Desk',
      `Our ${this.hub()} travel specialist will contact you shortly.`
    );
    this.name.set('');
    this.email.set('');
    this.phone.set('');
    this.message.set('');
  }
}

import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule,
  ShieldCheck,
  Mail,
  Lock,
  User,
  Phone,
  ArrowRight,
} from 'lucide-angular';
import { ModalComponent } from '../modal/modal.component';
import { TravelBookingService } from '../../../services/travel-booking.service';

@Component({
  selector: 'app-auth-modal',
  standalone: true,
  imports: [FormsModule, LucideAngularModule, ModalComponent],
  template: `
    <app-modal
      [isOpen]="booking.isAuthModalOpen()"
      (closed)="booking.setIsAuthModalOpen(false)"
      [title]="mode() === 'login' ? 'Sign In to Eszes Skywards' : 'Create Traveler Account'"
      subtitle="Access your live GDS PNR bookings, e-tickets, loyalty miles, and saved family passports."
      maxWidth="md"
    >
      <div class="space-y-5">
        <div class="grid grid-cols-2 p-1 rounded-xl bg-slate-100">
          <button
            type="button"
            (click)="mode.set('login')"
            [class]="
              'py-2 rounded-lg text-sm font-semibold transition ' +
              (mode() === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600')
            "
          >
            Member Login
          </button>
          <button
            type="button"
            (click)="mode.set('register')"
            [class]="
              'py-2 rounded-lg text-sm font-semibold transition ' +
              (mode() === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600')
            "
          >
            Register Account
          </button>
        </div>

        <form (ngSubmit)="handleSubmit()" class="space-y-4">
          @if (mode() === 'register') {
            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Full Name (As on Passport)
              </label>
              <div class="relative">
                <lucide-icon [img]="UserIcon" class="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5"></lucide-icon>
                <input
                  type="text"
                  name="fullName"
                  required
                  [(ngModel)]="fullName"
                  class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-600 focus:outline-none text-sm"
                  placeholder="e.g. Rahul Menon"
                />
              </div>
            </div>
            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                WhatsApp / Mobile Number
              </label>
              <div class="relative">
                <lucide-icon [img]="PhoneIcon" class="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5"></lucide-icon>
                <input
                  type="tel"
                  name="phone"
                  required
                  [(ngModel)]="phone"
                  class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-600 focus:outline-none text-sm"
                />
              </div>
            </div>
          }

          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Email Address
            </label>
            <div class="relative">
              <lucide-icon [img]="MailIcon" class="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5"></lucide-icon>
              <input
                type="email"
                name="email"
                required
                [(ngModel)]="email"
                class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-600 focus:outline-none text-sm"
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Password
            </label>
            <div class="relative">
              <lucide-icon [img]="LockIcon" class="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5"></lucide-icon>
              <input
                type="password"
                name="password"
                required
                [(ngModel)]="password"
                class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-brand-600 focus:outline-none text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            class="w-full py-3 px-5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-brand-600/25 transition"
          >
            <span>{{ mode() === 'login' ? 'Sign In & Sync Bookings' : 'Create Skywards Account' }}</span>
            <lucide-icon [img]="ArrowRightIcon" class="w-4 h-4"></lucide-icon>
          </button>
        </form>

        <div class="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200/70 flex items-center gap-3 text-xs text-emerald-800">
          <lucide-icon [img]="ShieldCheckIcon" class="w-5 h-5 text-emerald-600 shrink-0"></lucide-icon>
          <span>
            IATA Accredited Portal (#14-3-88291). Instant PNR lookup and 256-bit encrypted traveler vault.
          </span>
        </div>
      </div>
    </app-modal>
  `,
})
export class AuthModalComponent {
  readonly booking = inject(TravelBookingService);
  readonly mode = signal<'login' | 'register'>('login');

  email = 'naeem.pm@eszestours.in';
  password = '••••••••••••';
  fullName = 'Naeem pm';
  phone = '+91 98470 44210';

  readonly ShieldCheckIcon = ShieldCheck;
  readonly MailIcon = Mail;
  readonly LockIcon = Lock;
  readonly UserIcon = User;
  readonly PhoneIcon = Phone;
  readonly ArrowRightIcon = ArrowRight;

  handleSubmit(): void {
    this.booking.loginUser(
      this.email,
      this.mode() === 'register' ? this.fullName : 'Naeem pm'
    );
  }
}

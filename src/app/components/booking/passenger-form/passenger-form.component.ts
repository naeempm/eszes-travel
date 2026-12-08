import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, UserCheck, Sparkles } from 'lucide-angular';
import { PassengerDetail, SavedPassenger } from '../../../../types/travel';

@Component({
  selector: 'app-passenger-form',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div class="flex items-center gap-2.5">
          <span class="w-8 h-8 rounded-xl bg-brand-600 text-white font-bold text-xs flex items-center justify-center">
            P{{ index + 1 }}
          </span>
          <div>
            <h4 class="font-bold text-slate-900 text-base">
              Passenger {{ index + 1 }} ({{ passenger.type }})
            </h4>
            <p class="text-xs text-slate-500">
              Enter details exactly as printed on the machine-readable passport
            </p>
          </div>
        </div>

        @if (savedPassengers.length > 0) {
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-[11px] font-bold text-slate-400 flex items-center gap-1 mr-1">
              <lucide-icon [img]="SparklesIcon" class="w-3 h-3 text-amber-500"></lucide-icon>
              Quick Fill:
            </span>
            @for (sp of savedPassengers; track sp.id) {
              <button
                type="button"
                (click)="handleSelectSaved(sp)"
                class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 hover:bg-brand-100 text-brand-700 border border-brand-200 text-xs font-semibold transition"
              >
                <lucide-icon [img]="UserCheckIcon" class="w-3.5 h-3.5"></lucide-icon>
                <span>{{ sp.firstName }} {{ sp.lastName }}</span>
              </button>
            }
          </div>
        }
      </div>

      <!-- Form Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Title -->
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Title *
          </label>
          <select
            [value]="passenger.title"
            (change)="updateField('title', $any($event.target).value)"
            class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 focus:outline-none focus:border-brand-600"
          >
            <option value="Mr">Mr</option>
            <option value="Mrs">Mrs</option>
            <option value="Ms">Ms</option>
            <option value="Master">Master</option>
            <option value="Miss">Miss</option>
          </select>
        </div>

        <!-- First Name -->
        <div class="sm:col-span-1 lg:col-span-1">
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            First / Given Name *
          </label>
          <input
            type="text"
            required
            [value]="passenger.firstName"
            (input)="updateField('firstName', $any($event.target).value)"
            placeholder="e.g. Rahul"
            [class]="
              'w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold focus:outline-none ' +
              (errors['firstName']
                ? 'border-rose-500 bg-rose-50/40'
                : 'border-slate-200 bg-slate-50 focus:border-brand-600')
            "
          />
          @if (errors['firstName']) {
            <p class="text-[11px] text-rose-600 mt-1">{{ errors['firstName'] }}</p>
          }
        </div>

        <!-- Last Name -->
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Last / Surname *
          </label>
          <input
            type="text"
            required
            [value]="passenger.lastName"
            (input)="updateField('lastName', $any($event.target).value)"
            placeholder="e.g. Menon"
            [class]="
              'w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold focus:outline-none ' +
              (errors['lastName']
                ? 'border-rose-500 bg-rose-50/40'
                : 'border-slate-200 bg-slate-50 focus:border-brand-600')
            "
          />
          @if (errors['lastName']) {
            <p class="text-[11px] text-rose-600 mt-1">{{ errors['lastName'] }}</p>
          }
        </div>

        <!-- Date of Birth -->
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Date of Birth *
          </label>
          <input
            type="date"
            required
            [value]="passenger.dateOfBirth"
            (input)="updateField('dateOfBirth', $any($event.target).value)"
            class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold focus:outline-none focus:border-brand-600"
          />
        </div>

        <!-- Nationality -->
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Nationality *
          </label>
          <select
            [value]="passenger.nationality"
            (change)="updateField('nationality', $any($event.target).value)"
            class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold focus:outline-none focus:border-brand-600"
          >
            <option value="India">India</option>
            <option value="United Arab Emirates">United Arab Emirates</option>
            <option value="United Kingdom">United Kingdom</option>
            <option value="United States">United States</option>
            <option value="Switzerland">Switzerland</option>
            <option value="Singapore">Singapore</option>
          </select>
        </div>

        <!-- Passport Number -->
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Passport Number *
          </label>
          <input
            type="text"
            required
            [value]="passenger.passportNumber"
            (input)="updateField('passportNumber', $any($event.target).value.toUpperCase())"
            placeholder="e.g. Z4829104"
            [class]="
              'w-full px-3.5 py-2.5 rounded-xl border font-mono text-sm font-bold focus:outline-none ' +
              (errors['passportNumber']
                ? 'border-rose-500 bg-rose-50/40'
                : 'border-slate-200 bg-slate-50 focus:border-brand-600')
            "
          />
          @if (errors['passportNumber']) {
            <p class="text-[11px] text-rose-600 mt-1">{{ errors['passportNumber'] }}</p>
          }
        </div>

        <!-- Passport Expiry -->
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Passport Expiry Date *
          </label>
          <input
            type="date"
            required
            [value]="passenger.passportExpiry"
            (input)="updateField('passportExpiry', $any($event.target).value)"
            class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold focus:outline-none focus:border-brand-600"
          />
        </div>

        <!-- Meal Preference -->
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            In-Flight Meal Request
          </label>
          <select
            [value]="passenger.mealPreference"
            (change)="updateField('mealPreference', $any($event.target).value)"
            class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold focus:outline-none focus:border-brand-600"
          >
            <option value="Asian Vegetarian (AVML)">Asian Vegetarian (AVML)</option>
            <option value="Standard Continental / Non-Veg">Standard Continental / Non-Veg</option>
            <option value="Halal Hot Meal (MOML)">Halal Hot Meal (MOML)</option>
            <option value="Jain Vegetarian (VJML)">Jain Vegetarian (VJML)</option>
            <option value="Child Meal (CHML)">Child Meal (CHML)</option>
          </select>
        </div>
      </div>
    </div>
  `,
})
export class PassengerFormComponent {
  @Input({ required: true }) index = 0;
  @Input({ required: true }) passenger!: PassengerDetail;
  @Input() savedPassengers: SavedPassenger[] = [];
  @Input() errors: Record<string, string> = {};
  @Output() passengerChange = new EventEmitter<PassengerDetail>();

  readonly UserCheckIcon = UserCheck;
  readonly SparklesIcon = Sparkles;

  handleSelectSaved(saved: SavedPassenger): void {
    this.passengerChange.emit({
      ...this.passenger,
      title: saved.title,
      firstName: saved.firstName,
      lastName: saved.lastName,
      dateOfBirth: saved.dateOfBirth,
      nationality: saved.nationality,
      passportNumber: saved.passportNumber,
      passportExpiry: saved.passportExpiry,
      frequentFlyerNumber: saved.frequentFlyer,
    });
  }

  updateField<K extends keyof PassengerDetail>(field: K, value: PassengerDetail[K]): void {
    this.passengerChange.emit({ ...this.passenger, [field]: value });
  }
}

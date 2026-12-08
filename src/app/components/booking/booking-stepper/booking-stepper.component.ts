import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Check } from 'lucide-angular';

export interface StepItem {
  number: number;
  label: string;
  shortLabel: string;
}

export const CHECKOUT_STEPS: StepItem[] = [
  { number: 1, label: 'Select Flight & Fare', shortLabel: 'Flight' },
  { number: 2, label: 'Passenger Information', shortLabel: 'Passengers' },
  { number: 3, label: 'Contact Details', shortLabel: 'Contact' },
  { number: 4, label: 'Add-ons & Extras', shortLabel: 'Add-ons' },
  { number: 5, label: 'Review Itinerary', shortLabel: 'Review' },
  { number: 6, label: 'Secure Payment', shortLabel: 'Payment' },
  { number: 7, label: 'PNR Confirmation', shortLabel: 'Confirmed' },
];

@Component({
  selector: 'app-booking-stepper',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-5 shadow-sm">
      <div class="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
        @for (step of steps; track step.number; let idx = $index) {
          <button
            type="button"
            [disabled]="!isClickable(step.number)"
            (click)="onClickStep(step.number)"
            [class]="
              'flex items-center gap-2.5 shrink-0 text-left transition ' +
              (isClickable(step.number) ? 'cursor-pointer hover:opacity-80' : 'cursor-default')
            "
          >
            <div
              [class]="
                'w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold transition ' +
                (currentStep > step.number
                  ? 'bg-emerald-600 text-white'
                  : currentStep === step.number
                    ? 'bg-brand-600 text-white ring-4 ring-brand-100'
                    : 'bg-slate-100 text-slate-500')
              "
            >
              @if (currentStep > step.number) {
                <lucide-icon [img]="CheckIcon" class="w-4 h-4"></lucide-icon>
              } @else {
                {{ step.number }}
              }
            </div>
            <div>
              <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Step 0{{ step.number }}
              </div>
              <div
                [class]="
                  'text-xs font-bold ' +
                  (currentStep === step.number
                    ? 'text-brand-700'
                    : currentStep > step.number
                      ? 'text-slate-900'
                      : 'text-slate-400')
                "
              >
                <span class="hidden xl:inline">{{ step.label }}</span>
                <span class="xl:hidden">{{ step.shortLabel }}</span>
              </div>
            </div>
          </button>

          @if (idx < steps.length - 1) {
            <div
              [class]="
                'h-0.5 flex-1 min-w-[16px] rounded-full ' +
                (currentStep > step.number ? 'bg-emerald-500' : 'bg-slate-200')
              "
            ></div>
          }
        }
      </div>
    </div>
  `,
})
export class BookingStepperComponent {
  @Input({ required: true }) currentStep = 1;
  @Output() stepClick = new EventEmitter<number>();

  readonly steps = CHECKOUT_STEPS;
  readonly CheckIcon = Check;

  isClickable(stepNumber: number): boolean {
    return stepNumber < this.currentStep && this.currentStep < 7;
  }

  onClickStep(stepNumber: number): void {
    if (this.isClickable(stepNumber)) {
      this.stepClick.emit(stepNumber);
    }
  }
}

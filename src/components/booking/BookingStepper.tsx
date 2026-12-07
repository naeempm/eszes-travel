import React from 'react';
import { Check } from 'lucide-react';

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

interface BookingStepperProps {
  currentStep: number;
  onStepClick?: (step: number) => void;
}

export const BookingStepper: React.FC<BookingStepperProps> = ({
  currentStep,
  onStepClick,
}) => {
  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
        {CHECKOUT_STEPS.map((step, idx) => {
          const isCompleted = currentStep > step.number;
          const isCurrent = currentStep === step.number;
          const isClickable = onStepClick && step.number < currentStep && currentStep < 7;

          return (
            <React.Fragment key={step.number}>
              <button
                type="button"
                disabled={!isClickable}
                onClick={() => isClickable && onStepClick(step.number)}
                className={`flex items-center gap-2.5 shrink-0 text-left transition ${
                  isClickable ? 'cursor-pointer hover:opacity-80' : 'cursor-default'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold transition ${
                    isCompleted
                      ? 'bg-emerald-600 text-white'
                      : isCurrent
                      ? 'bg-brand-600 text-white ring-4 ring-brand-100'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : step.number}
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Step 0{step.number}
                  </div>
                  <div
                    className={`text-xs font-bold ${
                      isCurrent
                        ? 'text-brand-700'
                        : isCompleted
                        ? 'text-slate-900'
                        : 'text-slate-400'
                    }`}
                  >
                    <span className="hidden xl:inline">{step.label}</span>
                    <span className="xl:hidden">{step.shortLabel}</span>
                  </div>
                </div>
              </button>

              {idx < CHECKOUT_STEPS.length - 1 && (
                <div
                  className={`h-0.5 flex-1 min-w-[16px] rounded-full ${
                    currentStep > step.number ? 'bg-emerald-500' : 'bg-slate-200'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

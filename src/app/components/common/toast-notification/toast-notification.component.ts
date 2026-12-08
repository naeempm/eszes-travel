import { Component, inject } from '@angular/core';
import {
  LucideAngularModule,
  CheckCircle2,
  Info,
  AlertTriangle,
  XCircle,
  X,
} from 'lucide-angular';
import {
  ToastMessage,
  TravelBookingService,
} from '../../../services/travel-booking.service';

@Component({
  selector: 'app-toast-notification',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    @if (booking.toasts().length > 0) {
      <div class="fixed bottom-5 right-5 z-[90] flex flex-col gap-3 max-w-md w-full pointer-events-none px-4 sm:px-0">
        @for (toast of booking.toasts(); track toast.id) {
          <div
            class="pointer-events-auto flex items-start gap-3.5 p-4 rounded-2xl bg-slate-900/95 text-white backdrop-blur-xl shadow-2xl border border-white/15 transition-all"
          >
            <div
              [class]="
                'w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ' +
                badgeColor(toast.type)
              "
            >
              <lucide-icon [img]="toastIcon(toast.type)" class="w-4 h-4"></lucide-icon>
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-bold text-white">{{ toast.title }}</p>
              @if (toast.description) {
                <p class="text-xs text-slate-300 mt-0.5 leading-relaxed">
                  {{ toast.description }}
                </p>
              }
            </div>
            <button
              type="button"
              (click)="booking.dismissToast(toast.id)"
              class="text-slate-400 hover:text-white p-1 rounded-lg"
            >
              <lucide-icon [img]="XIcon" class="w-4 h-4"></lucide-icon>
            </button>
          </div>
        }
      </div>
    }
  `,
})
export class ToastNotificationComponent {
  readonly booking = inject(TravelBookingService);
  readonly XIcon = X;

  toastIcon(type: ToastMessage['type']) {
    if (type === 'success') return CheckCircle2;
    if (type === 'warning') return AlertTriangle;
    if (type === 'error') return XCircle;
    return Info;
  }

  badgeColor(type: ToastMessage['type']): string {
    if (type === 'success') return 'bg-emerald-500 text-white';
    if (type === 'warning') return 'bg-amber-500 text-white';
    if (type === 'error') return 'bg-rose-500 text-white';
    return 'bg-brand-600 text-white';
  }
}

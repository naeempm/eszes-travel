import React from 'react';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { useTravelBooking } from '../../context/TravelBookingContext';

export const ToastNotification: React.FC = () => {
  const { toasts, dismissToast } = useTravelBooking();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[90] flex flex-col gap-3 max-w-md w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'warning'
            ? AlertTriangle
            : toast.type === 'error'
            ? XCircle
            : Info;

        const badgeColor =
          toast.type === 'success'
            ? 'bg-emerald-500 text-white'
            : toast.type === 'warning'
            ? 'bg-amber-500 text-white'
            : toast.type === 'error'
            ? 'bg-rose-500 text-white'
            : 'bg-brand-600 text-white';

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3.5 p-4 rounded-2xl bg-slate-900/95 text-white backdrop-blur-xl shadow-2xl border border-white/15 transition-all"
          >
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${badgeColor}`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 hover:text-white p-1 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

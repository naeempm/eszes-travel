import React from 'react';
import { UserCheck, Sparkles } from 'lucide-react';
import { PassengerDetail, SavedPassenger } from '../../types/travel';

interface PassengerFormProps {
  index: number;
  passenger: PassengerDetail;
  savedPassengers: SavedPassenger[];
  onChange: (updated: PassengerDetail) => void;
  errors?: Record<string, string>;
}

export const PassengerForm: React.FC<PassengerFormProps> = ({
  index,
  passenger,
  savedPassengers,
  onChange,
  errors = {},
}) => {
  const handleSelectSaved = (saved: SavedPassenger) => {
    onChange({
      ...passenger,
      title: saved.title,
      firstName: saved.firstName,
      lastName: saved.lastName,
      dateOfBirth: saved.dateOfBirth,
      nationality: saved.nationality,
      passportNumber: saved.passportNumber,
      passportExpiry: saved.passportExpiry,
      frequentFlyerNumber: saved.frequentFlyer,
    });
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-brand-600 text-white font-bold text-xs flex items-center justify-center">
            P{index + 1}
          </span>
          <div>
            <h4 className="font-bold text-slate-900 text-base">
              Passenger {index + 1} ({passenger.type})
            </h4>
            <p className="text-xs text-slate-500">
              Enter details exactly as printed on the machine-readable passport
            </p>
          </div>
        </div>

        {/* One-Click Auto-Fill from Saved Travelers */}
        {savedPassengers.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1 mr-1">
              <Sparkles className="w-3 h-3 text-amber-500" />
              Quick Fill:
            </span>
            {savedPassengers.map((sp) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => handleSelectSaved(sp)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 hover:bg-brand-100 text-brand-700 border border-brand-200 text-xs font-semibold transition"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>
                  {sp.firstName} {sp.lastName}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Form Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Title */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Title *
          </label>
          <select
            value={passenger.title}
            onChange={(e) =>
              onChange({
                ...passenger,
                title: e.target.value as PassengerDetail['title'],
              })
            }
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 focus:outline-none focus:border-brand-600"
          >
            <option value="Mr">Mr</option>
            <option value="Mrs">Mrs</option>
            <option value="Ms">Ms</option>
            <option value="Master">Master</option>
            <option value="Miss">Miss</option>
          </select>
        </div>

        {/* First Name */}
        <div className="sm:col-span-1 lg:col-span-1">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            First / Given Name *
          </label>
          <input
            type="text"
            required
            value={passenger.firstName}
            onChange={(e) => onChange({ ...passenger, firstName: e.target.value })}
            placeholder="e.g. Rahul"
            className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold focus:outline-none ${
              errors.firstName
                ? 'border-rose-500 bg-rose-50/40'
                : 'border-slate-200 bg-slate-50 focus:border-brand-600'
            }`}
          />
          {errors.firstName && (
            <p className="text-[11px] text-rose-600 mt-1">{errors.firstName}</p>
          )}
        </div>

        {/* Last Name */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Last / Surname *
          </label>
          <input
            type="text"
            required
            value={passenger.lastName}
            onChange={(e) => onChange({ ...passenger, lastName: e.target.value })}
            placeholder="e.g. Menon"
            className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold focus:outline-none ${
              errors.lastName
                ? 'border-rose-500 bg-rose-50/40'
                : 'border-slate-200 bg-slate-50 focus:border-brand-600'
            }`}
          />
          {errors.lastName && (
            <p className="text-[11px] text-rose-600 mt-1">{errors.lastName}</p>
          )}
        </div>

        {/* Date of Birth */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Date of Birth *
          </label>
          <input
            type="date"
            required
            value={passenger.dateOfBirth}
            onChange={(e) => onChange({ ...passenger, dateOfBirth: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold focus:outline-none focus:border-brand-600"
          />
        </div>

        {/* Nationality */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Nationality *
          </label>
          <select
            value={passenger.nationality}
            onChange={(e) => onChange({ ...passenger, nationality: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold focus:outline-none focus:border-brand-600"
          >
            <option value="India">India</option>
            <option value="United Arab Emirates">United Arab Emirates</option>
            <option value="United Kingdom">United Kingdom</option>
            <option value="United States">United States</option>
            <option value="Switzerland">Switzerland</option>
            <option value="Singapore">Singapore</option>
          </select>
        </div>

        {/* Passport Number */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Passport Number *
          </label>
          <input
            type="text"
            required
            value={passenger.passportNumber}
            onChange={(e) =>
              onChange({ ...passenger, passportNumber: e.target.value.toUpperCase() })
            }
            placeholder="e.g. Z4829104"
            className={`w-full px-3.5 py-2.5 rounded-xl border font-mono text-sm font-bold focus:outline-none ${
              errors.passportNumber
                ? 'border-rose-500 bg-rose-50/40'
                : 'border-slate-200 bg-slate-50 focus:border-brand-600'
            }`}
          />
          {errors.passportNumber && (
            <p className="text-[11px] text-rose-600 mt-1">{errors.passportNumber}</p>
          )}
        </div>

        {/* Passport Expiry */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Passport Expiry Date *
          </label>
          <input
            type="date"
            required
            value={passenger.passportExpiry}
            onChange={(e) => onChange({ ...passenger, passportExpiry: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold focus:outline-none focus:border-brand-600"
          />
        </div>

        {/* Meal Preference */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            In-Flight Meal Request
          </label>
          <select
            value={passenger.mealPreference}
            onChange={(e) => onChange({ ...passenger, mealPreference: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold focus:outline-none focus:border-brand-600"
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
  );
};

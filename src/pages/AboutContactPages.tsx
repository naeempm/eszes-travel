import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  ShieldCheck,
  Award,
  Globe2,
  Users,
  Send,
  Clock,
} from 'lucide-react';
import { HorizonCloudDivider } from '../components/animations/CloudTransitionOverlay';
import { useTravelBooking } from '../context/TravelBookingContext';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <section className="relative bg-[var(--fc-surface-hover)] text-[var(--fc-ink)] border-b border-[var(--fc-rule)] pt-28 pb-16 overflow-hidden transition-colors duration-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-20 space-y-4">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[var(--fc-badge-bg)] border border-[var(--fc-rule)] text-xs font-semibold text-[var(--fc-accent)]">
            Since 2006 • Kochi • Trivandrum • Thrissur • Dubai • London
          </span>
          <h1 className="font-serif text-4xl sm:text-6xl font-bold">
            Crafting Extraordinary Global Journeys for Over 18 Years
          </h1>
          <p className="text-sm sm:text-base text-[var(--fc-ink-muted)] max-w-2xl mx-auto leading-relaxed">
            Eszes Tours is an IATA-accredited Online Travel Agency and Destination Management
            Company combining human travel artistry with direct multi-GDS booking technology.
          </p>
        </div>
        <div className="absolute bottom-0 inset-x-0 z-10 pointer-events-none">
          <HorizonCloudDivider />
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { icon: Users, value: '250,000+', label: 'Happy Global Travelers' },
            { icon: Globe2, value: '85+ Countries', label: 'Direct Visa & Tour Network' },
            { icon: ShieldCheck, value: '99.2%', label: 'Embassy Visa Approval Rate' },
            { icon: Award, value: '18+ Years', label: 'Aviation & Hospitality Excellence' },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="bg-white rounded-3xl p-6 border border-slate-200 text-center space-y-2 shadow-sm"
              >
                <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto">
                  <Icon className="w-6 h-6" />
                </div>
                <div className="font-serif text-3xl font-extrabold text-slate-900">
                  {stat.value}
                </div>
                <div className="text-xs font-bold text-slate-500">{stat.label}</div>
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-sm">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-brand-600">
              Our Heritage & Vision
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900">
              Born in Kerala, Connected to Every Continent
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Founded in Ernakulam (Kochi) in 2006, Eszes Tours grew from a boutique Kerala
              inbound specialist into a comprehensive global travel house. Unlike aggregator portals
              that leave travelers stranded with automated bots when flights change, every booking on
              our engine is backed by real IATA ticketing officers and destination managers.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              Whether you are issuing an instant Emirates or SWISS ticket at 2:00 AM, reserving an
              overwater lagoon villa in Noonu Atoll, or planning an escorted European alpine rail
              holiday for your family, our platform gives you live supplier inventory with white-glove
              concierge care.
            </p>
          </div>
          <div className="lg:col-span-5">
            <img
              src="https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=900&q=85"
              alt="Fortune Tours Alpine Experience"
              className="w-full h-80 object-cover rounded-2xl shadow-lg"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { showToast } = useTravelBooking();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [hub, setHub] = useState('Kochi Corporate HQ (Ernakulam)');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(
      'Message Received by Concierge Desk',
      `Our ${hub} travel specialist will contact you shortly.`
    );
    setName('');
    setEmail('');
    setPhone('');
    setMessage('');
  };

  const offices = [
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

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <section className="relative bg-[var(--fc-surface-hover)] text-[var(--fc-ink)] border-b border-[var(--fc-rule)] pt-28 pb-16 overflow-hidden transition-colors duration-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-20 space-y-3">
          <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-sky-400">
            24/7 Global Support & Branch Network
          </span>
          <h1 className="font-serif text-4xl sm:text-6xl font-bold">
            Connect With Our Travel Architects
          </h1>
          <p className="text-sm sm:text-base text-[var(--fc-ink-muted)] max-w-xl mx-auto">
            Visit our lounges in Kochi, Trivandrum, Thrissur, or Dubai, or reach our 24/7 GDS Air
            Desk anytime.
          </p>
        </div>
        <div className="absolute bottom-0 inset-x-0 z-10 pointer-events-none">
          <HorizonCloudDivider />
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left 7 Columns: Branch Hubs */}
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-serif text-2xl font-bold text-slate-900">
              Our Regional Hubs & Lounges
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {offices.map((off) => (
                <div
                  key={off.city}
                  className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-2.5 text-xs"
                >
                  <h3 className="font-serif text-xl font-bold text-slate-900">
                    {off.city}
                  </h3>
                  <p className="text-slate-600 flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                    <span>{off.address}</span>
                  </p>
                  <p className="text-slate-800 font-semibold flex items-center gap-2">
                    <Phone className="w-4 h-4 text-brand-600 shrink-0" />
                    <span>{off.phone}</span>
                  </p>
                  <p className="text-brand-700 font-semibold flex items-center gap-2">
                    <Mail className="w-4 h-4 text-brand-600 shrink-0" />
                    <span>{off.email}</span>
                  </p>
                  <p className="text-slate-500 flex items-center gap-2 pt-1 border-t border-slate-100">
                    <Clock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{off.hours}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right 5 Columns: Direct Contact Form */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xl space-y-4"
            >
              <h3 className="font-serif text-2xl font-bold text-slate-900">
                Send a Direct Concierge Inquiry
              </h3>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Your Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Dr. Arvind Nair"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Phone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98470..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Preferred Branch Lounge
                </label>
                <select
                  value={hub}
                  onChange={(e) => setHub(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
                >
                  <option>Kochi Corporate HQ (Ernakulam)</option>
                  <option>Trivandrum Regional Hub</option>
                  <option>Thrissur Branch Lounge</option>
                  <option>Dubai Downtown Desk</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  How Can We Assist Your Journey? *
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your travel dates, destination ideas, or group size..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-brand-600/20"
              >
                <Send className="w-4 h-4" />
                <span>Send Message to Travel Desk</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

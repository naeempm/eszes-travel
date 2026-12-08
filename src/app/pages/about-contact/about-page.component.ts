import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideAngularModule,
  ShieldCheck,
  Award,
  Globe2,
  Users,
} from 'lucide-angular';

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="min-h-screen bg-slate-50 pb-20">
      <section class="relative bg-[var(--fc-surface-hover)] text-[var(--fc-ink)] border-b border-[var(--fc-rule)] pt-28 pb-16 overflow-hidden transition-colors duration-200">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-20 space-y-4">
          <span class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[var(--fc-badge-bg)] border border-[var(--fc-rule)] text-xs font-semibold text-[var(--fc-accent)]">
            Since 2006 • Kochi • Trivandrum • Thrissur • Dubai • London
          </span>
          <h1 class="font-serif text-4xl sm:text-6xl font-bold">
            Crafting Extraordinary Global Journeys for Over 18 Years
          </h1>
          <p class="text-sm sm:text-base text-[var(--fc-ink-muted)] max-w-2xl mx-auto leading-relaxed">
            Eszes Tours is an IATA-accredited Online Travel Agency and Destination Management
            Company combining human travel artistry with direct multi-GDS booking technology.
          </p>
        </div>
      </section>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-12">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
          @for (stat of stats; track stat.label) {
            <div class="bg-white rounded-3xl p-6 border border-slate-200 text-center space-y-2 shadow-sm">
              <div class="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto">
                <lucide-icon [img]="stat.icon" class="w-6 h-6"></lucide-icon>
              </div>
              <div class="font-serif text-3xl font-extrabold text-slate-900">
                {{ stat.value }}
              </div>
              <div class="text-xs font-bold text-slate-500">{{ stat.label }}</div>
            </div>
          }
        </div>

        <div class="bg-white rounded-3xl border border-slate-200 p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-sm">
          <div class="lg:col-span-7 space-y-4">
            <span class="text-xs font-extrabold uppercase tracking-[0.2em] text-brand-600">
              Our Heritage &amp; Vision
            </span>
            <h2 class="font-serif text-3xl sm:text-4xl font-bold text-slate-900">
              Born in Kerala, Connected to Every Continent
            </h2>
            <p class="text-sm text-slate-600 leading-relaxed">
              Founded in Ernakulam (Kochi) in 2006, Eszes Tours grew from a boutique Kerala
              inbound specialist into a comprehensive global travel house. Unlike aggregator portals
              that leave travelers stranded with automated bots when flights change, every booking on
              our engine is backed by real IATA ticketing officers and destination managers.
            </p>
            <p class="text-sm text-slate-600 leading-relaxed">
              Whether you are issuing an instant Emirates or SWISS ticket at 2:00 AM, reserving an
              overwater lagoon villa in Noonu Atoll, or planning an escorted European alpine rail
              holiday for your family, our platform gives you live supplier inventory with white-glove
              concierge care.
            </p>
          </div>
          <div class="lg:col-span-5">
            <img
              src="https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=900&q=75&fm=webp"
              alt="Fortune Tours Alpine Experience"
              class="w-full h-80 object-cover rounded-2xl shadow-lg"
            />
          </div>
        </div>
      </div>
    </div>
  `,
})
export class AboutPageComponent {
  readonly stats = [
    { icon: Users, value: '250,000+', label: 'Happy Global Travelers' },
    { icon: Globe2, value: '85+ Countries', label: 'Direct Visa & Tour Network' },
    { icon: ShieldCheck, value: '99.2%', label: 'Embassy Visa Approval Rate' },
    { icon: Award, value: '18+ Years', label: 'Aviation & Hospitality Excellence' },
  ];
}

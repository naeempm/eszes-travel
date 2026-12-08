import { Component, Input } from '@angular/core';
import {
  LucideAngularModule,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  Sparkles,
} from 'lucide-angular';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <span
      [class]="
        'inline-flex items-center gap-1.5 font-semibold border rounded-full ' +
        badgeStyles +
        ' ' +
        (size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs')
      "
    >
      <lucide-icon [img]="icon" class="w-3.5 h-3.5 shrink-0"></lucide-icon>
      <span>{{ status }}</span>
    </span>
  `,
})
export class StatusBadgeComponent {
  @Input({ required: true }) status = '';
  @Input() size: 'sm' | 'md' = 'md';

  get normalized(): string {
    return this.status.toLowerCase();
  }

  get badgeStyles(): string {
    const n = this.normalized;
    if (n === 'confirmed' || n === 'active' || n === 'completed' || n === 'approved') {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
    if (n === 'upcoming' || n === 'scheduled' || n === 'in progress') {
      return 'bg-sky-50 text-sky-700 border-sky-200';
    }
    if (n === 'pending' || n === 'review') {
      return 'bg-amber-50 text-amber-700 border-amber-200';
    }
    if (n === 'cancelled' || n === 'rejected') {
      return 'bg-rose-50 text-rose-700 border-rose-200';
    }
    return 'bg-slate-100 text-slate-700 border-slate-200';
  }

  get icon() {
    const n = this.normalized;
    if (n === 'confirmed' || n === 'active' || n === 'completed' || n === 'approved') {
      return CheckCircle2;
    }
    if (n === 'upcoming' || n === 'scheduled' || n === 'in progress') {
      return Clock;
    }
    if (n === 'pending' || n === 'review') {
      return AlertCircle;
    }
    if (n === 'cancelled' || n === 'rejected') {
      return XCircle;
    }
    return Sparkles;
  }
}

import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-date-range-picker',
  standalone: true,
  template: `
    <div class="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[var(--fc-rule)] flex-1 min-w-[240px]">
      <label class="block px-5 py-4 bg-transparent hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-pointer">
        <span class="block text-xs font-medium text-[var(--fc-ink-muted)]">
          {{ departureLabel }}
        </span>
        <input
          type="date"
          [value]="departureDate"
          (change)="onDepartureChange($event)"
          class="mt-1.5 w-full bg-transparent font-serif font-bold text-[var(--fc-ink)] text-xl sm:text-2xl tracking-[-0.02em] tabular-nums focus:outline-none cursor-pointer"
        />
        <span class="block text-xs text-[var(--fc-ink-muted)] mt-1">
          Flexible calendar
        </span>
      </label>

      <label
        [class]="
          'block px-5 py-4 transition-colors duration-150 ' +
          (isRoundTrip
            ? 'bg-transparent hover:bg-[var(--fc-surface-hover)] cursor-pointer'
            : 'bg-transparent opacity-45 cursor-not-allowed')
        "
      >
        <span class="block text-xs font-medium text-[var(--fc-ink-muted)]">
          {{ returnLabel }}
        </span>
        <input
          type="date"
          [disabled]="!isRoundTrip"
          [min]="departureDate"
          [value]="returnDate"
          (change)="onReturnChange($event)"
          class="mt-1.5 w-full bg-transparent font-serif font-bold text-[var(--fc-ink)] text-xl sm:text-2xl tracking-[-0.02em] tabular-nums focus:outline-none disabled:cursor-not-allowed"
        />
        <span class="block text-xs text-[var(--fc-ink-muted)] mt-1">
          {{ isRoundTrip ? 'Round-trip return' : 'One-way sector' }}
        </span>
      </label>
    </div>
  `,
})
export class DateRangePickerComponent {
  @Input({ required: true }) departureDate = '';
  @Input({ required: true }) returnDate = '';
  @Input() isRoundTrip = true;
  @Input() departureLabel = 'Departure';
  @Input() returnLabel = 'Return';

  @Output() departureChange = new EventEmitter<string>();
  @Output() returnChange = new EventEmitter<string>();

  onDepartureChange(e: Event): void {
    const nextDep = (e.target as HTMLInputElement).value;
    this.departureChange.emit(nextDep);
    if (this.returnDate && nextDep > this.returnDate) {
      this.returnChange.emit(nextDep);
    }
  }

  onReturnChange(e: Event): void {
    this.returnChange.emit((e.target as HTMLInputElement).value);
  }
}

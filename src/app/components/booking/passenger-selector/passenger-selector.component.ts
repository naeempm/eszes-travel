import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  Output,
  ViewChild,
  signal,
} from '@angular/core';
import { LucideAngularModule, Plus, Minus } from 'lucide-angular';
import { CabinClass, PassengerCounts } from '../../../../types/travel';

@Component({
  selector: 'app-passenger-selector',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div #container class="relative flex-1 min-w-[180px]">
      <button
        type="button"
        (click)="isOpen.set(!isOpen())"
        class="w-full h-full text-left px-5 py-4 bg-transparent hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-pointer"
      >
        <div class="text-xs font-medium text-[var(--fc-ink-muted)]">
          Passengers &amp; cabin
        </div>
        <div class="mt-1.5 font-serif font-bold text-[var(--fc-ink)] text-xl sm:text-2xl tracking-[-0.02em] tabular-nums truncate">
          {{ totalPassengers }} {{ totalPassengers === 1 ? 'passenger' : 'passengers' }}
        </div>
        <div class="text-xs text-[var(--fc-ink-muted)] truncate mt-1">
          {{ cabinClass }}
        </div>
      </button>

      @if (isOpen()) {
        <div class="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-[var(--fc-surface-elevated)] rounded-2xl shadow-[var(--fc-shadow)] border border-[var(--fc-rule-strong)] p-5 z-50 space-y-4 text-[var(--fc-ink)]">
          <div class="space-y-3">
            <!-- Adults -->
            <div class="flex items-center justify-between">
              <div>
                <div class="text-sm font-semibold text-[var(--fc-ink)]">Adults</div>
                <div class="text-xs text-[var(--fc-ink-muted)]">12 years and older</div>
              </div>
              <div class="flex items-center gap-3">
                <button
                  type="button"
                  [disabled]="passengers.adults <= 1"
                  (click)="updateCount('adults', -1)"
                  class="w-8 h-8 rounded-full border border-[var(--fc-rule-strong)] flex items-center justify-center text-[var(--fc-ink)] hover:bg-[var(--fc-surface-hover)] disabled:opacity-30 transition-colors duration-150 cursor-pointer"
                >
                  <lucide-icon [img]="MinusIcon" class="w-3.5 h-3.5"></lucide-icon>
                </button>
                <span class="w-5 text-center font-semibold text-sm text-[var(--fc-ink)] tabular-nums">
                  {{ passengers.adults }}
                </span>
                <button
                  type="button"
                  (click)="updateCount('adults', 1)"
                  class="w-8 h-8 rounded-full border border-[var(--fc-rule-strong)] flex items-center justify-center text-[var(--fc-ink)] hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-pointer"
                >
                  <lucide-icon [img]="PlusIcon" class="w-3.5 h-3.5"></lucide-icon>
                </button>
              </div>
            </div>

            <!-- Children -->
            <div class="flex items-center justify-between pt-2.5 border-t border-[var(--fc-rule)]">
              <div>
                <div class="text-sm font-semibold text-[var(--fc-ink)]">Children</div>
                <div class="text-xs text-[var(--fc-ink-muted)]">2 to 11 years</div>
              </div>
              <div class="flex items-center gap-3">
                <button
                  type="button"
                  [disabled]="passengers.children <= 0"
                  (click)="updateCount('children', -1)"
                  class="w-8 h-8 rounded-full border border-[var(--fc-rule-strong)] flex items-center justify-center text-[var(--fc-ink)] hover:bg-[var(--fc-surface-hover)] disabled:opacity-30 transition-colors duration-150 cursor-pointer"
                >
                  <lucide-icon [img]="MinusIcon" class="w-3.5 h-3.5"></lucide-icon>
                </button>
                <span class="w-5 text-center font-semibold text-sm text-[var(--fc-ink)] tabular-nums">
                  {{ passengers.children }}
                </span>
                <button
                  type="button"
                  (click)="updateCount('children', 1)"
                  class="w-8 h-8 rounded-full border border-[var(--fc-rule-strong)] flex items-center justify-center text-[var(--fc-ink)] hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-pointer"
                >
                  <lucide-icon [img]="PlusIcon" class="w-3.5 h-3.5"></lucide-icon>
                </button>
              </div>
            </div>

            <!-- Infants -->
            <div class="flex items-center justify-between pt-2.5 border-t border-[var(--fc-rule)]">
              <div>
                <div class="text-sm font-semibold text-[var(--fc-ink)]">Infants on lap</div>
                <div class="text-xs text-[var(--fc-ink-muted)]">Under 2 years</div>
              </div>
              <div class="flex items-center gap-3">
                <button
                  type="button"
                  [disabled]="passengers.infants <= 0"
                  (click)="updateCount('infants', -1)"
                  class="w-8 h-8 rounded-full border border-[var(--fc-rule-strong)] flex items-center justify-center text-[var(--fc-ink)] hover:bg-[var(--fc-surface-hover)] disabled:opacity-30 transition-colors duration-150 cursor-pointer"
                >
                  <lucide-icon [img]="MinusIcon" class="w-3.5 h-3.5"></lucide-icon>
                </button>
                <span class="w-5 text-center font-semibold text-sm text-[var(--fc-ink)] tabular-nums">
                  {{ passengers.infants }}
                </span>
                <button
                  type="button"
                  (click)="updateCount('infants', 1)"
                  class="w-8 h-8 rounded-full border border-[var(--fc-rule-strong)] flex items-center justify-center text-[var(--fc-ink)] hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-pointer"
                >
                  <lucide-icon [img]="PlusIcon" class="w-3.5 h-3.5"></lucide-icon>
                </button>
              </div>
            </div>
          </div>

          <div class="pt-3 border-t border-[var(--fc-rule)]">
            <div class="text-xs font-medium text-[var(--fc-ink-muted)] mb-2">
              Cabin class
            </div>
            <div class="grid grid-cols-2 gap-2">
              @for (c of cabinClasses; track c) {
                <button
                  type="button"
                  (click)="cabinChange.emit(c)"
                  [class]="
                    'py-2 px-3 rounded-xl text-xs font-semibold text-left border transition-colors duration-150 cursor-pointer ' +
                    (cabinClass === c
                      ? 'bg-[var(--fc-ink)] text-[var(--fc-surface)] border-[var(--fc-ink)]'
                      : 'bg-transparent text-[var(--fc-ink)] border-[var(--fc-rule)] hover:bg-[var(--fc-surface-hover)]')
                  "
                >
                  {{ c }}
                </button>
              }
            </div>
          </div>

          <button
            type="button"
            (click)="isOpen.set(false)"
            class="w-full py-2.5 rounded-xl bg-[var(--fc-accent)] hover:bg-[var(--fc-accent-hover)] text-[var(--fc-accent-ink)] text-xs font-semibold transition-colors duration-150 cursor-pointer"
          >
            Done
          </button>
        </div>
      }
    </div>
  `,
})
export class PassengerSelectorComponent {
  @Input({ required: true }) passengers: PassengerCounts = { adults: 1, children: 0, infants: 0 };
  @Input({ required: true }) cabinClass: CabinClass = 'Economy';

  @Output() passengersChange = new EventEmitter<PassengerCounts>();
  @Output() cabinChange = new EventEmitter<CabinClass>();

  @ViewChild('container') containerRef?: ElementRef<HTMLDivElement>;

  readonly isOpen = signal(false);
  readonly PlusIcon = Plus;
  readonly MinusIcon = Minus;
  readonly cabinClasses: CabinClass[] = [
    'Economy',
    'Premium Economy',
    'Business',
    'First Class',
  ];

  get totalPassengers(): number {
    return (
      this.passengers.adults +
      this.passengers.children +
      this.passengers.infants
    );
  }

  updateCount(key: keyof PassengerCounts, delta: number): void {
    const next: PassengerCounts = {
      ...this.passengers,
      [key]: this.passengers[key] + delta,
    };
    if (next.adults < 1) next.adults = 1;
    if (next.adults > 9) next.adults = 9;
    if (next.children < 0) next.children = 0;
    if (next.infants < 0) next.infants = 0;
    if (next.infants > next.adults) next.infants = next.adults;
    this.passengersChange.emit(next);
  }

  @HostListener('document:mousedown', ['$event'])
  onDocumentMouseDown(e: MouseEvent): void {
    if (
      this.containerRef &&
      !this.containerRef.nativeElement.contains(e.target as Node)
    ) {
      this.isOpen.set(false);
    }
  }
}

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
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Search } from 'lucide-angular';
import { AIRPORTS } from '../../../../data/mockData';
import { Airport } from '../../../../types/travel';

@Component({
  selector: 'app-airport-autocomplete',
  standalone: true,
  imports: [FormsModule, LucideAngularModule],
  template: `
    <div #container class="relative flex-1 min-w-0">
      <button
        type="button"
        (click)="toggleOpen()"
        class="w-full h-full text-left px-5 py-4 bg-transparent hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-pointer group"
      >
        <div class="text-xs font-medium text-[var(--fc-ink-muted)]">
          {{ label }}
        </div>
        <div class="mt-1.5 flex items-baseline gap-3 min-w-0">
          <span class="font-serif text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[var(--fc-ink)] tabular-nums leading-none shrink-0">
            {{ selectedAirport.code }}
          </span>
          <span class="text-sm sm:text-base font-semibold text-[var(--fc-ink)] truncate">
            {{ selectedAirport.city }}
          </span>
        </div>
        <div class="text-xs text-[var(--fc-ink-muted)] truncate mt-1">
          {{ selectedAirport.name }}, {{ selectedAirport.country }}
        </div>
      </button>

      @if (isOpen()) {
        <div class="absolute left-0 top-full mt-2 w-80 sm:w-96 bg-[var(--fc-surface-elevated)] rounded-2xl shadow-[var(--fc-shadow)] border border-[var(--fc-rule-strong)] z-50 overflow-hidden text-[var(--fc-ink)]">
          <div class="p-3 border-b border-[var(--fc-rule)]">
            <div class="relative">
              <lucide-icon [img]="SearchIcon" class="w-4 h-4 text-[var(--fc-ink-muted)] absolute left-3 top-2.5"></lucide-icon>
              <input
                type="text"
                [(ngModel)]="search"
                placeholder="City, airport, or code (COK, DXB, ZRH)"
                class="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--fc-badge-bg)] border border-[var(--fc-rule)] text-xs text-[var(--fc-ink)] placeholder-[var(--fc-ink-muted)] focus:outline-none focus:border-[var(--fc-accent)]"
              />
            </div>
          </div>

          <div class="max-h-72 overflow-y-auto divide-y divide-[var(--fc-rule)]">
            @for (airport of filteredAirports; track airport.code) {
              <button
                type="button"
                (click)="selectAirport(airport.code)"
                [class]="
                  'w-full px-4 py-3 text-left flex items-center justify-between gap-3 hover:bg-[var(--fc-surface-hover)] transition-colors duration-150 cursor-pointer ' +
                  (airport.code === value ? 'bg-[var(--fc-badge-bg)]' : '')
                "
              >
                <div class="min-w-0">
                  <div class="text-sm font-semibold text-[var(--fc-ink)] truncate">
                    {{ airport.city }},
                    <span class="font-normal text-[var(--fc-ink-muted)]">{{ airport.country }}</span>
                  </div>
                  <div class="text-xs text-[var(--fc-ink-muted)] truncate mt-0.5">
                    {{ airport.name }} ({{ airport.terminal }})
                  </div>
                </div>
                <span class="px-2.5 py-1 rounded-lg bg-[var(--fc-badge-bg)] text-[var(--fc-ink)] font-mono text-xs font-bold shrink-0 border border-[var(--fc-rule)] tabular-nums">
                  {{ airport.code }}
                </span>
              </button>
            } @empty {
              <div class="p-6 text-center text-xs text-[var(--fc-ink-muted)]">
                No matching airports found. Try Dubai, Kochi, London, or Zurich.
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class AirportAutocompleteComponent {
  @Input({ required: true }) label = '';
  @Input({ required: true }) value = 'COK';
  @Input() excludeCode?: string;
  @Output() codeChange = new EventEmitter<string>();

  @ViewChild('container') containerRef?: ElementRef<HTMLDivElement>;

  readonly isOpen = signal(false);
  readonly SearchIcon = Search;
  search = '';

  get selectedAirport(): Airport {
    return AIRPORTS.find((a) => a.code === this.value) || AIRPORTS[0];
  }

  get filteredAirports(): Airport[] {
    const q = this.search.trim().toLowerCase();
    return AIRPORTS.filter((airport) => {
      if (this.excludeCode && airport.code === this.excludeCode) return false;
      if (!q) return true;
      return (
        airport.code.toLowerCase().includes(q) ||
        airport.city.toLowerCase().includes(q) ||
        airport.name.toLowerCase().includes(q) ||
        airport.country.toLowerCase().includes(q)
      );
    });
  }

  toggleOpen(): void {
    this.isOpen.update((v) => !v);
    this.search = '';
  }

  selectAirport(code: string): void {
    this.codeChange.emit(code);
    this.isOpen.set(false);
  }

  @HostListener('document:mousedown', ['$event'])
  onDocumentMouseDown(event: MouseEvent): void {
    if (
      this.containerRef &&
      !this.containerRef.nativeElement.contains(event.target as Node)
    ) {
      this.isOpen.set(false);
    }
  }
}

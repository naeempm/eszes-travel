import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';
import { LucideAngularModule, X } from 'lucide-angular';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    @if (isOpen) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-slate-950/70 backdrop-blur-sm animate-fadeIn"
        role="dialog"
        aria-modal="true"
      >
        <div
          [class]="
            'relative w-full ' +
            widthClass +
            ' bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8'
          "
        >
          <div class="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-100 bg-slate-50/70">
            <div>
              <h3 class="font-serif text-2xl font-bold text-slate-900">{{ title }}</h3>
              @if (subtitle) {
                <p class="text-sm text-slate-500 mt-0.5">{{ subtitle }}</p>
              }
            </div>
            <button
              type="button"
              (click)="closed.emit()"
              class="p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition"
              aria-label="Close modal"
            >
              <lucide-icon [img]="XIcon" class="w-5 h-5"></lucide-icon>
            </button>
          </div>
          <div class="p-6 max-h-[80vh] overflow-y-auto">
            <ng-content></ng-content>
          </div>
        </div>
      </div>
    }
  `,
})
export class ModalComponent {
  @Input() isOpen = false;
  @Input() title = '';
  @Input() subtitle?: string;
  @Input() maxWidth: 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' = '2xl';
  @Output() closed = new EventEmitter<void>();

  readonly XIcon = X;

  get widthClass(): string {
    return {
      md: 'max-w-md',
      lg: 'max-w-lg',
      xl: 'max-w-xl',
      '2xl': 'max-w-2xl',
      '3xl': 'max-w-3xl',
      '4xl': 'max-w-4xl',
    }[this.maxWidth];
  }

  @HostListener('window:keydown.escape')
  onEscape(): void {
    if (this.isOpen) {
      this.closed.emit();
    }
  }
}

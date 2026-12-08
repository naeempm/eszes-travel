import {
  Component,
  Input,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  OnChanges,
  SimpleChanges,
  Inject,
  PLATFORM_ID,
  NgZone,
  signal,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

const SLICES = 16;
const CAMERA = 1.6;
const MAX_WIDTH = 55;

function arc(bend: number): number {
  return (CAMERA - 1 + Math.cos(bend)) / (2 * CAMERA * Math.sin(bend));
}

function measure(
  width: number,
  height: number,
  tile: number,
  aspect: number,
  gap: number,
  bend: number
) {
  const h = Math.min(
    (tile / 100) * height,
    ((MAX_WIDTH / 100) * width) / aspect
  );
  const radius = width * arc(bend);
  if (!(h > 0) || !(radius > 0)) {
    return { columns: 2, sweep: 0, unit: 0, limit: 0 };
  }
  const deg = (rad: number) => (rad * 180) / Math.PI;
  const unit = deg(h / radius);
  const pitch = (aspect + gap / 100) * unit;
  const limit = deg(bend) + (aspect * unit) / 2;
  const columns = Math.min(60, Math.max(2, Math.ceil((2 * limit) / pitch)));
  const round = (n: number) => +n.toFixed(4);
  const sweep = round((columns * pitch) / 2);
  return {
    columns,
    sweep,
    unit: round(unit),
    limit: round(Math.min(sweep, limit)),
  };
}

export interface TiltedGridImage {
  src: string;
  alt?: string;
}

let nextHeroId = 0;

@Component({
  selector: 'app-tilted-grid-hero',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      #containerRef
      [class]="'relative overflow-hidden ' + className"
      style="container-type: size"
    >
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 transition-opacity duration-500"
        [style.opacity]="layout() ? 1 : 0"
        [style.perspective]="perspectiveCss"
        [style.perspective-origin]="'50% ' + axis + '%'"
        [style.mask-image]="maskCss"
        [style.-webkit-mask-image]="maskCss"
      >
        @if (layout(); as l) {
          @for (t of columnIndices(l.columns); track layoutKey() + '-' + t) {
            <div
              [class]="tileClass + ' absolute'"
              [style.left]="'calc(50% - ' + u(aspectRatio / 2) + ')'"
              [style.top]="'calc(' + axis + '% - ' + u(0.5) + ')'"
              [style.width]="u(aspectRatio)"
              [style.height]="u(1)"
              style="transform-style: preserve-3d"
              [style.animation]="activeOrbit() + ' ' + (l.columns * speed) + 's linear ' + (-t * speed) + 's infinite'"
              (animationiteration)="onTileIteration($event, t, l.columns)"
            >
              @for (k of sliceIndices; track k) {
                <div
                  class="absolute top-0 overflow-hidden bg-slate-800"
                  [class.rounded-l-lg]="k === 0"
                  [class.rounded-r-lg]="k === slicesCount - 1"
                  [style.left]="u((aspectRatio - share) / 2)"
                  [style.width]="k === slicesCount - 1 ? u(share) : 'calc(' + u(share) + ' + 1px)'"
                  [style.height]="u(1)"
                  [style.transform]="turn((aspectRatio / 2 - (k + 0.5) * share) * l.unit)"
                >
                  @if (getTileImage(t, l.columns); as img) {
                    <img
                      [src]="img.src"
                      [alt]="k === 0 ? (img.alt ?? '') : ''"
                      draggable="false"
                      class="absolute top-0 max-w-none object-cover"
                      [style.left]="u(-k * share)"
                      [style.width]="u(aspectRatio)"
                      [style.height]="u(1)"
                    />
                  }
                </div>
              }
            </div>
          }
        }
      </div>

      <ng-content></ng-content>
    </div>
  `,
})
export class TiltedGridHeroComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input({ required: true }) images: TiltedGridImage[] = [];
  @Input() speed = 4;
  @Input() tileHeight = 26;
  @Input() aspectRatio = 16 / 9;
  @Input() gap = 6;
  @Input() axis = 56;
  @Input() curve = 80;
  @Input() fade = 12;
  @Input() className = '';

  @ViewChild('containerRef', { static: true }) containerRef!: ElementRef<HTMLDivElement>;

  readonly slicesCount = SLICES;
  readonly sliceIndices = Array.from({ length: SLICES }, (_, k) => k);

  private readonly uid = `h${++nextHeroId}`;
  readonly tileClass = `tgh-t-${this.uid}`;
  private readonly orbitPrefix = `tgh-o-${this.uid}`;

  readonly layout = signal<ReturnType<typeof measure> | null>(null);
  readonly shown = signal<Record<number, number>>({});

  private resizeObserver: ResizeObserver | null = null;
  private styleEl: HTMLStyleElement | null = null;

  constructor(
    @Inject(PLATFORM_ID) private platformId: object,
    private ngZone: NgZone
  ) {}

  get bend(): number {
    return (Math.min(85, Math.max(5, this.curve)) * Math.PI) / 180;
  }

  get r(): number {
    return 100 * arc(this.bend);
  }

  get radius(): string {
    return `${+this.r.toFixed(3)}cqw`;
  }

  get perspectiveCss(): string {
    return `${+(this.r * CAMERA).toFixed(3)}cqw`;
  }

  get maskCss(): string {
    return `linear-gradient(90deg,transparent,#000 ${this.fade}%,#000 ${100 - this.fade}%,transparent)`;
  }

  get share(): number {
    return this.aspectRatio / SLICES;
  }

  layoutKey(): string {
    const l = this.layout() ?? measure(1200, 360, this.tileHeight, this.aspectRatio, this.gap, this.bend);
    return `${l.columns}-${l.sweep}-${l.unit}`;
  }

  activeOrbit(): string {
    const l = this.layout() ?? measure(1200, 360, this.tileHeight, this.aspectRatio, this.gap, this.bend);
    return `${this.orbitPrefix}-${l.columns}`;
  }

  u(n: number): string {
    return `calc(${+n.toFixed(4)} * min(${this.tileHeight}cqh, ${+(MAX_WIDTH / this.aspectRatio).toFixed(4)}cqw))`;
  }

  turn(deg: number): string {
    return `translateZ(${this.radius}) rotateY(${+deg.toFixed(4)}deg) translateZ(-${this.radius})`;
  }

  columnIndices(cols: number): number[] {
    return Array.from({ length: cols }, (_, i) => i);
  }

  getTileImage(t: number, columns: number): TiltedGridImage | undefined {
    if (!this.images.length) return undefined;
    const first = columns - 1 - t;
    const idx = (this.shown()[t] ?? first) % Math.max(this.images.length, 1);
    return this.images[idx];
  }

  onTileIteration(event: AnimationEvent, t: number, columns: number): void {
    const duration = columns * this.speed;
    if (!duration) return;
    const lap = Math.round(event.elapsedTime / duration);
    const first = columns - 1 - t;
    const next = lap * columns + first;
    const prev = this.shown();
    if (prev[t] !== next) {
      this.shown.set({ ...prev, [t]: next });
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (isPlatformBrowser(this.platformId)) {
      if (changes['images']) {
        for (const { src } of this.images) {
          const img = new Image();
          img.src = src;
        }
      }
      if (this.containerRef?.nativeElement) {
        const rect = this.containerRef.nativeElement.getBoundingClientRect();
        this.updateLayout(rect.width, rect.height);
      }
    }
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    for (const { src } of this.images) {
      const img = new Image();
      img.src = src;
    }

    this.styleEl = document.createElement('style');
    document.head.appendChild(this.styleEl);

    const el = this.containerRef.nativeElement;
    const rect = el.getBoundingClientRect();
    this.updateLayout(rect.width, rect.height);

    this.ngZone.runOutsideAngular(() => {
      this.resizeObserver = new ResizeObserver(([entry]) => {
        const { width, height } = entry.contentRect;
        this.ngZone.run(() => this.updateLayout(width, height));
      });
      this.resizeObserver.observe(el);
    });
  }

  private updateLayout(width: number, height: number): void {
    if (!(width > 0) || !(height > 0)) return;
    const next = measure(width, height, this.tileHeight, this.aspectRatio, this.gap, this.bend);
    const prev = this.layout();
    if (
      prev &&
      prev.columns === next.columns &&
      prev.sweep === next.sweep &&
      prev.unit === next.unit
    ) {
      this.syncKeyframes(next);
      return;
    }
    this.shown.set({});
    this.layout.set(next);
    this.syncKeyframes(next);
  }

  private syncKeyframes(l: ReturnType<typeof measure>): void {
    if (!this.styleEl) return;
    const activeOrbit = `${this.orbitPrefix}-${l.columns}`;
    const hide = +(((l.sweep - l.limit) / (2 * l.sweep || 1)) * 100).toFixed(4);
    this.styleEl.textContent =
      `@keyframes ${activeOrbit}{` +
      `from{transform:${this.turn(-l.sweep)}}to{transform:${this.turn(l.sweep)}}` +
      `0%,${hide}%,${100 - hide}%,100%{visibility:hidden}` +
      `${hide + 0.001}%,${100 - hide - 0.001}%{visibility:visible}}` +
      `@media(prefers-reduced-motion:reduce){.${this.tileClass}{animation-play-state:paused}}`;
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    this.styleEl?.remove();
  }
}

import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  NgZone,
  OnChanges,
  OnDestroy,
  Output,
  PLATFORM_ID,
  QueryList,
  SimpleChanges,
  ViewChild,
  ViewChildren,
  ViewEncapsulation,
  inject,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { animate, AnimationPlaybackControls } from 'motion';
import { LucideAngularModule } from 'lucide-angular';

export interface RubberSegmentItem {
  value: string;
  label: string;
  icon?: any;
}

interface SlotBounds {
  l: number;
  r: number;
}

interface DragState {
  id: number;
  x0: number;
  slot: number;
  onThumb: boolean;
  live: boolean;
  offset: number;
  w: number;
  hist: [number, number][];
}

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];
const DILATE = 0.19;
const HANDOFF = 0.15;
const FLICK = 110;
const DEADZONE = 4;
const SLOP = 10;
const RUBBER = 0.55;
const SIZES = {
  sm: { height: 28, font: 12, pad: 10, min: 36 },
  md: { height: 36, font: 13, pad: 14, min: 44 },
  lg: { height: 44, font: 14, pad: 18, min: 48 },
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const rubber = (over: number, dim: number) =>
  (over * dim * RUBBER) / (dim + RUBBER * Math.abs(over));

const project = (v: number, glide: number) => {
  const d = 1 - 0.1 * Math.pow(0.05, glide / 100);
  return ((v / 1000) * d) / (1 - d);
};

const velocityOf = (hist: [number, number][], now: number) => {
  const recent = hist.filter(([t]) => now - t <= 100);
  if (recent.length < 2) return 0;
  const [t0, x0] = recent[0];
  const [t1, x1] = recent[recent.length - 1];
  return t1 - t0 >= 8 ? ((x1 - x0) / (t1 - t0)) * 1000 : 0;
};

const nearestSlot = (slots: SlotBounds[], x: number) => {
  let best = 0;
  for (let i = 1; i < slots.length; i++) {
    if (
      Math.abs((slots[i].l + slots[i].r) / 2 - x) <
      Math.abs((slots[best].l + slots[best].r) / 2 - x)
    ) {
      best = i;
    }
  }
  return best;
};

@Component({
  selector: 'app-rubber-segment',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div
      #trackEl
      role="radiogroup"
      [attr.aria-label]="ariaLabel"
      [attr.aria-disabled]="disabled ? 'true' : null"
      [attr.data-equal]="equalSlots ? '' : null"
      [attr.data-draggable]="draggable && !disabled ? '' : null"
      [class]="'rubber-segment' + (extraClass ? ' ' + extraClass : '')"
      [style.--rs-track]="trackColor"
      [style.--rs-thumb]="thumbColor"
      [style.--rs-ink]="textColor"
      [style.--rs-ink-active]="activeTextColor"
      [style.--rs-radius.px]="radius"
      [style.--rs-inset.px]="inset"
      [style.--rs-thumb-radius.px]="thumbRadius"
      [style.--rs-h.px]="preset.height"
      [style.--rs-font.px]="preset.font"
      [style.--rs-pad.px]="preset.pad"
      [style.--rs-min.px]="preset.min"
      (pointermove)="handlePointerMove($event)"
      (pointerup)="handlePointerUp($event)"
      (pointercancel)="handlePointerCancel($event)"
      (lostpointercapture)="handlePointerCancel($event)"
    >
      @for (item of normalizedItems; track item.value; let i = $index) {
        <button
          #itemBtn
          type="button"
          role="radio"
          [attr.aria-checked]="i === activeIndex"
          [tabIndex]="i === activeIndex ? 0 : -1"
          [disabled]="disabled"
          class="rubber-segment__item"
          (pointerdown)="handlePointerDown($event, i)"
          (keydown)="handleKeyDown($event)"
        >
          @if (item.icon) {
            <lucide-icon [img]="item.icon" class="w-3.5 h-3.5 shrink-0"></lucide-icon>
          }
          <span>{{ item.label }}</span>
        </button>
      }
      <div #thumbEl class="rubber-segment__thumb" aria-hidden="true">
        @for (item of normalizedItems; track item.value) {
          <span class="rubber-segment__item rubber-segment__copy">
            @if (item.icon) {
              <lucide-icon [img]="item.icon" class="w-3.5 h-3.5 shrink-0"></lucide-icon>
            }
            <span>{{ item.label }}</span>
          </span>
        }
      </div>
    </div>
  `,
  styleUrls: ['./rubber-segment.component.css'],
  encapsulation: ViewEncapsulation.None,
})
export class RubberSegmentComponent
  implements AfterViewInit, OnChanges, OnDestroy
{
  private readonly platformId = inject(PLATFORM_ID);
  private readonly ngZone = inject(NgZone);

  @Input({ required: true }) items: (string | RubberSegmentItem)[] = [];
  @Input() value?: string;
  @Input() defaultValue?: string;
  @Input() trackColor = '#27272a';
  @Input() thumbColor = '#fafafa';
  @Input() textColor = '#fafafa';
  @Input() activeTextColor = '#18181b';
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() radius = 10;
  @Input() inset = 3;
  @Input() equalSlots = true;
  @Input() stretch = 100;
  @Input() squash = 3;
  @Input() speed = 1;
  @Input() glide = 75;
  @Input() draggable = true;
  @Input() disabled = false;
  @Input() extraClass = '';
  @Input() ariaLabel = 'Segmented control';

  @Output() valueChange = new EventEmitter<{ value: string; index: number }>();

  @ViewChild('trackEl', { static: true }) trackRef!: ElementRef<HTMLDivElement>;
  @ViewChild('thumbEl', { static: true }) thumbRef!: ElementRef<HTMLDivElement>;
  @ViewChildren('itemBtn') itemBtns!: QueryList<ElementRef<HTMLButtonElement>>;

  private innerValue = '';
  private slots: SlotBounds[] = [];
  private box: DOMRect | null = null;
  private committed = 0;
  private handoffTimer?: number;
  private drag: DragState | null = null;
  private gen = 0;
  private edgeL = 0;
  private edgeR = 0;
  private innerW = 0;
  private animL?: AnimationPlaybackControls;
  private animR?: AnimationPlaybackControls;
  private resizeObserver?: ResizeObserver;
  private reducedMotion = false;

  get normalizedItems(): RubberSegmentItem[] {
    return this.items.map((item) =>
      typeof item === 'string' ? { value: item, label: item } : item
    );
  }

  get currentValue(): string {
    return this.value !== undefined
      ? this.value
      : this.innerValue || this.defaultValue || this.normalizedItems[0]?.value || '';
  }

  get activeIndex(): number {
    return Math.max(
      0,
      this.normalizedItems.findIndex((i) => i.value === this.currentValue)
    );
  }

  get thumbRadius(): number {
    return Math.max(0, this.radius - this.inset);
  }

  get preset() {
    return SIZES[this.size] || SIZES.md;
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    this.committed = this.activeIndex;

    this.ngZone.runOutsideAngular(() => {
      this.measure();
      this.resizeObserver = new ResizeObserver(() => this.measure());
      this.resizeObserver.observe(this.trackRef.nativeElement);
      if (document.fonts) {
        document.fonts.ready.then(() => this.measure());
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!isPlatformBrowser(this.platformId) || !this.trackRef) return;
    if (changes['items'] || changes['size'] || changes['inset'] || changes['equalSlots']) {
      setTimeout(() => this.measure(), 0);
    }
    if (changes['value'] && !this.drag) {
      const idx = this.activeIndex;
      if (idx !== this.committed) {
        const from = this.committed;
        this.committed = idx;
        if (this.slots[from] && this.slots[idx] && !this.reducedMotion) {
          this.ngZone.runOutsideAngular(() => this.travel(from, idx));
        } else {
          this.jumpTo(idx);
        }
      }
    }
  }

  ngOnDestroy(): void {
    if (this.handoffTimer) clearTimeout(this.handoffTimer);
    this.animL?.stop();
    this.animR?.stop();
    this.resizeObserver?.disconnect();
  }

  private t(seconds: number): number {
    return seconds / this.speed;
  }

  private applyClip(): void {
    const el = this.thumbRef?.nativeElement;
    if (!el) return;
    const right = Math.max(0, this.innerW - this.edgeR);
    const left = Math.max(0, this.edgeL);
    el.style.clipPath = `inset(0 ${right}px 0 ${left}px round ${this.thumbRadius}px)`;
  }

  private jumpTo(i: number): void {
    const s = this.slots[i];
    if (!s) return;
    if (this.handoffTimer) clearTimeout(this.handoffTimer);
    this.animL?.stop();
    this.animR?.stop();
    this.gen += 1;
    this.edgeL = s.l;
    this.edgeR = s.r;
    this.applyClip();
  }

  private measure(): void {
    const track = this.trackRef?.nativeElement;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    this.box = rect;
    const btns = this.itemBtns?.toArray() || [];
    this.slots = this.normalizedItems.map((_, i) => {
      const el = btns[i]?.nativeElement;
      if (!el) return { l: 0, r: 0 };
      const r = el.getBoundingClientRect();
      return {
        l: r.left - rect.left - this.inset,
        r: r.right - rect.left - this.inset,
      };
    });
    this.innerW = rect.width - this.inset * 2;
    this.jumpTo(this.committed);
  }

  private commit(i: number): void {
    this.committed = i;
    const target = this.normalizedItems[i];
    if (!target) return;
    if (i === this.activeIndex) return;
    this.ngZone.run(() => {
      if (this.value === undefined) this.innerValue = target.value;
      this.valueChange.emit({ value: target.value, index: i });
    });
  }

  private animateEdge(
    which: 'l' | 'r',
    to: number,
    options: { duration: number; ease?: [number, number, number, number]; type?: 'spring'; bounce?: number }
  ): Promise<void> {
    const from = which === 'l' ? this.edgeL : this.edgeR;
    if (which === 'l') this.animL?.stop();
    else this.animR?.stop();

    const ctrl = animate(from, to, {
      ...options,
      onUpdate: (latest: number) => {
        if (which === 'l') this.edgeL = latest;
        else this.edgeR = latest;
        this.applyClip();
      },
    } as any);

    if (which === 'l') this.animL = ctrl;
    else this.animR = ctrl;

    return ctrl.finished as Promise<void>;
  }

  private land(to: number, flick: boolean, withSquash: boolean): void {
    const b = this.slots[to];
    if (!b) return;
    const g = ++this.gen;
    const dir =
      Math.sign((b.l + b.r) / 2 - (this.edgeL + this.edgeR) / 2) || 1;
    const lead: 'l' | 'r' = dir > 0 ? 'r' : 'l';
    const leadTo = dir > 0 ? b.r : b.l;
    const trail: 'l' | 'r' = dir > 0 ? 'l' : 'r';
    const trailTo = dir > 0 ? b.l : b.r;

    this.animateEdge(lead, leadTo, {
      type: 'spring',
      bounce: flick ? 0.2 : 0,
      duration: this.t(flick ? 0.4 : 0.3),
    });

    if (!withSquash || this.squash <= 0) {
      this.animateEdge(trail, trailTo, {
        type: 'spring',
        bounce: 0,
        duration: this.t(0.3),
      });
      return;
    }

    this.animateEdge(trail, trailTo + dir * this.squash, {
      type: 'spring',
      bounce: 0,
      duration: this.t(0.3),
    }).then(() => {
      if (this.gen === g) {
        this.animateEdge(trail, trailTo, {
          type: 'spring',
          bounce: 0,
          duration: this.t(0.16),
        });
      }
    });
  }

  private travel(from: number, to: number): void {
    const a = this.slots[from];
    const b = this.slots[to];
    if (!a || !b) return;
    if (this.handoffTimer) clearTimeout(this.handoffTimer);
    this.gen += 1;
    if (this.reducedMotion) {
      this.jumpTo(to);
      return;
    }
    const u = this.stretch / 100;
    const dur = this.t(DILATE);
    this.animateEdge('l', b.l + (Math.min(a.l, b.l) - b.l) * u, {
      duration: dur,
      ease: EASE_OUT,
    });
    this.animateEdge('r', b.r + (Math.max(a.r, b.r) - b.r) * u, {
      duration: dur,
      ease: EASE_OUT,
    });
    this.handoffTimer = window.setTimeout(
      () => this.land(to, false, true),
      this.t(HANDOFF) * 1000
    );
  }

  private localX(e: PointerEvent): number {
    return e.clientX - (this.box ? this.box.left : 0) - this.inset;
  }

  handlePointerDown(e: PointerEvent, i: number): void {
    if (this.disabled || this.drag || e.button !== 0) return;
    this.box = this.trackRef.nativeElement.getBoundingClientRect();
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {}
    const x = this.localX(e);
    const onThumb = this.draggable && x >= this.edgeL && x <= this.edgeR;
    this.drag = {
      id: e.pointerId,
      x0: x,
      slot: i,
      onThumb,
      live: false,
      offset: 0,
      w: 0,
      hist: [[e.timeStamp, x]],
    };
    if (onThumb) {
      if (this.handoffTimer) clearTimeout(this.handoffTimer);
      this.gen += 1;
      this.animL?.stop();
      this.animR?.stop();
    } else if (!this.reducedMotion) {
      (e.currentTarget as HTMLElement).dataset['pressed'] = '';
    }
  }

  handlePointerMove(e: PointerEvent): void {
    const d = this.drag;
    if (!d || e.pointerId !== d.id || !d.onThumb) return;
    const x = this.localX(e);
    d.hist.push([e.timeStamp, x]);
    if (d.hist.length > 8) d.hist.shift();
    if (!d.live) {
      if (Math.abs(x - d.x0) < DEADZONE) return;
      d.live = true;
      d.offset = x - this.edgeL;
      d.w = this.edgeR - this.edgeL;
      this.trackRef.nativeElement.dataset['held'] = '';
    }
    const width = this.innerW;
    const l = x - d.offset;
    const maxL = width - d.w;
    if (this.reducedMotion) {
      const c = clamp(l, 0, maxL);
      this.edgeL = c;
      this.edgeR = c + d.w;
    } else if (l < 0) {
      this.edgeL = 0;
      this.edgeR = d.w - rubber(-l, d.w);
    } else if (l > maxL) {
      this.edgeR = width;
      this.edgeL = maxL + rubber(l - maxL, d.w);
    } else {
      this.edgeL = l;
      this.edgeR = l + d.w;
    }
    this.applyClip();
  }

  private release(): DragState | null {
    const d = this.drag;
    this.drag = null;
    delete this.trackRef.nativeElement.dataset['held'];
    if (d) {
      const el = this.itemBtns?.toArray()[d.slot]?.nativeElement;
      if (el) delete el.dataset['pressed'];
    }
    return d;
  }

  handlePointerUp(e: PointerEvent): void {
    const d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    this.release();
    const x = this.localX(e);
    if (!d.live) {
      if (Math.abs(x - d.x0) <= SLOP && d.slot !== this.committed) {
        const from = this.committed;
        this.commit(d.slot);
        this.ngZone.runOutsideAngular(() => this.travel(from, d.slot));
      }
      return;
    }
    const v = velocityOf(d.hist, e.timeStamp);
    const flick = Math.abs(v) > FLICK;
    let to = nearestSlot(
      this.slots,
      (this.edgeL + this.edgeR) / 2 + project(v, this.glide)
    );
    if (flick && to === this.committed) {
      to = clamp(to + Math.sign(v), 0, this.normalizedItems.length - 1);
    }
    this.commit(to);
    if (this.reducedMotion) this.jumpTo(to);
    else this.ngZone.runOutsideAngular(() => this.land(to, flick, flick));
  }

  handlePointerCancel(e: PointerEvent): void {
    const d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    this.release();
    if (!d.live) return;
    if (this.reducedMotion) this.jumpTo(this.committed);
    else this.ngZone.runOutsideAngular(() => this.land(this.committed, false, false));
  }

  handleKeyDown(e: KeyboardEvent): void {
    if (this.disabled) return;
    const last = this.normalizedItems.length - 1;
    let next: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown')
      next = Math.min(last, this.activeIndex + 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp')
      next = Math.max(0, this.activeIndex - 1);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = last;
    if (next === null) return;
    e.preventDefault();
    if (next === this.activeIndex) return;
    const from = this.committed;
    this.commit(next);
    if (this.reducedMotion) this.jumpTo(next);
    else this.ngZone.runOutsideAngular(() => this.travel(from, next!));
    this.itemBtns?.toArray()[next]?.nativeElement?.focus();
  }
}

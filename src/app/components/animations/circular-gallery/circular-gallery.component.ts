import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  inject,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface GalleryItem {
  common: string;
  binomial: string;
  photo: {
    url: string;
    text: string;
    pos?: string;
    by: string;
  };
}

@Component({
  selector: 'app-circular-gallery',
  standalone: true,
  template: `
    <div
      role="region"
      aria-label="Circular 3D Gallery"
      class="relative w-full h-full flex items-center justify-center"
      style="perspective: 2000px"
      (wheel)="onWheel($event)"
    >
      <div
        #ringEl
        class="relative w-full h-full"
        style="transform-style: preserve-3d"
      >
        @for (item of items; track item.photo.url + $index; let i = $index) {
          <div
            role="group"
            [attr.aria-label]="item.common"
            class="absolute w-[300px] h-[400px]"
            [style.transform]="'rotateY(' + i * anglePerItem + 'deg) translateZ(' + radius + 'px)'"
            style="left: 50%; top: 50%; margin-left: -150px; margin-top: -200px; transition: opacity 0.3s linear"
          >
            <div class="relative w-full h-full rounded-lg shadow-2xl overflow-hidden group border border-white/20 bg-slate-900/70 backdrop-blur-lg">
              <img
                [src]="item.photo.url"
                [alt]="item.photo.text"
                class="absolute inset-0 w-full h-full object-cover"
                [style.objectPosition]="item.photo.pos || 'center'"
              />
              <div class="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black/80 to-transparent text-white">
                <h2 class="text-xl font-bold">{{ item.common }}</h2>
                <em class="text-sm italic opacity-80">{{ item.binomial }}</em>
                <p class="text-xs mt-2 opacity-70">Photo by: {{ item.photo.by }}</p>
              </div>
            </div>
          </div>
        }
      </div>
    </div>
  `,
})
export class CircularGalleryComponent implements AfterViewInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly ngZone = inject(NgZone);

  @Input({ required: true }) items: GalleryItem[] = [];
  @Input() radius = 600;
  @Input() autoRotateSpeed = 0.12;

  @ViewChild('ringEl', { static: true }) ringRef!: ElementRef<HTMLDivElement>;

  private rotation = 0;
  private isScrolling = false;
  private scrollTimer?: number;
  private raf = 0;

  get anglePerItem(): number {
    return this.items.length > 0 ? 360 / this.items.length : 60;
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.ngZone.runOutsideAngular(() => {
      const loop = () => {
        if (!this.isScrolling) {
          this.rotation += this.autoRotateSpeed;
          this.ringRef.nativeElement.style.transform = `rotateY(${this.rotation}deg)`;
        }
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    });
  }

  ngOnDestroy(): void {
    if (this.raf) cancelAnimationFrame(this.raf);
    if (this.scrollTimer) clearTimeout(this.scrollTimer);
  }

  onWheel(e: WheelEvent): void {
    this.isScrolling = true;
    if (this.scrollTimer) clearTimeout(this.scrollTimer);
    this.rotation += e.deltaY * 0.12;
    this.ringRef.nativeElement.style.transform = `rotateY(${this.rotation}deg)`;
    this.scrollTimer = window.setTimeout(() => {
      this.isScrolling = false;
    }, 150);
  }
}

import {
  Component,
  Input,
  Output,
  EventEmitter,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  Inject,
  PLATFORM_ID,
  NgZone,
  inject,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { LucideAngularModule, ArrowUpRight, Plane } from 'lucide-angular';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TravelBookingService } from '../../../services/travel-booking.service';

gsap.registerPlugin(ScrollTrigger);

export interface DestinationItem {
  id: string;
  city: string;
  country: string;
  tagline: string;
  image: string;
  flightCode: string;
  startingFare: number;
  packagesCount: number;
  spanWide?: boolean;
  region?: 'Europe' | 'Middle East' | 'Indian Ocean' | 'India';
}

@Component({
  selector: 'app-destination-card',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  host: {
    class: 'block',
    '[class.md:col-span-2]': 'item.spanWide',
  },
  template: `
    <div
      #cardRef
      [attr.data-flip-id]="item.id"
      (click)="selectDestination.emit(item)"
      (mousemove)="handlePointerMove($event)"
      (mouseleave)="handlePointerLeave()"
      class="gsap-dest-card group relative rounded-3xl overflow-hidden cursor-pointer min-h-[320px] h-full shadow-lg hover:shadow-[0_24px_50px_-12px_rgba(14,165,233,0.25)] border border-slate-900/10 dark:border-white/10 transition-shadow duration-500 will-change-transform"
    >
      <img
        #imgRef
        [src]="item.image"
        [alt]="item.city"
        class="absolute inset-0 w-full h-full object-cover will-change-transform"
      />
      <div class="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/40 to-transparent"></div>

      <!-- Top Badges -->
      <div class="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
        <span class="px-3.5 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm">
          <lucide-icon [img]="PlaneIcon" class="w-3.5 h-3.5 text-sky-300"></lucide-icon>
          <span>{{ item.flightCode }}</span>
        </span>
        <span class="px-3.5 py-1.5 rounded-full bg-amber-400/90 text-slate-950 text-xs font-extrabold shadow-sm">
          {{ item.packagesCount }} Curated Tours
        </span>
      </div>

      <!-- Bottom Details -->
      <div class="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white">
        <div>
          <p class="text-[11px] uppercase tracking-[0.22em] text-sky-300 font-extrabold">
            {{ item.country }}
          </p>
          <h3 class="font-serif text-3xl sm:text-4xl font-bold mt-0.5 tracking-tight">
            {{ item.city }}
          </h3>
          <p class="text-xs text-slate-300 mt-1 max-w-md line-clamp-2 leading-relaxed">
            {{ item.tagline }}
          </p>
        </div>

        <div class="text-right shrink-0">
          <div class="text-[10px] uppercase tracking-wider text-slate-300">Flights &amp; Stays from</div>
          <div class="text-2xl font-serif font-extrabold text-white tabular-nums tracking-tight">
            {{ booking.formatPrice(item.startingFare) }}
          </div>
          <div class="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-sky-300 group-hover:translate-x-1 transition-transform">
            <span>Explore 360°</span>
            <lucide-icon [img]="ArrowUpRightIcon" class="w-4 h-4"></lucide-icon>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DestinationCardComponent implements AfterViewInit, OnDestroy {
  @Input({ required: true }) item!: DestinationItem;
  @Output() selectDestination = new EventEmitter<DestinationItem>();

  @ViewChild('cardRef', { static: true }) cardRef!: ElementRef<HTMLDivElement>;
  @ViewChild('imgRef', { static: true }) imgRef!: ElementRef<HTMLImageElement>;

  readonly booking = inject(TravelBookingService);
  readonly PlaneIcon = Plane;
  readonly ArrowUpRightIcon = ArrowUpRight;

  private rotateXTo: gsap.QuickToFunc | null = null;
  private rotateYTo: gsap.QuickToFunc | null = null;
  private mm: gsap.MatchMedia | null = null;

  constructor(
    @Inject(PLATFORM_ID) private platformId: object,
    private ngZone: NgZone
  ) {}

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.ngZone.runOutsideAngular(() => {
      this.mm = gsap.matchMedia();
      this.mm.add(
        {
          isDesktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
        },
        () => {
          gsap.fromTo(
            this.imgRef.nativeElement,
            { yPercent: -6, scale: 1.12 },
            {
              yPercent: 6,
              scale: 1.12,
              ease: 'none',
              scrollTrigger: {
                trigger: this.cardRef.nativeElement,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.8,
              },
            }
          );

          gsap.set(this.cardRef.nativeElement, { transformPerspective: 1000 });
          this.rotateXTo = gsap.quickTo(this.cardRef.nativeElement, 'rotationX', {
            duration: 0.45,
            ease: 'power3.out',
          });
          this.rotateYTo = gsap.quickTo(this.cardRef.nativeElement, 'rotationY', {
            duration: 0.45,
            ease: 'power3.out',
          });
        }
      );
    });
  }

  handlePointerMove(e: MouseEvent): void {
    if (!this.rotateXTo || !this.rotateYTo) return;
    this.ngZone.runOutsideAngular(() => {
      const rect = this.cardRef.nativeElement.getBoundingClientRect();
      const relX = gsap.utils.clamp(0, 1, (e.clientX - rect.left) / rect.width);
      const relY = gsap.utils.clamp(0, 1, (e.clientY - rect.top) / rect.height);
      const rotY = gsap.utils.mapRange(0, 1, -5, 5, relX);
      const rotX = gsap.utils.mapRange(0, 1, 5, -5, relY);
      this.rotateXTo!(rotX);
      this.rotateYTo!(rotY);
    });
  }

  handlePointerLeave(): void {
    if (!this.rotateXTo || !this.rotateYTo) return;
    this.ngZone.runOutsideAngular(() => {
      this.rotateXTo!(0);
      this.rotateYTo!(0);
    });
  }

  ngOnDestroy(): void {
    this.mm?.revert();
  }
}

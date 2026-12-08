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
import {
  LucideAngularModule,
  Clock,
  Star,
  MapPin,
  Check,
  Calendar,
  ArrowRight,
  MessageSquare,
} from 'lucide-angular';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HolidayPackage } from '../../../../types/travel';
import { TravelBookingService } from '../../../services/travel-booking.service';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-holiday-package-card',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div
      #cardRef
      [attr.data-flip-id]="pkg.id"
      (mousemove)="handlePointerMove($event)"
      (mouseleave)="handlePointerLeave()"
      class="gsap-pkg-card bg-white dark:bg-slate-950 rounded-3xl border border-slate-200/90 dark:border-white/10 hover:border-brand-300 shadow-sm hover:shadow-xl transition-shadow overflow-hidden flex flex-col will-change-transform h-full"
    >
      <!-- Media Header -->
      <div
        (click)="viewItinerary.emit(pkg)"
        class="relative h-60 overflow-hidden cursor-pointer group"
      >
        <img
          #imgRef
          [src]="pkg.image"
          [alt]="pkg.title"
          class="w-full h-full object-cover will-change-transform"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent"></div>

        <div class="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
          <span class="px-3 py-1 rounded-full bg-white text-slate-900 text-xs font-extrabold shadow">
            {{ pkg.tag }}
          </span>
          <span class="px-2.5 py-1 rounded-full bg-brand-600/90 backdrop-blur-md text-white text-xs font-bold">
            {{ pkg.region }} • {{ pkg.category }}
          </span>
        </div>

        <div class="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between text-white text-xs">
          <span class="inline-flex items-center gap-1.5 font-semibold bg-slate-950/70 backdrop-blur-md px-3 py-1 rounded-full">
            <lucide-icon [img]="ClockIcon" class="w-3.5 h-3.5 text-sky-400"></lucide-icon>
            {{ pkg.duration }}
          </span>
          <span class="inline-flex items-center gap-1 font-bold bg-amber-400 text-slate-950 px-2.5 py-1 rounded-full">
            <lucide-icon [img]="StarIcon" class="w-3.5 h-3.5 fill-slate-950"></lucide-icon>
            {{ pkg.rating }} ({{ pkg.reviewsCount }})
          </span>
        </div>
      </div>

      <!-- Body -->
      <div class="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
        <div class="space-y-2.5">
          <div class="flex items-center justify-between text-xs text-brand-700 font-semibold">
            <span class="flex items-center gap-1">
              <lucide-icon [img]="MapPinIcon" class="w-3.5 h-3.5"></lucide-icon>
              {{ pkg.destination }}
            </span>
            <span class="flex items-center gap-1 text-slate-500">
              <lucide-icon [img]="CalendarIcon" class="w-3.5 h-3.5 text-brand-600"></lucide-icon>
              {{ pkg.nextDeparture }}
            </span>
          </div>

          <h3
            (click)="viewItinerary.emit(pkg)"
            class="font-serif text-2xl font-bold text-slate-900 hover:text-brand-700 cursor-pointer leading-snug transition"
          >
            {{ pkg.title }}
          </h3>

          <p class="text-xs text-slate-600 line-clamp-2">{{ pkg.subtitle }}</p>

          <!-- Top Inclusions Preview -->
          <ul class="pt-2 space-y-1.5">
            @for (inc of pkg.inclusions.slice(0, 3); track inc) {
              <li class="flex items-start gap-2 text-xs text-slate-600">
                <lucide-icon [img]="CheckIcon" class="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5"></lucide-icon>
                <span class="truncate">{{ inc }}</span>
              </li>
            }
          </ul>
        </div>

        <!-- Footer Price & Buttons -->
        <div class="pt-4 border-t border-slate-100 dark:border-white/10 space-y-3">
          <div class="flex items-end justify-between">
            <div>
              <div class="text-[11px] text-slate-400 line-through tabular-nums">
                Was {{ booking.formatPrice(pkg.originalPrice) }}
              </div>
              <div class="text-2xl font-serif font-extrabold text-slate-900 dark:text-white tabular-nums tracking-tight">
                {{ booking.formatPrice(pkg.price) }}
                <span class="text-xs font-sans font-normal text-slate-500">
                  / person
                </span>
              </div>
            </div>

            @if (savings > 0) {
              <span class="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 text-xs font-bold tabular-nums">
                Save {{ booking.formatPrice(savings) }}
              </span>
            }
          </div>

          <div class="grid grid-cols-2 gap-2">
            <button
              type="button"
              (click)="enquireNow.emit(pkg)"
              class="py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-brand-600 text-slate-700 dark:text-slate-300 hover:text-brand-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-all btn-tactile"
            >
              <lucide-icon [img]="MessageSquareIcon" class="w-3.5 h-3.5"></lucide-icon>
              <span>Enquire Now</span>
            </button>
            <button
              type="button"
              (click)="bookNow.emit(pkg)"
              class="py-2.5 px-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-brand-600/20 transition-all btn-tactile"
            >
              <span>Book Now</span>
              <lucide-icon [img]="ArrowRightIcon" class="w-3.5 h-3.5"></lucide-icon>
            </button>
          </div>
          <button
            type="button"
            (click)="viewItinerary.emit(pkg)"
            class="w-full text-center text-xs font-bold text-brand-600 hover:underline pt-0.5"
          >
            View Day-by-Day Itinerary &amp; Exclusions →
          </button>
        </div>
      </div>
    </div>
  `,
})
export class HolidayPackageCardComponent implements AfterViewInit, OnDestroy {
  @Input({ required: true }) pkg!: HolidayPackage;
  @Output() viewItinerary = new EventEmitter<HolidayPackage>();
  @Output() bookNow = new EventEmitter<HolidayPackage>();
  @Output() enquireNow = new EventEmitter<HolidayPackage>();

  @ViewChild('cardRef', { static: true }) cardRef!: ElementRef<HTMLDivElement>;
  @ViewChild('imgRef', { static: true }) imgRef!: ElementRef<HTMLImageElement>;

  readonly booking = inject(TravelBookingService);
  readonly ClockIcon = Clock;
  readonly StarIcon = Star;
  readonly MapPinIcon = MapPin;
  readonly CheckIcon = Check;
  readonly CalendarIcon = Calendar;
  readonly ArrowRightIcon = ArrowRight;
  readonly MessageSquareIcon = MessageSquare;

  private rotateXTo: gsap.QuickToFunc | null = null;
  private rotateYTo: gsap.QuickToFunc | null = null;
  private mm: gsap.MatchMedia | null = null;

  constructor(
    @Inject(PLATFORM_ID) private platformId: object,
    private ngZone: NgZone
  ) {}

  get savings(): number {
    return this.pkg.originalPrice - this.pkg.price;
  }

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
            { yPercent: -6, scale: 1.1 },
            {
              yPercent: 6,
              scale: 1.1,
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
      const rotY = gsap.utils.mapRange(0, 1, -4, 4, relX);
      const rotX = gsap.utils.mapRange(0, 1, 4, -4, relY);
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

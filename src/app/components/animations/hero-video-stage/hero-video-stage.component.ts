import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { LucideAngularModule, Compass } from 'lucide-angular';
import gsap from 'gsap';
import { HERO_SCENES } from '../../../../data/mockData';
import {
  MorphGalleryComponent,
  MorphItem,
} from '../morph-gallery/morph-gallery.component';

@Component({
  selector: 'app-hero-video-stage',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LucideAngularModule, MorphGalleryComponent],
  template: `
    <div class="w-full">
      <!-- FULL-VIEWPORT 100SVH HERO SLIDER -->
      <div class="relative w-full h-[100svh]">
        <app-morph-gallery
          [items]="morphItems"
          height="100svh"
          [duration]="1600"
          [loop]="true"
          [autoplay]="6000"
          [arrows]="true"
          [thumbnails]="false"
          [index]="activeIndex()"
          (indexChange)="onSlideChange($event)"
        ></app-morph-gallery>

        <!-- Bottom Overlay: Hero Text Above + Mode Selector Bar Below (isolated layer) -->
        <div
          #heroTextScope
          class="pointer-events-none absolute inset-x-0 bottom-6 sm:bottom-8 z-10"
          style="transform: translateZ(0)"
        >
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
            <div class="space-y-2 max-w-xl">
              <div
                #badgeEl
                class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/30 backdrop-blur-md border border-white/20 text-xs font-semibold text-sky-200 shadow-sm will-change-transform"
              >
                <lucide-icon [img]="CompassIcon" class="w-3.5 h-3.5 text-sky-300"></lucide-icon>
                <span>
                  {{ currentScene().location }}, {{ currentScene().country }} • {{ currentScene().temperature }}
                </span>
              </div>
              <h1
                #titleEl
                class="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.08] drop-shadow-[0_2px_16px_rgba(0,0,0,0.75)] will-change-transform"
              >
                {{ currentScene().title }}
              </h1>
              <p
                #subtitleEl
                class="text-sm sm:text-base text-white/95 drop-shadow-[0_1px_8px_rgba(0,0,0,0.8)] will-change-transform"
              >
                {{ currentScene().subtitle }}
              </p>
            </div>

            <div class="pointer-events-auto">
              <ng-content select="[topBar]"></ng-content>
            </div>
          </div>
        </div>
      </div>

      <!-- BOOKING SEARCH ENGINE SECTION BELOW HERO -->
      <div
        id="booking-engine-anchor"
        class="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-6"
      >
        <ng-content></ng-content>
      </div>
    </div>
  `,
})
export class HeroVideoStageComponent implements AfterViewInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly ngZone = inject(NgZone);

  @ViewChild('heroTextScope') heroTextScopeRef?: ElementRef<HTMLDivElement>;
  @ViewChild('badgeEl') badgeRef?: ElementRef<HTMLDivElement>;
  @ViewChild('titleEl') titleRef?: ElementRef<HTMLHeadingElement>;
  @ViewChild('subtitleEl') subtitleRef?: ElementRef<HTMLParagraphElement>;

  readonly CompassIcon = Compass;
  readonly activeIndex = signal(0);
  readonly currentScene = computed(
    () => HERO_SCENES[this.activeIndex()] || HERO_SCENES[0]
  );

  readonly morphItems: MorphItem[] = HERO_SCENES.map((scene) => ({
    src: scene.posterUrl,
    thumb: scene.posterUrl.replace(/w=\d+/, 'w=400'),
    alt: `${scene.title} — ${scene.location}, ${scene.country}`,
  }));

  private gsapCtx?: gsap.Context;

  ngAfterViewInit(): void {
    this.animateHeroText();
  }

  ngOnDestroy(): void {
    this.gsapCtx?.revert();
  }

  onSlideChange(next: number): void {
    this.activeIndex.set(next);
    if (isPlatformBrowser(this.platformId)) {
      this.ngZone.runOutsideAngular(() => {
        requestAnimationFrame(() => this.animateHeroText());
      });
    }
  }

  private animateHeroText(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const badge = this.badgeRef?.nativeElement;
    const title = this.titleRef?.nativeElement;
    const subtitle = this.subtitleRef?.nativeElement;
    if (!badge || !title || !subtitle) return;

    this.gsapCtx?.revert();
    this.ngZone.runOutsideAngular(() => {
      this.gsapCtx = gsap.context(() => {
        const mm = gsap.matchMedia();
        mm.add(
          {
            motionOk: '(prefers-reduced-motion: no-preference)',
            reduceMotion: '(prefers-reduced-motion: reduce)',
          },
          (context) => {
            if (context.conditions?.['reduceMotion']) {
              gsap.set([badge, title, subtitle], {
                autoAlpha: 1,
                clearProps: 'transform',
              });
              return;
            }
            const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
            tl.fromTo(
              badge,
              { autoAlpha: 0, y: 14 },
              { autoAlpha: 1, y: 0, duration: 0.45, force3D: true },
              0
            )
              .fromTo(
                title,
                { autoAlpha: 0, y: 18 },
                { autoAlpha: 1, y: 0, duration: 0.55, force3D: true },
                0.08
              )
              .fromTo(
                subtitle,
                { autoAlpha: 0, y: 12 },
                { autoAlpha: 1, y: 0, duration: 0.45, force3D: true },
                0.24
              );
          }
        );
      }, this.heroTextScopeRef?.nativeElement);
    });
  }
}

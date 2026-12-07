import React, { useState, useRef } from 'react';
import { Compass } from 'lucide-react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { SplitText } from 'gsap/SplitText';
import { HERO_SCENES } from '../../data/mockData';
import MorphGallery, { MorphItem } from './MorphGallery';

gsap.registerPlugin(useGSAP, SplitText);

interface HeroVideoStageProps {
  topBar?: React.ReactNode;
  children?: React.ReactNode;
}

const MORPH_HERO_ITEMS: MorphItem[] = HERO_SCENES.map((scene) => ({
  src: scene.posterUrl,
  thumb: scene.posterUrl.replace(/w=\d+/, 'w=400'),
  alt: `${scene.title} — ${scene.location}, ${scene.country}`,
}));

export const HeroVideoStage: React.FC<HeroVideoStageProps> = ({ topBar, children }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const currentScene = HERO_SCENES[activeIndex] || HERO_SCENES[0];

  const heroTextScopeRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      if (!titleRef.current || !badgeRef.current || !subtitleRef.current) return;

      const mm = gsap.matchMedia();
      mm.add(
        {
          motionOk: '(prefers-reduced-motion: no-preference)',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { reduceMotion } = context.conditions || {};
          if (reduceMotion) {
            gsap.set([badgeRef.current, titleRef.current, subtitleRef.current], {
              autoAlpha: 1,
               clearProps: 'transform',
            });
            return;
          }

          const split = SplitText.create(titleRef.current!, {
            type: 'words,chars',
            mask: 'words',
          });

          const tl = gsap.timeline({
            defaults: { ease: 'power3.out' },
          });

          tl.fromTo(
            badgeRef.current,
            { autoAlpha: 0, y: 14 },
            { autoAlpha: 1, y: 0, duration: 0.45 },
            0
          )
            .from(
              split.chars,
              {
                yPercent: 105,
                autoAlpha: 0,
                stagger: 0.016,
                duration: 0.55,
              },
              0.08
            )
            .fromTo(
              subtitleRef.current,
              { autoAlpha: 0, y: 12 },
              { autoAlpha: 1, y: 0, duration: 0.45 },
              0.24
            );

          return () => {
            split.revert();
          };
        }
      );

      return () => mm.revert();
    },
    { dependencies: [activeIndex], scope: heroTextScopeRef, revertOnUpdate: true }
  );

  return (
    <div className="w-full">
      {/* ==================== FULL-VIEWPORT 100SVH WEBGL MORPH GALLERY HERO ==================== */}
      <div className="relative w-full h-[100svh]">
        <MorphGallery
          items={MORPH_HERO_ITEMS}
          height="100svh"
          duration={1600}
          noiseScale={3.5}
          edge={0.15}
          drift={0.5}
          loop={true}
          autoplay={6000}
          arrows={true}
          thumbnails={false}
          index={activeIndex}
          onIndexChange={setActiveIndex}
        />

        {/* Bottom Overlay: Hero Text Above + Mode Selector Bar Below */}
        <div
          ref={heroTextScopeRef}
          className="pointer-events-none absolute inset-x-0 bottom-6 sm:bottom-8 z-10"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
            {/* Hero Text */}
            <div className="space-y-2 max-w-xl">
              <div
                ref={badgeRef}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/30 backdrop-blur-md border border-white/20 text-xs font-semibold text-sky-200 shadow-sm will-change-transform"
              >
                <Compass className="w-3.5 h-3.5 text-sky-300" />
                <span>
                  {currentScene.location}, {currentScene.country} • {currentScene.temperature}
                </span>
              </div>
              <h1
                ref={titleRef}
                className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.08] drop-shadow-[0_2px_16px_rgba(0,0,0,0.75)] will-change-transform"
              >
                {currentScene.title}
              </h1>
              <p
                ref={subtitleRef}
                className="text-sm sm:text-base text-white/95 drop-shadow-[0_1px_8px_rgba(0,0,0,0.8)] will-change-transform"
              >
                {currentScene.subtitle}
              </p>
            </div>

            {/* Mode Selector Bar Placed Below the Hero Text */}
            {topBar && <div className="pointer-events-auto">{topBar}</div>}
          </div>
        </div>
      </div>

      {/* ==================== BOOKING SEARCH ENGINE SECTION BELOW HERO ==================== */}
      {children && (
        <div
          id="booking-engine-anchor"
          className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-6"
        >
          {children}
        </div>
      )}
    </div>
  );
};

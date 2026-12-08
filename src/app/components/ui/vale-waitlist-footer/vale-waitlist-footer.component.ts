import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  ViewEncapsulation,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';

export type ValeLink = { label: string; href: string };
export type JoinPhase = 'idle' | 'open' | 'sending' | 'done';

const SITE = 'https://kedhar-components.pages.dev/vale-waitlist-footer/';
const ART = {
  sky: 'sky.webp',
  land: 'land.webp',
  hiker: { src: 'hiker.webp', w: 277, h: 720, x: 0.488, y: 0.86, hh: 0.2 },
  tufts: [
    { src: 'tuft-0.webp', w: 425, h: 371, x: 0.1, y: 0.99, hh: 0.27, d: 0 },
    { src: 'tuft-5.webp', w: 433, h: 325, x: 0.9, y: 0.99, hh: 0.25, d: 1.3 },
    { src: 'tuft-1.webp', w: 415, h: 331, x: 0.31, y: 0.93, hh: 0.12, d: 2.1 },
    { src: 'tuft-2.webp', w: 426, h: 370, x: 0.585, y: 0.885, hh: 0.085, d: 0.6 },
  ],
};

function isEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(v.trim());
}

function submitStep(
  phase: JoinPhase,
  value: string
): { phase: JoinPhase; error: string; send: boolean } {
  if (phase === 'idle') return { phase: 'open', error: '', send: false };
  if (phase !== 'open') return { phase, error: '', send: false };
  const v = value.trim();
  if (!v) return { phase: 'open', error: 'Add your email to join.', send: false };
  if (!isEmail(v))
    return {
      phase: 'open',
      error: "That doesn't look like an email, try name@domain.com.",
      send: false,
    };
  return { phase: 'sending', error: '', send: true };
}

function maskEmail(v: string): string {
  const [user, domain] = v.trim().split('@');
  if (!domain) return v;
  const u =
    user.length <= 2
      ? user[0] + '•'
      : user[0] + '•••' + user[user.length - 1];
  return u + '@' + domain;
}

function maskFor(aspect: number): string {
  const H = 600;
  const W = Math.round(Math.min(2400, Math.max(300, H * aspect)) / 50) * 50;
  const sx = Math.max(52, W * 0.075);
  const push = Math.round(Math.min(140, W * 0.2));
  const blur = Math.round(Math.min(19, W * 0.045));
  const rx = Math.min(200, Math.min(W, H) * 0.3);
  const svg =
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 " +
    W +
    ' ' +
    H +
    "' preserveAspectRatio='none'>" +
    "<filter id='f' x='-30%' y='-30%' width='160%' height='160%'>" +
    "<feTurbulence type='fractalNoise' baseFrequency='0.013' numOctaves='4' seed='11'/>" +
    "<feDisplacementMap in='SourceGraphic' scale='" +
    push +
    "' xChannelSelector='R' yChannelSelector='G'/>" +
    "<feGaussianBlur stdDeviation='" +
    blur +
    "'/></filter>" +
    "<rect x='" +
    sx +
    "' y='" +
    H * 0.175 +
    "' width='" +
    (W - 2 * sx) +
    "' height='" +
    H * 0.735 +
    "' rx='" +
    rx +
    "' fill='#fff' filter='url(#f)'/></svg>";
  return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
}

@Component({
  selector: 'app-vale-waitlist-footer',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  styles: [
    `
      .vwf-root {
        position: relative;
        width: 100%;
        overflow: hidden;
        container-type: size;
        isolation: isolate;
        font-family: 'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, sans-serif;
        color: var(--vwf-text);
        -webkit-font-smoothing: antialiased;
      }
      .vwf-root * { box-sizing: border-box; }
      .vwf-root img { max-width: none; display: block; user-select: none; -webkit-user-drag: none; pointer-events: none; }
      .vwf-scene {
        --vwf-top: 14;
        --vwf-feet: 0.84;
        --vwf-hs: 1;
        position: absolute;
        left: 50%;
        top: calc(var(--vwf-top) * 1cqh);
        bottom: 0;
        width: min(100cqw, calc((100cqh - var(--vwf-top) * 1cqh) * 2));
        transform: translateX(-50%);
        container-type: size;
        -webkit-mask-size: 100% 100%;
        mask-size: 100% 100%;
        -webkit-mask-repeat: no-repeat;
        mask-repeat: no-repeat;
      }
      .vwf-build {
        position: absolute;
        inset: 0;
        opacity: 0;
        transform: translateY(18px) scale(1.03);
        filter: blur(6px);
        transition: opacity 1.2s cubic-bezier(0.22, 0.7, 0.2, 1),
          transform 1.6s cubic-bezier(0.22, 0.7, 0.2, 1),
          filter 1.2s cubic-bezier(0.22, 0.7, 0.2, 1);
      }
      .vwf-root[data-in] .vwf-build { opacity: 1; transform: none; filter: none; }
      .vwf-canvas {
        position: absolute;
        left: 50%;
        width: max(100cqw, 150cqh);
        aspect-ratio: 3/2;
        top: max(calc(var(--vwf-feet) * 100cqh - max(57.333cqw, 86cqh)), calc(9cqh - max(20cqw, 30cqh)));
        transform: translateX(-50%);
      }
      .vwf-par { position: absolute; inset: 0; will-change: transform; }
      .vwf-sky { transform: translate3d(calc(var(--vx, 0) * -5px), calc(var(--vy, 0) * -3px), 0); }
      .vwf-land { transform: translate3d(calc(var(--vx, 0) * -11px), calc(var(--vy, 0) * -6px), 0); }
      .vwf-hikerpar { transform: translate3d(calc(var(--vx, 0) * -19px), calc(var(--vy, 0) * -9px), 0); }
      .vwf-grass { transform: translate3d(calc(var(--vx, 0) * -30px), calc(var(--vy, 0) * -12px), 0); }
      .vwf-skyimg {
        position: absolute; left: -10%; top: -4%; width: 120%; height: 74%;
        object-fit: cover; object-position: 50% 70%;
        animation: vwf-drift 46s ease-in-out infinite alternate;
      }
      .vwf-landimg { position: absolute; left: -2%; top: -2%; width: 104%; height: 104%; object-fit: cover; }
      .vwf-mist {
        position: absolute; left: 8%; top: 30%; width: 70%; height: 16%; border-radius: 50%;
        background: radial-gradient(closest-side, rgba(255, 255, 255, 0.55), rgba(255, 255, 255, 0));
        filter: blur(8px); animation: vwf-mist 28s ease-in-out infinite alternate;
      }
      .vwf-mist.vwf-m2 { left: 40%; top: 38%; width: 56%; height: 10%; opacity: 0.7; animation-duration: 36s; animation-direction: alternate-reverse; }
      .vwf-cut { position: absolute; transform: translate(-50%, -100%); }
      .vwf-cut img { width: 100%; height: 100%; }
      .vwf-hiker { opacity: 0; transition: opacity 1s ease 0.55s; }
      .vwf-root[data-in] .vwf-hiker { opacity: 1; }
      .vwf-hikerin { position: absolute; inset: 0; transform: translateY(10%); transition: transform 1.4s cubic-bezier(0.22, 0.7, 0.2, 1) 0.55s; }
      .vwf-root[data-in] .vwf-hikerin { transform: none; }
      .vwf-shadow {
        position: absolute; left: 8%; right: -20%; bottom: -3%; height: 9%; border-radius: 50%;
        background: radial-gradient(closest-side, rgba(28, 44, 18, 0.55), rgba(28, 44, 18, 0));
        transform: translateX(6%);
      }
      .vwf-tuft img { transform-origin: 50% 100%; animation: vwf-sway 5.5s ease-in-out infinite alternate; }
      @keyframes vwf-drift { from { transform: translateX(-3%); } to { transform: translateX(3%); } }
      @keyframes vwf-mist { from { transform: translateX(-6%); } to { transform: translateX(8%); } }
      @keyframes vwf-sway { from { transform: rotate(-1.6deg) skewX(-1deg); } to { transform: rotate(1.8deg) skewX(1.2deg); } }
      .vwf-stack {
        position: absolute; left: 50%; top: 40%; width: min(calc(100% - 32px), 540px);
        transform: translate(-50%, -50%); display: grid; gap: 10px; z-index: 2;
      }
      .vwf-card {
        position: relative; border-radius: 22px;
        background: linear-gradient(rgba(247, 244, 238, 0.86), rgba(247, 244, 238, 0.68));
        -webkit-backdrop-filter: blur(16px) saturate(1.25);
        backdrop-filter: blur(16px) saturate(1.25);
        border: 1px solid rgba(255, 255, 255, 0.78);
        box-shadow: 0 1px 0 rgba(255, 255, 255, 0.65) inset, 0 18px 40px -22px rgba(20, 19, 17, 0.45);
        opacity: 0; transform: translateY(16px);
        transition: opacity 0.8s cubic-bezier(0.22, 0.7, 0.2, 1), transform 1s cubic-bezier(0.22, 0.7, 0.2, 1);
      }
      .vwf-root[data-in] .vwf-card { opacity: 1; transform: none; }
      .vwf-root[data-in] .vwf-card.vwf-c1 { transition-delay: 0.3s; }
      .vwf-root[data-in] .vwf-card.vwf-c2 { transition-delay: 0.62s; }
      .vwf-c1 { padding: 24px 22px 22px; display: grid; justify-items: center; text-align: center; }
      .vwf-mark { width: 40px; height: 40px; color: var(--vwf-ink); }
      .vwf-mark svg { width: 100%; height: 100%; display: block; }
      .vwf-h { margin: 12px 0 0; font-family: 'Cormorant Garamond', Georgia, serif; font-size: 28px; line-height: 1.12; font-weight: 700; letter-spacing: -0.02em; color: var(--vwf-text); }
      .vwf-top { display: contents; }
      .vwf-swap { display: grid; margin-top: 8px; min-height: 20px; }
      .vwf-swap > p { grid-area: 1/1; margin: 0; font-size: 14px; line-height: 1.45; color: var(--vwf-muted); transition: opacity 0.3s ease 0.24s, transform 0.5s cubic-bezier(0.22, 0.7, 0.2, 1) 0.24s; }
      .vwf-swap > p[data-off] { opacity: 0; transform: translateY(-6px); pointer-events: none; transition: opacity 0.18s ease, transform 0.3s ease; }
      .vwf-hswap { display: grid; }
      .vwf-hswap > span { grid-area: 1/1; transition: opacity 0.3s ease 0.24s, transform 0.5s cubic-bezier(0.22, 0.7, 0.2, 1) 0.24s; }
      .vwf-hswap > span[data-off] { opacity: 0; transform: translateY(-6px); transition: opacity 0.18s ease, transform 0.3s ease; }
      .vwf-hswap > span.vwf-hdone[data-off] { transform: translateY(6px); }
      .vwf-swap > p.vwf-donep[data-off], .vwf-swap > p.vwf-errp[data-off] { transform: translateY(6px); }
      .vwf-swap > p.vwf-errp { color: var(--vwf-err); }
      .vwf-form { width: 100%; margin-top: 16px; }
      .vwf-join { position: relative; height: 44px; border-radius: 999px; background: #fff; box-shadow: 0 0 0 1px rgba(20, 19, 17, 0.14) inset; transition: box-shadow 0.3s ease; }
      .vwf-join[data-err] { box-shadow: 0 0 0 1.5px var(--vwf-err) inset; }
      .vwf-join:focus-within { box-shadow: 0 0 0 1.5px var(--vwf-ink) inset, 0 0 0 4px rgba(200, 75, 49, 0.16); }
      .vwf-input {
        position: absolute; left: 0; top: 0; bottom: 0; width: calc(100% - 104px);
        padding: 0 10px 0 20px; border: 0; outline: 0; background: transparent;
        font: inherit; font-size: 14px; color: var(--vwf-text); border-radius: 999px;
        opacity: 0; transform: translateX(-8px);
        transition: opacity 0.3s ease, transform 0.5s cubic-bezier(0.22, 0.7, 0.2, 1);
      }
      .vwf-input::placeholder { color: #8a857d; }
      .vwf-join[data-phase='open'] .vwf-input, .vwf-join[data-phase='sending'] .vwf-input { opacity: 1; transform: none; transition-delay: 0.22s; }
      .vwf-ink {
        position: absolute; top: 0; right: 0; bottom: 0; width: 100%; border: 0; border-radius: 999px;
        background: var(--vwf-ink); color: #fff; font: inherit; font-size: 14px; font-weight: 600;
        cursor: pointer; display: grid; place-items: center; padding: 0;
        transition: width 0.62s cubic-bezier(0.65, 0, 0.25, 1), top 0.62s cubic-bezier(0.65, 0, 0.25, 1),
          right 0.62s cubic-bezier(0.65, 0, 0.25, 1), bottom 0.62s cubic-bezier(0.65, 0, 0.25, 1), background 0.3s ease;
      }
      .vwf-ink:hover { background: var(--vwf-ink-hover); }
      .vwf-join[data-phase='open'] .vwf-ink, .vwf-join[data-phase='sending'] .vwf-ink { top: 4px; right: 4px; bottom: 4px; width: 96px; }
      .vwf-join[data-phase='done'] .vwf-ink { cursor: default; background: var(--vwf-ink); }
      .vwf-lab { grid-area: 1/1; display: inline-flex; align-items: center; gap: 8px; white-space: nowrap; transition: opacity 0.22s ease, transform 0.4s cubic-bezier(0.22, 0.7, 0.2, 1); }
      .vwf-lab[data-off] { opacity: 0; transform: translateY(5px); transition-delay: 0s; }
      .vwf-lab:not([data-off]) { transition-delay: 0.36s; }
      .vwf-lab svg { width: 16px; height: 16px; flex: none; }
      .vwf-spin { width: 16px; height: 16px; border-radius: 50%; border: 2px solid rgba(255, 255, 255, 0.3); border-top-color: #fff; animation: vwf-spin 0.8s linear infinite; }
      .vwf-tick path { stroke-dasharray: 24; stroke-dashoffset: 24; transition: stroke-dashoffset 0.5s ease 0.5s; }
      .vwf-join[data-phase='done'] .vwf-tick path { stroke-dashoffset: 0; }
      @keyframes vwf-spin { to { transform: rotate(1turn); } }
      .vwf-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
      .vwf-c2 { padding: 16px 20px; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
      .vwf-ct { min-width: 0; }
      .vwf-ct b { display: block; font-size: 14.5px; font-weight: 600; color: var(--vwf-text); line-height: 1.35; }
      .vwf-ct span { display: block; font-size: 13.5px; color: var(--vwf-muted); line-height: 1.4; margin-top: 2px; }
      .vwf-links { display: flex; gap: 8px; flex: none; }
      .vwf-link {
        display: inline-flex; align-items: center; justify-content: center; height: 36px; padding: 0 16px;
        border-radius: 999px; background: var(--vwf-ink); color: #fff; font-size: 13px; font-weight: 600;
        text-decoration: none; white-space: nowrap; box-shadow: 0 1px 2px rgba(20, 19, 17, 0.14);
        transition: transform 0.35s cubic-bezier(0.22, 0.7, 0.2, 1), background 0.2s ease, box-shadow 0.35s ease; cursor: pointer;
      }
      .vwf-link:hover { background: var(--vwf-ink-hover); transform: translateY(-1px); box-shadow: 0 6px 14px -6px rgba(20, 19, 17, 0.35); }
      @container (max-height: 560px) {
        .vwf-scene { --vwf-top: 10; --vwf-feet: 0.9; }
        .vwf-stack { top: 52px; transform: translateX(-50%); gap: 8px; }
        .vwf-c1 { padding: 16px 18px 16px; }
        .vwf-top { display: flex; align-items: center; justify-content: center; gap: 10px; }
        .vwf-mark { width: 28px; height: 28px; }
        .vwf-h { margin: 0; font-size: 22px; }
        .vwf-swap { margin-top: 5px; }
        .vwf-form { margin-top: 12px; }
        .vwf-join { height: 42px; }
        .vwf-c2 { padding: 12px 18px; }
      }
      @container (max-width: 640px) {
        .vwf-c2 { flex-direction: column; align-items: stretch; gap: 12px; padding: 16px; }
        .vwf-links > a { flex: 1; }
        .vwf-h { font-size: 24px; }
      }
      @media (prefers-reduced-motion: reduce) {
        .vwf-skyimg, .vwf-mist, .vwf-tuft img, .vwf-spin { animation: none; }
        .vwf-build, .vwf-card, .vwf-hikerin, .vwf-hiker { transform: none; filter: none; transition: opacity 0.4s ease; }
      }
    `,
  ],
  template: `
    <section
      #rootEl
      class="vwf-root"
      [attr.data-in]="inView() ? '' : null"
      [attr.aria-label]="brand + ' waitlist and contact'"
      [style.height]="height"
      [style.width]="'100%'"
      [style.--vwf-ink]="accentColor"
      [style.--vwf-ink-hover]="accentHoverColor"
      [style.--vwf-text]="'#141311'"
      [style.--vwf-muted]="'#524C44'"
      [style.--vwf-err]="'#b3261e'"
    >
      <div
        #sceneEl
        class="vwf-scene"
        aria-hidden="true"
        [style.webkitMaskImage]="maskUrl()"
        [style.maskImage]="maskUrl()"
      >
        <div class="vwf-build">
          <div class="vwf-canvas">
            <div class="vwf-par vwf-sky">
              <img class="vwf-skyimg" [src]="artUrl(art.sky)" alt="" width="1536" height="1024" decoding="async" />
            </div>
            <div class="vwf-par vwf-land">
              <img class="vwf-landimg" [src]="artUrl(art.land)" alt="" width="1536" height="1024" decoding="async" />
              <span class="vwf-mist"></span>
              <span class="vwf-mist vwf-m2"></span>
            </div>
            <div class="vwf-par vwf-hikerpar">
              <div
                class="vwf-cut vwf-hiker"
                [style.left.%]="art.hiker.x * 100"
                [style.top.%]="art.hiker.y * 100"
                [style.height]="'calc(' + art.hiker.hh * 100 + '% * var(--vwf-hs))'"
                [style.aspectRatio]="art.hiker.w + ' / ' + art.hiker.h"
              >
                <div class="vwf-hikerin">
                  <span class="vwf-shadow"></span>
                  <img [src]="artUrl(art.hiker.src)" alt="" [attr.width]="art.hiker.w" [attr.height]="art.hiker.h" decoding="async" style="position: relative" />
                </div>
              </div>
            </div>
            <div class="vwf-par vwf-grass">
              @for (t of art.tufts; track t.src) {
                <div
                  class="vwf-cut vwf-tuft"
                  [style.left.%]="t.x * 100"
                  [style.top.%]="t.y * 100"
                  [style.height.%]="t.hh * 100"
                  [style.aspectRatio]="t.w + ' / ' + t.h"
                >
                  <img
                    [src]="artUrl(t.src)"
                    alt=""
                    [attr.width]="t.w"
                    [attr.height]="t.h"
                    decoding="async"
                    [style.animationDelay]="-t.d + 's'"
                  />
                </div>
              }
            </div>
          </div>
        </div>
      </div>

      <div class="vwf-stack">
        <div class="vwf-card vwf-c1">
          <div class="vwf-top">
            <div class="vwf-mark">
              <svg viewBox="0 0 40 40" role="img" [attr.aria-label]="brand">
                <circle cx="20" cy="20" r="19" fill="currentColor" />
                <path d="M7.5 27.5 15 17l4 5 5.5-8 8 13.5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" />
                <circle cx="27.5" cy="11.5" r="2.4" fill="#fff" />
                <path d="M20 33c1.2-2 .2-3.4 1.6-5.2" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" />
              </svg>
            </div>
            <h2 class="vwf-h">
              <span class="vwf-hswap">
                <span [attr.data-off]="phase() === 'done' ? '' : null" [attr.aria-hidden]="phase() === 'done' || null">
                  {{ headline }}
                </span>
                <span class="vwf-hdone" [attr.data-off]="phase() === 'done' ? null : ''" [attr.aria-hidden]="phase() !== 'done' || null">
                  {{ doneHeadline }}
                </span>
              </span>
            </h2>
          </div>

          <div class="vwf-swap" aria-live="polite">
            <p class="vwf-sub" [attr.data-off]="phase() === 'done' || error() ? '' : null">
              {{ subline }}
            </p>
            <p class="vwf-donep" [attr.data-off]="phase() === 'done' ? null : ''">
              {{ doneSublineText }}
            </p>
            <p class="vwf-errp" [attr.role]="error() ? 'alert' : null" [attr.data-off]="error() ? null : ''">
              {{ lastErr }}
            </p>
          </div>

          <form class="vwf-form" novalidate (submit)="onSubmit($event)" (keydown)="onKey($event)">
            <div
              class="vwf-join"
              [attr.data-phase]="phase()"
              [attr.data-err]="error() ? '' : null"
            >
              <label class="vwf-sr" for="vwf-email-input">Email address</label>
              <input
                #inputEl
                id="vwf-email-input"
                class="vwf-input"
                type="email"
                inputmode="email"
                autocomplete="email"
                [placeholder]="placeholder"
                [value]="value()"
                [tabIndex]="isOpen ? 0 : -1"
                [attr.aria-hidden]="isOpen ? null : 'true'"
                [readOnly]="phase() === 'sending'"
                (input)="onInput($event)"
              />
              <button
                #inkEl
                class="vwf-ink"
                type="submit"
                [attr.aria-disabled]="phase() === 'sending' || phase() === 'done' ? 'true' : null"
              >
                <span class="vwf-lab" [attr.data-off]="phase() === 'idle' ? null : ''">
                  {{ cta }}
                </span>
                <span class="vwf-lab" [attr.data-off]="phase() === 'open' ? null : ''">
                  {{ submitLabel }}
                  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </span>
                <span class="vwf-lab" [attr.data-off]="phase() === 'sending' ? null : ''">
                  <span class="vwf-spin"></span>
                </span>
                <span class="vwf-lab" [attr.data-off]="phase() === 'done' ? null : ''">
                  <svg class="vwf-tick" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M3 8.5l3.2 3L13 4.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                  {{ doneLabel }}
                </span>
              </button>
            </div>
          </form>
        </div>

        <div class="vwf-card vwf-c2">
          <div class="vwf-ct">
            <b>{{ contactTitle }}</b>
            <span>{{ contactLine }}</span>
          </div>
          <div class="vwf-links">
            @for (l of links; track l.label) {
              <a
                class="vwf-link"
                [href]="l.href"
                (click)="onLinkClick($event, l.href)"
              >
                {{ l.label }}
              </a>
            }
          </div>
        </div>
      </div>
    </section>
  `,
})
export class ValeWaitlistFooterComponent implements AfterViewInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly ngZone = inject(NgZone);
  private readonly router = inject(Router);

  @Input() height = 'min(740px, 92svh)';
  @Input() brand = 'Eszes Tours';
  @Input() headline = 'First access to private airfares';
  @Input() subline = 'Direct GDS fare drops and seasonal Europe, Maldives & Kerala departures.';
  @Input() cta = 'Join the private fare list';
  @Input() placeholder = 'you@example.com';
  @Input() submitLabel = 'Join';
  @Input() doneHeadline = "You're on the fare list";
  @Input() doneLabel = 'Added';
  @Input() contactTitle = 'Planning a bespoke journey?';
  @Input() contactLine = '24/7 concierge in Kochi & Dubai for flights, visas, and 5★ stays.';
  @Input() links: [ValeLink, ValeLink] = [
    { label: 'Explore Flights', href: '/flights' },
    { label: 'Contact Desk', href: '/contact' },
  ];
  @Input() accentColor = '#C84B31';
  @Input() accentHoverColor = '#B03E26';
  @Input() onJoin?: (email: string) => void | Promise<void>;

  @ViewChild('rootEl', { static: true }) rootRef!: ElementRef<HTMLElement>;
  @ViewChild('sceneEl', { static: true }) sceneRef!: ElementRef<HTMLDivElement>;
  @ViewChild('inputEl', { static: true }) inputRef!: ElementRef<HTMLInputElement>;
  @ViewChild('inkEl', { static: true }) inkRef!: ElementRef<HTMLButtonElement>;

  readonly art = ART;
  readonly inView = signal(false);
  readonly phase = signal<JoinPhase>('idle');
  readonly value = signal('');
  readonly error = signal('');
  readonly joined = signal('');
  readonly maskUrl = signal(maskFor(2));

  lastErr = '';

  private io?: IntersectionObserver;
  private ro?: ResizeObserver;
  private so?: ResizeObserver;
  private raf = 0;
  private cleanupListeners?: () => void;

  get isOpen(): boolean {
    return this.phase() === 'open' || this.phase() === 'sending';
  }

  get doneSublineText(): string {
    return (
      'Next private fare release lands in ' +
      maskEmail(this.joined() || 'you@example.com') +
      ' first.'
    );
  }

  artUrl(p: string): string {
    return /^(https?:|data:|\/)/.test(p) ? p : SITE + p;
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const el = this.rootRef.nativeElement;

    this.ngZone.runOutsideAngular(() => {
      if (typeof IntersectionObserver === 'undefined') {
        this.ngZone.run(() => this.inView.set(true));
      } else {
        this.io = new IntersectionObserver(
          (es) => {
            if (es.some((e) => e.isIntersecting)) {
              this.ngZone.run(() => this.inView.set(true));
              this.io?.disconnect();
            }
          },
          { threshold: 0.15 }
        );
        this.io.observe(el);
      }

      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      let tx = 0;
      let ty = 0;
      let x = 0;
      let y = 0;
      let w = 1;
      let h = 1;
      let top = 0;
      let left = 0;

      const tick = () => {
        x += (tx - x) * 0.06;
        y += (ty - y) * 0.06;
        el.style.setProperty('--vx', x.toFixed(4));
        el.style.setProperty('--vy', y.toFixed(4));
        this.raf =
          Math.abs(tx - x) + Math.abs(ty - y) > 0.0005
            ? requestAnimationFrame(tick)
            : 0;
      };
      const kick = () => {
        if (!this.raf) this.raf = requestAnimationFrame(tick);
      };

      this.ro = new ResizeObserver((es) => {
        const r = es[0]?.contentRect;
        if (r) {
          w = r.width || 1;
          h = r.height || 1;
        }
      });
      this.ro.observe(el);

      this.so = new ResizeObserver((es) => {
        const r = es[0]?.contentRect;
        if (r && r.height > 0) {
          const nextAspect = Math.round((r.width / r.height) * 8) / 8;
          this.ngZone.run(() => this.maskUrl.set(maskFor(nextAspect)));
        }
      });
      this.so.observe(this.sceneRef.nativeElement);

      const move = (e: PointerEvent) => {
        if (mq.matches || e.pointerType === 'touch') return;
        const r = el.getBoundingClientRect();
        left = r.left;
        top = r.top;
        w = r.width || w;
        h = r.height || h;
        tx = Math.max(-1, Math.min(1, ((e.clientX - left) / w) * 2 - 1));
        ty = Math.max(-1, Math.min(1, ((e.clientY - top) / h) * 2 - 1));
        kick();
      };
      const leave = () => {
        tx = 0;
        ty = 0;
        kick();
      };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      this.cleanupListeners = () => {
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerleave', leave);
      };
    });
  }

  ngOnDestroy(): void {
    this.io?.disconnect();
    this.ro?.disconnect();
    this.so?.disconnect();
    this.cleanupListeners?.();
    if (this.raf) cancelAnimationFrame(this.raf);
  }

  onInput(e: Event): void {
    const val = (e.target as HTMLInputElement).value;
    this.value.set(val);
    if (this.error() && isEmail(val)) this.error.set('');
  }

  onKey(e: KeyboardEvent): void {
    if (e.key === 'Escape' && this.phase() === 'open') {
      this.phase.set('idle');
      this.error.set('');
      this.inkRef.nativeElement.focus({ preventScroll: true });
    }
  }

  async onSubmit(e: Event): Promise<void> {
    e.preventDefault();
    if (this.phase() === 'sending' || this.phase() === 'done') return;
    const prev = this.phase();
    const step = submitStep(prev, this.value());
    if (step.error) this.lastErr = step.error;
    this.error.set(step.error);
    this.phase.set(step.phase);

    if (step.phase === 'open' && prev === 'idle') {
      window.setTimeout(
        () => this.inputRef.nativeElement.focus({ preventScroll: true }),
        260
      );
      return;
    }
    if (step.error) {
      this.inputRef.nativeElement.focus({ preventScroll: true });
      return;
    }
    if (!step.send) return;
    const email = this.value().trim();
    try {
      await (this.onJoin
        ? this.onJoin(email)
        : new Promise((r) => setTimeout(r, 900)));
      this.joined.set(email);
      this.phase.set('done');
    } catch {
      this.lastErr = "Couldn't add you just now. Please try again.";
      this.error.set(this.lastErr);
      this.phase.set('open');
    }
  }

  onLinkClick(e: Event, href: string): void {
    if (href.startsWith('/')) {
      e.preventDefault();
      this.router.navigateByUrl(href);
      if (isPlatformBrowser(this.platformId)) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }
}

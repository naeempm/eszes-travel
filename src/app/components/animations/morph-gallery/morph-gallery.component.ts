import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  NgZone,
  OnChanges,
  OnDestroy,
  Output,
  PLATFORM_ID,
  SimpleChanges,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type MorphItem = {
  src: string;
  thumb?: string;
  alt?: string;
};

export const wrapIndex = (i: number, n: number, loop: boolean): number => {
  if (n <= 0) return 0;
  return loop ? ((i % n) + n) % n : Math.min(Math.max(i, 0), n - 1);
};

/** Smooth ease without the long 350ms dead-zone pause at the start of quintic. */
export const easeInOutCubic = (t: number): number => {
  const x = Math.min(Math.max(t, 0), 1);
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
};

const VERT = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAG = `
precision mediump float;

uniform sampler2D u_from;
uniform sampler2D u_to;
uniform float u_progress;
uniform vec2 u_resolution;
uniform float u_fromAspect;
uniform float u_toAspect;
uniform float u_scale;
uniform float u_direction;
uniform float u_edge;
uniform float u_drift;

varying vec2 v_uv;

vec3 permute(vec3 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187,
    0.366025403784439,
   -0.577350269189626,
    0.024390243902439
  );
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(
    permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0)
  );
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x  = 2.0 * fract(p * C.www) - 1.0;
  vec3 h  = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float fbm(vec2 v) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 3; i++) {
    value += amplitude * snoise(v);
    v *= 2.0;
    amplitude *= 0.5;
  }
  return value;
}

vec2 mirror(vec2 uv) {
  return 1.0 - abs(1.0 - mod(uv, 2.0));
}

vec2 coverUV(vec2 uv, float imgAspect) {
  float canvasAspect = u_resolution.x / u_resolution.y;
  vec2 scale = (canvasAspect > imgAspect)
    ? vec2(1.0, imgAspect / canvasAspect)
    : vec2(canvasAspect / imgAspect, 1.0);
  return mirror((uv - 0.5) * scale + 0.5);
}

void main() {
  float adjusted = u_progress * (1.0 + 2.0 * u_edge) - u_edge;

  float noise = fbm(v_uv * u_scale + vec2(0.0, u_progress * u_direction)) * 0.5 + 0.5;
  noise = smoothstep(
    0.0,
    2.0,
    length(texture2D(u_to, coverUV(v_uv, u_toAspect)).rgb) + noise
  );

  float mixFactor = 1.0 - smoothstep(adjusted - u_edge, adjusted + u_edge, noise);

  vec2 fromUV = coverUV(
    v_uv + vec2(0.0, noise * u_progress * u_drift * u_direction),
    u_fromAspect
  );
  vec2 toUV = coverUV(
    v_uv + vec2(0.0, noise * (1.0 - u_progress) * -0.5 * u_drift * u_direction),
    u_toAspect
  );

  gl_FragColor = mix(texture2D(u_from, fromUV), texture2D(u_to, toUV), mixFactor);
}
`;

const compile = (gl: WebGLRenderingContext, type: number, src: string) => {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('could not create shader');
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error('shader compile failed: ' + log);
  }
  return shader;
};

const link = (gl: WebGLRenderingContext, vertSrc: string, fragSrc: string) => {
  const vert = compile(gl, gl.VERTEX_SHADER, vertSrc);
  const frag = compile(gl, gl.FRAGMENT_SHADER, fragSrc);
  const program = gl.createProgram();
  if (!program) throw new Error('could not create program');
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  gl.deleteShader(vert);
  gl.deleteShader(frag);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error('program link failed: ' + log);
  }
  return program;
};

const loadAndDecodeImage = async (src: string): Promise<HTMLImageElement> => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.decoding = 'async';
  img.src = src;

  if (typeof img.decode === 'function') {
    await img.decode();
    return img;
  }

  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('could not load ' + src));
  });
  return img;
};

@Component({
  selector: 'app-morph-gallery',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      [class]="'relative w-full overflow-hidden bg-black select-none ' + className"
      [style.height]="height"
      style="contain: layout paint style"
      role="region"
      aria-roledescription="carousel"
      aria-label="Image gallery"
      tabindex="0"
      (keydown)="onKeyDown($event)"
      (pointerdown)="onPointerDown($event)"
      (pointerup)="onPointerUp($event)"
      (focus)="paused = true"
      (blur)="paused = false"
    >
      @if (failed()) {
        <!-- Fallback if WebGL is unavailable: smooth stacked opacity crossfade -->
        @for (item of items; track item.src; let i = $index) {
          <img
            [src]="item.src"
            [alt]="item.alt || ''"
            class="absolute inset-0 block h-full w-full object-cover transition-opacity duration-700 motion-reduce:transition-none"
            style="max-width: none; will-change: opacity"
            [style.opacity]="i === activeIndex() ? 1 : 0"
            [attr.aria-hidden]="i !== activeIndex()"
          />
        }
      } @else {
        <!-- Instant first-frame poster behind canvas (with crossorigin="anonymous" so CORS cache matches WebGL) -->
        @if (!ready() && items[0]) {
          <img
            [src]="items[0].src"
            [alt]="items[0].alt || ''"
            crossorigin="anonymous"
            fetchpriority="high"
            loading="eager"
            decoding="async"
            class="absolute inset-0 block h-full w-full object-cover"
            style="max-width: none"
          />
        }

        <canvas
          #canvasEl
          class="absolute inset-0 block h-full w-full"
          [style.opacity]="ready() ? 1 : 0"
          style="transition: opacity 300ms ease; will-change: opacity"
          aria-hidden="true"
        ></canvas>
      }

      <div
        class="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-56 bg-gradient-to-b from-transparent to-black/65"
        aria-hidden="true"
      ></div>

      @if (arrows && items.length > 1) {
        <button
          type="button"
          class="absolute top-1/2 left-4 sm:left-8 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:pointer-events-none disabled:opacity-25 cursor-pointer"
          (click)="go(activeIndex() - 1)"
          [disabled]="!loop && activeIndex() === 0"
          aria-label="Previous image"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <button
          type="button"
          class="absolute top-1/2 right-4 sm:right-8 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:pointer-events-none disabled:opacity-25 cursor-pointer"
          (click)="go(activeIndex() + 1)"
          [disabled]="!loop && activeIndex() === items.length - 1"
          aria-label="Next image"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      }

      <span class="sr-only" aria-live="polite">
        {{ currentAlt }} — {{ activeIndex() + 1 }} of {{ items.length }}
      </span>
    </section>
  `,
})
export class MorphGalleryComponent implements AfterViewInit, OnChanges, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly ngZone = inject(NgZone);

  @Input({ required: true }) items: MorphItem[] = [];
  @Input() height = '100svh';
  @Input() duration = 1200;
  @Input() noiseScale = 3.5;
  @Input() edge = 0.15;
  @Input() drift = 0.5;
  @Input() loop = true;
  @Input() autoplay = 6000;
  @Input() arrows = true;
  @Input() thumbnails = false;
  @Input() index?: number;
  @Input() defaultIndex = 0;
  @Input() className = '';

  @Output() indexChange = new EventEmitter<number>();

  @ViewChild('canvasEl') canvasRef?: ElementRef<HTMLCanvasElement>;

  readonly activeIndex = signal(0);
  readonly ready = signal(false);
  readonly failed = signal(false);
  paused = false;

  private gl: WebGLRenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private buffer: WebGLBuffer | null = null;
  private textures: (WebGLTexture | null)[] = [];
  private texturePromises: (Promise<WebGLTexture | null> | null)[] = [];
  private aspects: number[] = [];
  private uniforms: Record<string, WebGLUniformLocation | null> = {};
  private fromIdx = 0;
  private toIdx = 0;
  private progress = 1;
  private direction = 1;
  private startedAt = 0;
  private raf = 0;
  private autoplayTimer?: number;
  private resizeObserver?: ResizeObserver;
  private swipeStartX: number | null = null;
  private reducedMotion = false;
  private mq?: MediaQueryList;
  private transitionToken = 0;
  private destroyed = false;

  private readonly onVisibilityChange = () => {
    this.paused = document.hidden;
  };

  private readonly onMotionChange = (e: MediaQueryListEvent) => {
    this.reducedMotion = e.matches;
  };

  private readonly onContextLost = (e: Event) => {
    e.preventDefault();
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
  };

  private readonly onContextRestored = () => {
    void this.initWebGL();
  };

  get currentAlt(): string {
    const cur = this.items[this.activeIndex()];
    return cur ? cur.alt ?? 'Image ' + (this.activeIndex() + 1) : '';
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['index'] && this.index !== undefined) {
      const wrapped = wrapIndex(this.index, this.items.length, this.loop);
      if (wrapped !== this.activeIndex()) {
        void this.startMorphTo(wrapped, false);
      }
    }
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId) || this.items.length === 0) return;

    const initial = wrapIndex(
      this.index ?? this.defaultIndex,
      this.items.length,
      this.loop
    );
    this.activeIndex.set(initial);
    this.fromIdx = initial;
    this.toIdx = initial;

    this.ngZone.runOutsideAngular(() => {
      this.mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.reducedMotion = this.mq.matches;
      this.mq.addEventListener('change', this.onMotionChange);
      document.addEventListener('visibilitychange', this.onVisibilityChange);

      void this.initWebGL();

      if (this.autoplay > 0 && this.items.length > 1) {
        this.autoplayTimer = window.setInterval(() => {
          if (!this.paused && !document.hidden && !this.reducedMotion) {
            const next = wrapIndex(this.activeIndex() + 1, this.items.length, this.loop);
            void this.startMorphTo(next, true);
          }
        }, Math.max(this.autoplay, 600));
      }
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    if (isPlatformBrowser(this.platformId)) {
      document.removeEventListener('visibilitychange', this.onVisibilityChange);
      this.mq?.removeEventListener('change', this.onMotionChange);
    }
    if (this.raf) cancelAnimationFrame(this.raf);
    if (this.autoplayTimer !== undefined) clearInterval(this.autoplayTimer);
    this.resizeObserver?.disconnect();
    const canvas = this.canvasRef?.nativeElement;
    if (canvas) {
      canvas.removeEventListener('webglcontextlost', this.onContextLost);
      canvas.removeEventListener('webglcontextrestored', this.onContextRestored);
    }
    if (this.gl) {
      this.textures.forEach((t) => t && this.gl?.deleteTexture(t));
      if (this.buffer) this.gl.deleteBuffer(this.buffer);
      if (this.program) this.gl.deleteProgram(this.program);
    }
  }

  onPointerDown(e: PointerEvent): void {
    this.swipeStartX = e.clientX;
  }

  onPointerUp(e: PointerEvent): void {
    const startX = this.swipeStartX;
    this.swipeStartX = null;
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 48) {
      this.go(this.activeIndex() + (dx < 0 ? 1 : -1));
    }
  }

  onKeyDown(e: KeyboardEvent): void {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      this.go(this.activeIndex() - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      this.go(this.activeIndex() + 1);
    }
  }

  go(next: number): void {
    const wrapped = wrapIndex(next, this.items.length, this.loop);
    if (wrapped === this.activeIndex()) return;
    void this.startMorphTo(wrapped, true);
  }

  private ensureTexture(idx: number): Promise<WebGLTexture | null> {
    if (this.textures[idx]) return Promise.resolve(this.textures[idx]);
    if (this.texturePromises[idx]) return this.texturePromises[idx]!;
    const gl = this.gl;
    const item = this.items[idx];
    if (!gl || !item) return Promise.resolve(null);

    const p = loadAndDecodeImage(item.src)
      .then((img) => {
        if (this.destroyed || !this.gl) return null;
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        this.textures[idx] = tex;
        this.aspects[idx] = img.naturalWidth / Math.max(img.naturalHeight, 1);
        return tex;
      })
      .catch(() => null);

    this.texturePromises[idx] = p;
    return p;
  }

  private async startMorphTo(next: number, emitEvent: boolean): Promise<void> {
    const token = ++this.transitionToken;

    // Wait until the target texture is decoded & uploaded to GPU BEFORE morphing
    if (!this.failed() && this.gl) {
      await this.ensureTexture(next);
    }
    if (this.destroyed || token !== this.transitionToken) return;

    const prev = this.activeIndex();
    const n = this.items.length;
    const forward = this.loop
      ? ((next - prev + n) % n) * 2 <= n
      : next > prev;

    this.fromIdx = prev;
    this.toIdx = next;
    this.direction = forward ? 1 : -1;
    this.progress = this.reducedMotion ? 1 : 0;
    this.startedAt = performance.now();

    this.ngZone.run(() => {
      this.activeIndex.set(next);
      if (emitEvent) {
        this.indexChange.emit(next);
      }
    });

    this.ngZone.runOutsideAngular(() => {
      this.kickRender();
      // Preload & upload the next-next slide while idle
      if (this.items.length > 2) {
        const afterNext = wrapIndex(next + 1, this.items.length, this.loop);
        void this.ensureTexture(afterNext);
      }
    });
  }

  private kickRender(): void {
    if (this.destroyed || !this.gl || !this.program) return;
    if (this.raf) return;
    const frame = () => {
      this.raf = 0;
      if (this.destroyed) return;
      this.draw();
      if (this.progress < 1) {
        this.raf = requestAnimationFrame(frame);
      }
    };
    this.raf = requestAnimationFrame(frame);
  }

  private async initWebGL(): Promise<void> {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    const gl =
      canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
      }) ??
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);
    if (!gl) {
      this.ngZone.run(() => this.failed.set(true));
      return;
    }

    canvas.addEventListener('webglcontextlost', this.onContextLost);
    canvas.addEventListener('webglcontextrestored', this.onContextRestored);

    try {
      this.gl = gl;
      this.program = link(gl, VERT, FRAG);
      gl.useProgram(this.program);

      this.buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW
      );
      const loc = gl.getAttribLocation(this.program, 'a_position');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      for (const name of [
        'from', 'to', 'progress', 'resolution',
        'fromAspect', 'toAspect', 'scale', 'direction', 'edge', 'drift',
      ]) {
        this.uniforms[name] = gl.getUniformLocation(this.program, 'u_' + name);
      }

      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

      const resize = () => {
        const w = Math.round(canvas.clientWidth);
        const h = Math.round(canvas.clientHeight);
        if (w === 0 || h === 0 || (canvas.width === w && canvas.height === h)) return;
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
        this.draw();
      };
      this.resizeObserver = new ResizeObserver(resize);
      this.resizeObserver.observe(canvas);
      resize();

      this.textures = this.items.map(() => null);
      this.texturePromises = this.items.map(() => null);
      this.aspects = this.items.map(() => 16 / 9);

      // Load slide 0 immediately, render first frame, then pre-upload slide 1 right away
      const firstTex = await this.ensureTexture(this.activeIndex());
      if (this.destroyed) return;
      if (!firstTex) {
        this.ngZone.run(() => this.failed.set(true));
        return;
      }

      resize();
      this.draw();
      this.ngZone.run(() => this.ready.set(true));

      // Preload slide 1 immediately so the very first morph has 0ms decode/upload delay
      if (this.items.length > 1) {
        const nextIdx = wrapIndex(this.activeIndex() + 1, this.items.length, this.loop);
        void this.ensureTexture(nextIdx);
      }
    } catch {
      if (!this.destroyed) {
        this.ngZone.run(() => this.failed.set(true));
      }
    }
  }

  private draw(): void {
    const gl = this.gl;
    const canvas = this.canvasRef?.nativeElement;
    if (!gl || !canvas || !this.program) return;

    if (this.progress < 1) {
      const span = this.reducedMotion ? 0 : Math.max(this.duration, 1);
      const elapsed = performance.now() - this.startedAt;
      const raw = span === 0 ? 1 : Math.min(elapsed / span, 1);
      this.progress = raw >= 1 ? 1 : easeInOutCubic(raw);
    }

    const pick = (i: number) => this.textures[i] ?? this.textures.find((t) => t) ?? null;
    const fromTex = pick(this.fromIdx);
    const toTex = pick(this.toIdx);
    if (!fromTex || !toTex) return;

    gl.useProgram(this.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, fromTex);
    gl.uniform1i(this.uniforms['from'], 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, toTex);
    gl.uniform1i(this.uniforms['to'], 1);

    gl.uniform1f(this.uniforms['progress'], this.progress);
    gl.uniform2f(this.uniforms['resolution'], canvas.width, canvas.height);
    gl.uniform1f(this.uniforms['fromAspect'], this.aspects[this.fromIdx] ?? 1);
    gl.uniform1f(this.uniforms['toAspect'], this.aspects[this.toIdx] ?? 1);
    gl.uniform1f(this.uniforms['scale'], this.noiseScale);
    gl.uniform1f(this.uniforms['direction'], this.direction);
    gl.uniform1f(this.uniforms['edge'], Math.max(this.edge, 0.001));
    gl.uniform1f(this.uniforms['drift'], this.drift);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}

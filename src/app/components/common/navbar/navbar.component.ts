import {
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import {
  LucideAngularModule,
  Plane,
  Hotel,
  Palmtree,
  FileCheck2,
  Compass,
  PhoneCall,
  User,
  Menu,
  X,
  LogOut,
  Briefcase,
  Sun,
  Moon,
  ChevronDown,
  LayoutDashboard,
} from 'lucide-angular';
import { TravelBookingService } from '../../../services/travel-booking.service';
import {
  RubberSegmentComponent,
  RubberSegmentItem,
} from '../rubber-segment/rubber-segment.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, RubberSegmentComponent],
  template: `
    <header
      [class]="
        'fixed top-0 inset-x-0 z-50 pointer-events-none transition-all duration-500 ' +
        (useGlassDock
          ? 'pt-2.5 sm:pt-3 px-3 sm:px-6 lg:px-8'
          : 'pt-3 sm:pt-4 px-4 sm:px-6 lg:px-8')
      "
    >
      <div
        [class]="
          'max-w-7xl mx-auto pointer-events-auto transition-all duration-500 flex items-center justify-between gap-2 lg:gap-3 ' +
          (useGlassDock
            ? isLightGlass
              ? 'h-14 px-3 sm:px-4 rounded-full bg-[#F7F4EE]/80 backdrop-blur-2xl saturate-150 border border-[#141311]/12 shadow-[0_12px_40px_-10px_rgba(20,19,17,0.14),0_2px_12px_rgba(20,19,17,0.05),inset_0_1px_1px_rgba(255,255,255,0.6)]'
              : 'h-14 px-3 sm:px-4 rounded-full bg-black/75 backdrop-blur-2xl saturate-150 border border-white/15 shadow-[0_14px_44px_-10px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.18)]'
            : 'h-14 px-1 sm:px-2 bg-transparent')
        "
      >
        <!-- Left: Brand Logo -->
        <a
          routerLink="/"
          (click)="onBrandClick($event)"
          class="flex items-center gap-2.5 group shrink-0 whitespace-nowrap"
        >
          <div
            [style.background]="trackBg"
            [class]="
              'w-9 h-9 rounded-full backdrop-blur-2xl saturate-[180%] flex items-center justify-center transition shrink-0 ' +
              glassBorderShadow +
              ' ' +
              (isLightGlass
                ? 'text-[#0f172a]/85 group-hover:text-[#0f172a]'
                : 'text-[#f8fafc]/85 group-hover:text-white')
            "
          >
            <lucide-icon [img]="PlaneIcon" class="w-3.5 h-3.5 -rotate-12"></lucide-icon>
          </div>
          <div class="flex flex-col justify-center">
            <div class="flex items-center gap-1.5">
              <span
                [class]="
                  'font-serif text-base sm:text-lg font-bold tracking-tight leading-none transition-colors ' +
                  (isLightGlass ? 'text-slate-900' : 'text-white drop-shadow')
                "
              >
                ESZES
              </span>
              <span
                [style.background]="trackBg"
                [class]="
                  'text-[9px] font-bold uppercase tracking-[0.18em] px-2 py-0.5 rounded-full backdrop-blur-2xl transition-colors ' +
                  glassBorderShadow +
                  ' ' +
                  (isLightGlass ? 'text-[#0f172a]/80' : 'text-[#f8fafc]/80')
                "
              >
                TOURS
              </span>
            </div>
            <p
              [class]="
                'hidden xl:block text-[10px] font-medium tracking-wide leading-tight mt-0.5 transition-colors ' +
                (isLightGlass ? 'text-slate-500' : 'text-white/70')
              "
            >
              Global Air Ticketing &amp; Bespoke Holidays
            </p>
          </div>
        </a>

        <!-- Center: Desktop RubberSegment Navigation -->
        <nav
          class="hidden lg:flex items-center justify-center shrink-0"
          aria-label="Primary Navigation"
        >
          <app-rubber-segment
            [items]="rubberSegmentItems"
            [value]="activeNavValue"
            (valueChange)="handleNavigate($event.value)"
            [trackColor]="trackBg"
            [thumbColor]="isLightGlass ? '#0f172a' : '#ffffff'"
            [textColor]="isLightGlass ? '#0f172a' : '#f8fafc'"
            [activeTextColor]="isLightGlass ? '#ffffff' : '#0f172a'"
            size="md"
            [radius]="999"
            [inset]="3"
            [equalSlots]="false"
            [stretch]="100"
            [squash]="3"
            [speed]="1"
            [glide]="75"
            [draggable]="true"
            ariaLabel="Primary Navigation"
            [extraClass]="glassBorderShadow"
          ></app-rubber-segment>
        </nav>

        <!-- Right: Theme Toggle + User Profile Menu -->
        <div class="hidden sm:flex items-center justify-end gap-2 shrink-0 whitespace-nowrap">
          <button
            type="button"
            (click)="booking.toggleTheme()"
            [attr.aria-label]="booking.theme() === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
            [attr.title]="booking.theme() === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
            [style.background]="trackBg"
            [class]="'w-9 inline-flex items-center justify-center shrink-0 ' + glassButtonBase"
          >
            @if (booking.theme() === 'dark') {
              <lucide-icon [img]="SunIcon" class="w-3.5 h-3.5 shrink-0"></lucide-icon>
            } @else {
              <lucide-icon [img]="MoonIcon" class="w-3.5 h-3.5 shrink-0"></lucide-icon>
            }
          </button>

          @if (booking.user(); as u) {
            <div class="relative shrink-0" #profileDropdown>
              <button
                type="button"
                (click)="profileMenuOpen.set(!profileMenuOpen())"
                [style.background]="trackBg"
                [class]="'px-3.5 inline-flex items-center gap-[6px] whitespace-nowrap ' + glassButtonBase"
              >
                <lucide-icon [img]="UserIcon" class="w-3.5 h-3.5 shrink-0"></lucide-icon>
                <span class="whitespace-nowrap">{{ u.name }}</span>
                <lucide-icon
                  [img]="ChevronDownIcon"
                  [class]="
                    'w-3.5 h-3.5 shrink-0 opacity-75 transition-transform duration-200 ' +
                    (profileMenuOpen() ? 'rotate-180' : '')
                  "
                ></lucide-icon>
              </button>

              @if (profileMenuOpen()) {
                <div class="absolute right-0 mt-2 w-56 rounded-2xl bg-slate-950/90 backdrop-blur-2xl border border-white/15 shadow-2xl p-1.5 text-white z-50 space-y-1">
                  <div class="px-3 py-2 border-b border-white/10">
                    <div class="text-[13px] font-semibold text-white">{{ u.name }}</div>
                    <div class="text-[11px] text-sky-300 truncate mt-0.5">{{ u.tier }}</div>
                  </div>
                  <button
                    type="button"
                    (click)="profileMenuOpen.set(false); handleNavigate('/dashboard')"
                    class="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[13px] font-medium text-slate-200 hover:bg-white/10 hover:text-white transition text-left cursor-pointer"
                  >
                    <lucide-icon [img]="LayoutDashboardIcon" class="w-3.5 h-3.5 text-sky-300"></lucide-icon>
                    <span>My Profile &amp; Bookings</span>
                  </button>
                  <button
                    type="button"
                    (click)="profileMenuOpen.set(false); booking.logoutUser()"
                    class="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[13px] font-medium text-rose-300 hover:bg-rose-500/15 hover:text-rose-200 transition text-left cursor-pointer"
                  >
                    <lucide-icon [img]="LogOutIcon" class="w-3.5 h-3.5"></lucide-icon>
                    <span>Sign Out</span>
                  </button>
                </div>
              }
            </div>
          } @else {
            <div class="flex items-center gap-2">
              <button
                type="button"
                (click)="booking.setIsAuthModalOpen(true)"
                [style.background]="trackBg"
                [class]="'px-3.5 inline-flex items-center gap-[6px] ' + glassButtonBase"
              >
                <span>Login</span>
              </button>
              <button
                type="button"
                (click)="booking.setIsAuthModalOpen(true)"
                [class]="
                  'h-9 px-3.5 rounded-full text-[13px] font-semibold leading-none shadow-md transition inline-flex items-center gap-[6px] cursor-pointer ' +
                  (isLightGlass
                    ? 'bg-[#0f172a] text-white hover:bg-slate-800'
                    : 'bg-white text-[#0f172a] hover:bg-sky-50')
                "
              >
                <lucide-icon [img]="UserIcon" class="w-3.5 h-3.5 shrink-0"></lucide-icon>
                <span>Register</span>
              </button>
            </div>
          }
        </div>

        <!-- Mobile Hamburger Button -->
        <button
          type="button"
          (click)="mobileMenuOpen.set(!mobileMenuOpen())"
          [style.background]="trackBg"
          [class]="'lg:hidden w-9 inline-flex items-center justify-center ' + glassButtonBase"
          aria-label="Toggle Menu"
        >
          @if (mobileMenuOpen()) {
            <lucide-icon [img]="XIcon" class="w-4 h-4"></lucide-icon>
          } @else {
            <lucide-icon [img]="MenuIcon" class="w-4 h-4"></lucide-icon>
          }
        </button>
      </div>

      <!-- Mobile Drawer -->
      @if (mobileMenuOpen()) {
        <div class="lg:hidden pointer-events-auto mt-2 mx-auto max-w-md rounded-3xl border border-white/20 bg-slate-950/85 backdrop-blur-2xl px-4 pt-3 pb-5 space-y-3 shadow-2xl text-white">
          <div class="grid grid-cols-2 gap-2">
            @for (item of navItems; track item.path) {
              <button
                type="button"
                (click)="handleNavigate(item.path)"
                [class]="
                  'flex items-center gap-2 p-2.5 rounded-xl text-[13px] font-semibold text-left ' +
                  (currentPath() === item.path
                    ? 'bg-white text-slate-950'
                    : 'bg-white/10 text-slate-200')
                "
              >
                <lucide-icon [img]="item.icon" class="w-3.5 h-3.5"></lucide-icon>
                <span>{{ item.label }}</span>
              </button>
            }
          </div>
          <div class="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              (click)="booking.toggleTheme()"
              class="h-9 px-3.5 rounded-xl bg-white/10 text-white text-[13px] font-semibold flex items-center gap-1.5"
            >
              @if (booking.theme() === 'dark') {
                <lucide-icon [img]="SunIcon" class="w-3.5 h-3.5"></lucide-icon>
                <span>Light Mode</span>
              } @else {
                <lucide-icon [img]="MoonIcon" class="w-3.5 h-3.5"></lucide-icon>
                <span>Dark Mode</span>
              }
            </button>
            <button
              type="button"
              (click)="handleNavigate('/dashboard')"
              class="flex-1 h-9 px-3.5 rounded-xl bg-white text-slate-950 text-[13px] font-semibold flex items-center justify-center"
            >
              {{ booking.user() ? booking.user()!.name + ' Profile' : 'Customer Dashboard' }}
            </button>
          </div>
        </div>
      }
    </header>
  `,
})
export class NavbarComponent implements OnInit, OnDestroy {
  readonly booking = inject(TravelBookingService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('profileDropdown') profileDropdownRef?: ElementRef<HTMLDivElement>;

  readonly mobileMenuOpen = signal(false);
  readonly profileMenuOpen = signal(false);
  readonly scrolled = signal(false);
  readonly currentPath = signal('/');

  private routerSub?: Subscription;

  readonly PlaneIcon = Plane;
  readonly UserIcon = User;
  readonly MenuIcon = Menu;
  readonly XIcon = X;
  readonly LogOutIcon = LogOut;
  readonly SunIcon = Sun;
  readonly MoonIcon = Moon;
  readonly ChevronDownIcon = ChevronDown;
  readonly LayoutDashboardIcon = LayoutDashboard;

  readonly navItems = [
    { label: 'Home', path: '/', icon: Compass },
    { label: 'Flights', path: '/flights', icon: Plane },
    { label: 'Hotels', path: '/hotels', icon: Hotel },
    { label: 'Holidays', path: '/holidays', icon: Palmtree },
    { label: 'Services', path: '/services', icon: FileCheck2 },
    { label: 'About Us', path: '/about', icon: Briefcase },
    { label: 'Contact', path: '/contact', icon: PhoneCall },
  ];

  readonly rubberSegmentItems: RubberSegmentItem[] = this.navItems.map((item) => ({
    value: item.path,
    label: item.label,
    icon: item.icon,
  }));

  ngOnInit(): void {
    this.currentPath.set(this.router.url.split('?')[0] || '/');
    this.routerSub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => {
        this.currentPath.set(e.urlAfterRedirects.split('?')[0] || '/');
      });

    if (isPlatformBrowser(this.platformId)) {
      this.scrolled.set(window.scrollY > 40);
    }
  }

  ngOnDestroy(): void {
    this.routerSub?.unsubscribe();
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.scrolled.set(window.scrollY > 40);
    }
  }

  @HostListener('document:mousedown', ['$event'])
  onDocumentMouseDown(e: MouseEvent): void {
    if (
      this.profileDropdownRef &&
      !this.profileDropdownRef.nativeElement.contains(e.target as Node)
    ) {
      this.profileMenuOpen.set(false);
    }
  }

  get activeNavValue(): string {
    const p = this.currentPath();
    return (
      this.navItems.find((item) =>
        item.path === '/' ? p === '/' : p.startsWith(item.path)
      )?.path ?? '/'
    );
  }

  get isLightTopPage(): boolean {
    const p = this.currentPath();
    return p !== '/' && !p.startsWith('/holidays');
  }

  get useGlassDock(): boolean {
    return this.scrolled() || this.isLightTopPage;
  }

  get isLightGlass(): boolean {
    return this.useGlassDock && this.booking.theme() === 'light';
  }

  get trackBg(): string {
    return this.isLightGlass
      ? 'rgba(15, 23, 42, 0.06)'
      : this.useGlassDock
        ? 'rgba(255, 255, 255, 0.07)'
        : 'rgba(15, 23, 42, 0.35)';
  }

  get glassBorderShadow(): string {
    return this.isLightGlass
      ? 'border border-slate-900/10 shadow-[inset_0_1px_2px_rgba(15,23,42,0.06)]'
      : 'border border-white/15 shadow-[0_4px_20px_rgba(0,0,0,0.2),inset_0_1px_1px_rgba(255,255,255,0.2)]';
  }

  get glassButtonBase(): string {
    return (
      'h-9 rounded-full backdrop-blur-2xl saturate-[180%] text-[13px] font-semibold leading-none transition-all duration-150 select-none cursor-pointer ' +
      this.glassBorderShadow +
      ' ' +
      (this.isLightGlass
        ? 'text-[#0f172a]/80 hover:text-[#0f172a] active:scale-[0.96]'
        : 'text-[#f8fafc]/80 hover:text-[#f8fafc] active:scale-[0.96]')
    );
  }

  onBrandClick(e: Event): void {
    e.preventDefault();
    this.handleNavigate('/');
  }

  handleNavigate(path: string): void {
    this.mobileMenuOpen.set(false);
    if (this.currentPath() === path) return;
    this.router.navigateByUrl(path);
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}

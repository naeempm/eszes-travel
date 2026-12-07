import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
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
} from 'lucide-react';
import { useTravelBooking } from '../../context/TravelBookingContext';
import RubberSegment from './RubberSegment';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    user,
    setIsAuthModalOpen,
    logoutUser,
    theme,
    toggleTheme,
  } = useTravelBooking();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  // Home and Holidays have full-bleed photographic heroes at the top
  const isLightTopPage =
    location.pathname !== '/' && !location.pathname.startsWith('/holidays');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(e.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    { label: 'Home', path: '/', icon: Compass },
    { label: 'Flights', path: '/flights', icon: Plane },
    { label: 'Hotels', path: '/hotels', icon: Hotel },
    { label: 'Holidays', path: '/holidays', icon: Palmtree },
    { label: 'Services', path: '/services', icon: FileCheck2 },
    { label: 'About Us', path: '/about', icon: Briefcase },
    { label: 'Contact', path: '/contact', icon: PhoneCall },
  ];

  const activeNavValue =
    navItems.find((item) =>
      item.path === '/'
        ? location.pathname === '/'
        : location.pathname.startsWith(item.path)
    )?.path ?? '/';

  const handleNavigate = (path: string) => {
    setMobileMenuOpen(false);
    if (location.pathname === path) return;
    navigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Floating glass dock activates when scrolled or on pages without a dark hero banner
  const useGlassDock = scrolled || isLightTopPage;
  const isLightGlass = useGlassDock && theme === 'light';

  // Exact shared track background, border, shadow, and typography used across all header controls
  const trackBg = isLightGlass
    ? 'rgba(15, 23, 42, 0.06)'
    : useGlassDock
      ? 'rgba(255, 255, 255, 0.07)'
      : 'rgba(15, 23, 42, 0.35)';

  const glassBorderShadow = isLightGlass
    ? 'border border-slate-900/10 shadow-[inset_0_1px_2px_rgba(15,23,42,0.06)]'
    : 'border border-white/15 shadow-[0_4px_20px_rgba(0,0,0,0.2),inset_0_1px_1px_rgba(255,255,255,0.2)]';

  const glassButtonBase = `h-9 rounded-full backdrop-blur-2xl saturate-[180%] text-[13px] font-semibold leading-none transition-all duration-150 select-none cursor-pointer ${glassBorderShadow} ${
    isLightGlass
      ? 'text-[#0f172a]/80 hover:text-[#0f172a] active:scale-[0.96]'
      : 'text-[#f8fafc]/80 hover:text-[#f8fafc] active:scale-[0.96]'
  }`;

  const rubberSegmentItems = navItems.map((item) => {
    const Icon = item.icon;
    return {
      value: item.path,
      label: item.label,
      icon: <Icon className="w-3.5 h-3.5 shrink-0" />,
    };
  });

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 pointer-events-none transition-all duration-500 ${
        useGlassDock ? 'pt-2.5 sm:pt-3 px-3 sm:px-6 lg:px-8' : 'pt-3 sm:pt-4 px-4 sm:px-6 lg:px-8'
      }`}
    >
      <div
        className={`max-w-7xl mx-auto pointer-events-auto transition-all duration-500 flex items-center justify-between gap-2 lg:gap-3 ${
          useGlassDock
            ? isLightGlass
              ? 'h-14 px-3 sm:px-4 rounded-full bg-[#F7F4EE]/80 backdrop-blur-2xl saturate-150 border border-[#141311]/12 shadow-[0_12px_40px_-10px_rgba(20,19,17,0.14),0_2px_12px_rgba(20,19,17,0.05),inset_0_1px_1px_rgba(255,255,255,0.6)]'
              : 'h-14 px-3 sm:px-4 rounded-full bg-black/75 backdrop-blur-2xl saturate-150 border border-white/15 shadow-[0_14px_44px_-10px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.18)]'
            : 'h-14 px-1 sm:px-2 bg-transparent'
        }`}
      >
        {/* Left: Brand Logo (Matched 36px height & glass aesthetic) */}
        <Link
          to="/"
          onClick={(e) => {
            e.preventDefault();
            handleNavigate('/');
          }}
          className="flex items-center gap-2.5 group shrink-0 whitespace-nowrap"
        >
          <div
            style={{ background: trackBg }}
            className={`w-9 h-9 rounded-full backdrop-blur-2xl saturate-[180%] flex items-center justify-center transition shrink-0 ${glassBorderShadow} ${
              isLightGlass
                ? 'text-[#0f172a]/85 group-hover:text-[#0f172a]'
                : 'text-[#f8fafc]/85 group-hover:text-white'
            }`}
          >
            <Plane className="w-3.5 h-3.5 -rotate-12" />
          </div>
          <div className="flex flex-col justify-center">
            <div className="flex items-center gap-1.5">
              <span
                className={`font-serif text-base sm:text-lg font-bold tracking-tight leading-none transition-colors ${
                  isLightGlass ? 'text-slate-900' : 'text-white drop-shadow'
                }`}
              >
                ESZES
              </span>
              <span
                style={{ background: trackBg }}
                className={`text-[9px] font-bold uppercase tracking-[0.18em] px-2 py-0.5 rounded-full backdrop-blur-2xl transition-colors ${glassBorderShadow} ${
                  isLightGlass ? 'text-[#0f172a]/80' : 'text-[#f8fafc]/80'
                }`}
              >
                TOURS
              </span>
            </div>
            <p
              className={`hidden xl:block text-[10px] font-medium tracking-wide leading-tight mt-0.5 transition-colors ${
                isLightGlass ? 'text-slate-500' : 'text-white/70'
              }`}
            >
              Global Air Ticketing & Bespoke Holidays
            </p>
          </div>
        </Link>

        {/* Center: Desktop RubberSegment Navigation */}
        <nav
          className="hidden lg:flex items-center justify-center shrink-0"
          aria-label="Primary Navigation"
        >
          <RubberSegment
            items={rubberSegmentItems}
            value={activeNavValue}
            onChange={(path) => handleNavigate(path)}
            trackColor={trackBg}
            thumbColor={isLightGlass ? '#0f172a' : '#ffffff'}
            textColor={isLightGlass ? '#0f172a' : '#f8fafc'}
            activeTextColor={isLightGlass ? '#ffffff' : '#0f172a'}
            size="md"
            radius={999}
            inset={3}
            equalSlots={false}
            stretch={100}
            squash={3}
            speed={1}
            glide={75}
            draggable
            aria-label="Primary Navigation"
            className={glassBorderShadow}
          />
        </nav>

        {/* Right: Theme Toggle + User Profile Menu (Exact same 36px height, font, icon size & glass track as RubberSegment) */}
        <div className="hidden sm:flex items-center justify-end gap-2 shrink-0 whitespace-nowrap">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            style={{ background: trackBg }}
            className={`w-9 inline-flex items-center justify-center shrink-0 ${glassButtonBase}`}
          >
            {theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Moon className="w-3.5 h-3.5 shrink-0" />
            )}
          </button>

          {user ? (
            <div className="relative shrink-0" ref={profileDropdownRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                style={{ background: trackBg }}
                className={`px-3.5 inline-flex items-center gap-[6px] whitespace-nowrap ${glassButtonBase}`}
              >
                <User className="w-3.5 h-3.5 shrink-0" />
                <span className="whitespace-nowrap">{user.name}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 shrink-0 opacity-75 transition-transform duration-200 ${
                    profileMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-slate-950/90 backdrop-blur-2xl border border-white/15 shadow-2xl p-1.5 text-white z-50 space-y-1">
                  <div className="px-3 py-2 border-b border-white/10">
                    <div className="text-[13px] font-semibold text-white">{user.name}</div>
                    <div className="text-[11px] text-sky-300 truncate mt-0.5">{user.tier}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      handleNavigate('/dashboard');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[13px] font-medium text-slate-200 hover:bg-white/10 hover:text-white transition text-left cursor-pointer"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5 text-sky-300" />
                    <span>My Profile & Bookings</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      logoutUser();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[13px] font-medium text-rose-300 hover:bg-rose-500/15 hover:text-rose-200 transition text-left cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                style={{ background: trackBg }}
                className={`px-3.5 inline-flex items-center gap-[6px] ${glassButtonBase}`}
              >
                <span>Login</span>
              </button>
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                className={`h-9 px-3.5 rounded-full text-[13px] font-semibold leading-none shadow-md transition inline-flex items-center gap-[6px] cursor-pointer ${
                  isLightGlass
                    ? 'bg-[#0f172a] text-white hover:bg-slate-800'
                    : 'bg-white text-[#0f172a] hover:bg-sky-50'
                }`}
              >
                <User className="w-3.5 h-3.5 shrink-0" />
                <span>Register</span>
              </button>
            </div>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{ background: trackBg }}
          className={`lg:hidden w-9 inline-flex items-center justify-center ${glassButtonBase}`}
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden pointer-events-auto mt-2 mx-auto max-w-md rounded-3xl border border-white/20 bg-slate-950/85 backdrop-blur-2xl px-4 pt-3 pb-5 space-y-3 shadow-2xl text-white">
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNavigate(item.path)}
                  className={`flex items-center gap-2 p-2.5 rounded-xl text-[13px] font-semibold text-left ${
                    isActive
                      ? 'bg-white text-slate-950'
                      : 'bg-white/10 text-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
          <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="h-9 px-3.5 rounded-xl bg-white/10 text-white text-[13px] font-semibold flex items-center gap-1.5"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('/dashboard')}
              className="flex-1 h-9 px-3.5 rounded-xl bg-white text-slate-950 text-[13px] font-semibold flex items-center justify-center"
            >
              {user ? `${user.name} Profile` : 'Customer Dashboard'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

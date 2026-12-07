import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { TravelBookingProvider } from './context/TravelBookingContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ToastNotification } from './components/common/ToastNotification';
import { AuthModal } from './components/common/AuthModal';
import { CloudTransitionOverlay } from './components/animations/CloudTransitionOverlay';

const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const FlightBookingPage = lazy(() =>
  import('./pages/FlightBookingPage').then((m) => ({ default: m.FlightBookingPage }))
);
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const HotelBookingPage = lazy(() =>
  import('./pages/HotelBookingPage').then((m) => ({ default: m.HotelBookingPage }))
);
const HolidayPackagesPage = lazy(() =>
  import('./pages/HolidayPackagesPage').then((m) => ({ default: m.HolidayPackagesPage }))
);
const ServicesPage = lazy(() =>
  import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage }))
);
const CustomerDashboardPage = lazy(() =>
  import('./pages/CustomerDashboardPage').then((m) => ({ default: m.CustomerDashboardPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutContactPages').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./pages/AboutContactPages').then((m) => ({ default: m.ContactPage }))
);

const RouteFallback: React.FC = () => (
  <div className="min-h-[60vh] flex items-center justify-center bg-[var(--fc-surface)] text-[var(--fc-ink-muted)] text-sm">
    Loading page…
  </div>
);

export const App: React.FC = () => {
  return (
    <TravelBookingProvider>
      <Router>
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
          {/* Volumetric Cloud Transition Overlay */}
          <CloudTransitionOverlay />

          {/* Global Navigation Bar */}
          <Navbar />

          {/* Main Route Pages */}
          <main className="flex-1">
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/flights" element={<FlightBookingPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/hotels" element={<HotelBookingPage />} />
                <Route path="/holidays" element={<HolidayPackagesPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/dashboard" element={<CustomerDashboardPage />} />
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
              </Routes>
            </Suspense>
          </main>

          {/* Global Footer */}
          <Footer />

          {/* Modals & Notifications */}
          <AuthModal />
          <ToastNotification />
        </div>
      </Router>
    </TravelBookingProvider>
  );
};

export default App;

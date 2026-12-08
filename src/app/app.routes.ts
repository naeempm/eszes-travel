import { Routes } from '@angular/router';
import { HomePageComponent } from './pages/home/home-page.component';

export const routes: Routes = [
  {
    path: '',
    component: HomePageComponent,
    pathMatch: 'full',
  },
  {
    path: 'flights',
    loadComponent: () =>
      import('./pages/flight-booking/flight-booking-page.component').then(
        (m) => m.FlightBookingPageComponent
      ),
  },
  {
    path: 'hotels',
    loadComponent: () =>
      import('./pages/hotel-booking/hotel-booking-page.component').then(
        (m) => m.HotelBookingPageComponent
      ),
  },
  {
    path: 'holidays',
    loadComponent: () =>
      import('./pages/holiday-packages/holiday-packages-page.component').then(
        (m) => m.HolidayPackagesPageComponent
      ),
  },
  {
    path: 'services',
    loadComponent: () =>
      import('./pages/services/services-page.component').then(
        (m) => m.ServicesPageComponent
      ),
  },
  {
    path: 'checkout',
    loadComponent: () =>
      import('./pages/checkout/checkout-page.component').then(
        (m) => m.CheckoutPageComponent
      ),
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./pages/customer-dashboard/customer-dashboard-page.component').then(
        (m) => m.CustomerDashboardPageComponent
      ),
  },
  {
    path: 'admin',
    loadComponent: () =>
      import('./pages/admin-dashboard/admin-dashboard-page.component').then(
        (m) => m.AdminDashboardPageComponent
      ),
  },
  {
    path: 'about',
    loadComponent: () =>
      import('./pages/about-contact/about-page.component').then(
        (m) => m.AboutPageComponent
      ),
  },
  {
    path: 'contact',
    loadComponent: () =>
      import('./pages/about-contact/contact-page.component').then(
        (m) => m.ContactPageComponent
      ),
  },
  {
    path: '**',
    redirectTo: '',
  },
];

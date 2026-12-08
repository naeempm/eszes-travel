import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/common/navbar/navbar.component';
import { FooterComponent } from './components/common/footer/footer.component';
import { AuthModalComponent } from './components/common/auth-modal/auth-modal.component';
import { ToastNotificationComponent } from './components/common/toast-notification/toast-notification.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    NavbarComponent,
    FooterComponent,
    AuthModalComponent,
    ToastNotificationComponent,
  ],
  template: `
    <div class="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 antialiased selection:bg-brand-600 selection:text-white transition-colors duration-300">
      <app-navbar></app-navbar>

      <main class="flex-1 min-h-screen">
        <router-outlet></router-outlet>
      </main>

      <app-footer></app-footer>
      <app-auth-modal></app-auth-modal>
      <app-toast-notification></app-toast-notification>
    </div>
  `,
})
export class AppComponent {}

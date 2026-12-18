import { CommonModule } from '@angular/common';
import { Component, ViewEncapsulation, inject } from '@angular/core';
import { AuthService } from './auth.service';
import { AuthPageComponent } from './features/auth-page.component';
import { BookingsPageComponent } from './features/bookings-page.component';
import { PublishTripComponent } from './features/publish-trip.component';
import { TripSearchComponent } from './features/trip-search.component';
import { AppNotice, PageView, SearchFilters } from './page.models';
import { SiteFooterComponent } from './components/site-footer.component';
import { SiteHeaderComponent } from './components/site-header.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    AuthPageComponent,
    BookingsPageComponent,
    PublishTripComponent,
    TripSearchComponent,
    SiteFooterComponent,
    SiteHeaderComponent
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  encapsulation: ViewEncapsulation.None
})
export class AppComponent {
  readonly auth = inject(AuthService);
  readonly currentYear = new Date().getFullYear();

  view: PageView = 'search';
  notice: AppNotice | null = null;
  searchFilters: SearchFilters = { from: '', to: '', date: '' };

  navigate(view: PageView): void {
    this.view = view;
    this.notice = null;
  }

  setAuthMode(mode: 'login' | 'register'): void {
    this.view = mode;
  }

  showBookings(): void {
    this.notice = null;
    this.view = 'bookings';
  }

  onAuthenticated(): void {
    this.view = 'search';
    this.notice = { message: 'You are signed in. Choose a trip to book.', type: 'success' };
  }

  onTripPublished(filters: SearchFilters): void {
    this.searchFilters = filters;
    this.view = 'search';
    this.notice = { message: 'Your trip is published and ready for bookings.', type: 'success' };
  }

  signOut(): void {
    this.auth.logout();
    this.view = 'search';
    this.notice = { message: 'You have signed out.', type: 'success' };
  }
}

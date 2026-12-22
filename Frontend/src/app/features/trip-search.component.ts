import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../auth.service';
import { AppNotice, PageView, SearchFilters } from '../page.models';
import { TravelRoute } from '../travel.models';
import { TravelService } from '../travel.service';

@Component({
  selector: 'app-trip-search',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './trip-search.component.html'
})
export class TripSearchComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly travel = inject(TravelService);

  @Input() filters: SearchFilters = { from: '', to: '', date: '' };
  @Input() notice: AppNotice | null = null;
  @Output() filtersChange = new EventEmitter<SearchFilters>();
  @Output() noticeChange = new EventEmitter<AppNotice | null>();
  @Output() navigate = new EventEmitter<PageView>();

  readonly today = new Date().toISOString().slice(0, 10);
  cities: string[] = [];
  routes: TravelRoute[] = [];
  seatCounts: Record<string, number> = {};
  from = '';
  to = '';
  travelDate = '';
  loading = false;

  ngOnInit(): void {
    this.from = this.filters.from;
    this.to = this.filters.to;
    this.travelDate = this.filters.date;
    this.travel.getCities().subscribe({
      next: (cities) => {
        this.cities = cities;
      },
      error: () => {
        this.cities = [];
      }
    });
    this.searchTrips(false);
  }

  searchTrips(clearNotice = true): void {
    this.loading = true;
    if (clearNotice) {
      this.noticeChange.emit(null);
    }
    this.filtersChange.emit({ from: this.from, to: this.to, date: this.travelDate });
    this.travel.searchRoutes(this.from, this.to, this.travelDate).subscribe({
      next: (routes) => {
        this.routes = routes;
        for (const route of routes) {
          this.seatCounts[route._id] = this.seatCounts[route._id] || 1;
        }
        this.loading = false;
      },
      error: (error: { error?: { message?: string } }) => {
        this.noticeChange.emit({
          message: error.error?.message || 'We could not load trips. Please try again.',
          type: 'error'
        });
        this.loading = false;
      }
    });
  }

  seatOptions(available: number): number[] {
    return Array.from({ length: Math.min(available, 6) }, (_, index) => index + 1);
  }

  bookTrip(route: TravelRoute): void {
    if (!this.auth.currentUser) {
      this.navigate.emit('login');
      this.noticeChange.emit({ message: 'Sign in to book this trip.', type: 'error' });
      return;
    }

    this.loading = true;
    this.noticeChange.emit(null);
    this.travel.book(route._id, this.seatCounts[route._id] || 1).subscribe({
      next: () => {
        this.loading = false;
        this.noticeChange.emit({
          message: 'Your trip is booked. You can find it under My bookings.',
          type: 'success'
        });
        this.searchTrips(false);
      },
      error: (error: { error?: { message?: string } }) => {
        this.noticeChange.emit({
          message: error.error?.message || 'We could not complete your booking. Please try again.',
          type: 'error'
        });
        this.loading = false;
      }
    });
  }
}

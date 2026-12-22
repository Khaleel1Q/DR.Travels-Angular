import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AppNotice, SearchFilters } from '../page.models';
import { NewTravelRoute } from '../travel.models';
import { TravelService } from '../travel.service';

@Component({
  selector: 'app-publish-trip',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './publish-trip.component.html'
})
export class PublishTripComponent implements OnInit {
  private readonly travel = inject(TravelService);

  @Input() notice: AppNotice | null = null;
  @Output() noticeChange = new EventEmitter<AppNotice | null>();
  @Output() published = new EventEmitter<SearchFilters>();

  readonly today = new Date().toISOString().slice(0, 10);
  cities: string[] = [];
  origin = '';
  destination = '';
  departureAt = '';
  duration = '';
  price = 0;
  availableSeats = 20;
  vehicle = '';
  loading = false;

  ngOnInit(): void {
    this.travel.getCities().subscribe({
      next: (cities) => {
        this.cities = cities;
      },
      error: () => {
        this.cities = [];
      }
    });
  }

  publish(): void {
    const route: NewTravelRoute = {
      origin: this.origin,
      destination: this.destination,
      departureAt: this.departureAt,
      duration: this.duration,
      price: this.price,
      availableSeats: this.availableSeats,
      vehicle: this.vehicle
    };
    this.loading = true;
    this.noticeChange.emit(null);
    this.travel.createRoute(route).subscribe({
      next: () => {
        this.loading = false;
        this.published.emit({
          from: this.origin,
          to: this.destination,
          date: this.departureAt.slice(0, 10)
        });
      },
      error: (error: { error?: { message?: string } }) => {
        this.noticeChange.emit({
          message: error.error?.message || 'We could not publish this trip. Please try again.',
          type: 'error'
        });
        this.loading = false;
      }
    });
  }
}

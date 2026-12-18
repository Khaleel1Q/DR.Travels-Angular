import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Booking, NewTravelRoute, TravelRoute } from './travel.models';

@Injectable({ providedIn: 'root' })
export class TravelService {
  private readonly http = inject(HttpClient);

  searchRoutes(from: string, to: string, date: string): Observable<TravelRoute[]> {
    let params = new HttpParams();
    if (from.trim()) params = params.set('from', from.trim());
    if (to.trim()) params = params.set('to', to.trim());
    if (date) params = params.set('date', date);
    return this.http.get<TravelRoute[]>('/api/routes', { params });
  }

  createRoute(route: NewTravelRoute): Observable<TravelRoute> {
    return this.http.post<TravelRoute>('/api/routes', route);
  }

  book(routeId: string, seats: number): Observable<Booking> {
    return this.http.post<Booking>('/api/bookings', { routeId, seats });
  }

  getMyBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>('/api/bookings/mine');
  }

  getUpcomingBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>('/api/bookings');
  }

  cancelBooking(bookingId: string): Observable<Booking> {
    return this.http.delete<Booking>(`/api/bookings/${bookingId}`);
  }
}

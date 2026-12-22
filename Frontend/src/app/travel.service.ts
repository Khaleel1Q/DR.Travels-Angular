import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Booking, NewTravelRoute, TravelRoute } from './travel.models';
import { environment } from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class TravelService {
  private readonly http = inject(HttpClient);

  getCities(): Observable<string[]> {
    return this.http.get<string[]>(`${environment.apiBaseUrl}/routes/cities`);
  }

  searchRoutes(from: string, to: string, date: string): Observable<TravelRoute[]> {
    let params = new HttpParams();
    if (from.trim()) params = params.set('from', from.trim());
    if (to.trim()) params = params.set('to', to.trim());
    if (date) params = params.set('date', date);
    return this.http.get<TravelRoute[]>(`${environment.apiBaseUrl}/routes`, { params });
  }

  createRoute(route: NewTravelRoute): Observable<TravelRoute> {
    return this.http.post<TravelRoute>(`${environment.apiBaseUrl}/routes`, route);
  }

  book(routeId: string, seats: number): Observable<Booking> {
    return this.http.post<Booking>(`${environment.apiBaseUrl}/bookings`, { routeId, seats });
  }

  getMyBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${environment.apiBaseUrl}/bookings/mine`);
  }

  getUpcomingBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${environment.apiBaseUrl}/bookings`);
  }

  cancelBooking(bookingId: string): Observable<Booking> {
    return this.http.delete<Booking>(`${environment.apiBaseUrl}/bookings/${bookingId}`);
  }
}

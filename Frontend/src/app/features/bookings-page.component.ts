import { CommonModule } from '@angular/common';
import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild, inject } from '@angular/core';
import { AuthService } from '../auth.service';
import { AppNotice, PageView } from '../page.models';
import { Booking } from '../travel.models';
import { TravelService } from '../travel.service';

@Component({
  selector: 'app-bookings-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './bookings-page.component.html'
})
export class BookingsPageComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly travel = inject(TravelService);

  @Input() notice: AppNotice | null = null;
  @Output() noticeChange = new EventEmitter<AppNotice | null>();
  @Output() navigate = new EventEmitter<PageView>();
  @ViewChild('cancelDialog', { static: true }) private cancelDialog!: ElementRef<HTMLDialogElement>;

  bookings: Booking[] = [];
  loading = true;
  cancelingId: string | null = null;
  bookingToCancel: Booking | null = null;
  cancelError = '';

  get isAdmin(): boolean {
    return this.auth.currentUser?.role === 'admin';
  }

  ngOnInit(): void {
    const request = this.isAdmin ? this.travel.getUpcomingBookings() : this.travel.getMyBookings();
    request.subscribe({
      next: (bookings) => {
        this.bookings = bookings;
        this.loading = false;
      },
      error: (error: { error?: { message?: string } }) => {
        this.noticeChange.emit({
          message: error.error?.message || 'We could not load your bookings. Please sign in again.',
          type: 'error'
        });
        this.loading = false;
      }
    });
  }

  isUpcoming(booking: Booking): boolean {
    return new Date(booking.route.departureAt).getTime() > Date.now();
  }

  customerName(booking: Booking): string {
    return typeof booking.customer === 'object' && booking.customer
      ? booking.customer.name
      : 'Traveler';
  }

  requestCancellation(booking: Booking): void {
    this.bookingToCancel = booking;
    this.cancelError = '';
    this.cancelDialog.nativeElement.showModal();
  }

  dismissCancellation(): void {
    if (this.cancelingId) {
      return;
    }
    this.cancelDialog.nativeElement.close();
    this.bookingToCancel = null;
    this.cancelError = '';
  }

  preventCloseWhileCancelling(event: Event): void {
    if (this.cancelingId) {
      event.preventDefault();
    }
  }

  confirmCancellation(): void {
    const booking = this.bookingToCancel;
    if (!booking || this.cancelingId) {
      return;
    }

    this.cancelError = '';
    this.cancelingId = booking._id;
    this.travel.cancelBooking(booking._id).subscribe({
      next: () => {
        this.bookings = this.bookings.map((item) =>
          item._id === booking._id ? { ...item, status: 'cancelled' } : item
        );
        this.cancelingId = null;
        this.bookingToCancel = null;
        this.cancelDialog.nativeElement.close();
        this.noticeChange.emit({
          message: 'Booking cancelled. The seats are available again.',
          type: 'success'
        });
      },
      error: (error: { error?: { message?: string } }) => {
        this.cancelError = error.error?.message || 'We could not cancel this booking. Please try again.';
        this.cancelingId = null;
      }
    });
  }

  onDialogClosed(): void {
    this.bookingToCancel = null;
    this.cancelError = '';
  }
}

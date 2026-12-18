import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AuthService } from '../auth.service';
import { Booking } from '../travel.models';
import { TravelService } from '../travel.service';
import { BookingsPageComponent } from './bookings-page.component';

describe('BookingsPageComponent', () => {
  let fixture: ComponentFixture<BookingsPageComponent>;
  let travel: jasmine.SpyObj<TravelService>;

  const booking: Booking = {
    _id: 'booking-1',
    route: {
      _id: 'route-1',
      origin: 'Bengaluru',
      destination: 'Mysuru',
      departureAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      duration: '3h',
      price: 450,
      availableSeats: 2,
      vehicle: 'AC Coach',
      driverName: 'Test Driver'
    },
    seats: 1,
    total: 450,
    status: 'confirmed',
    createdAt: new Date().toISOString()
  };

  async function createComponent(role: 'customer' | 'admin'): Promise<void> {
    const user = { id: 'user-1', name: 'Test User', email: 'test@example.com', role };
    await TestBed.configureTestingModule({
      imports: [BookingsPageComponent],
      providers: [
        { provide: AuthService, useValue: { currentUser: user } },
        { provide: TravelService, useValue: travel }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(BookingsPageComponent);
  }

  beforeEach(() => {
    travel = jasmine.createSpyObj<TravelService>(
      'TravelService',
      ['getMyBookings', 'getUpcomingBookings', 'cancelBooking']
    );
  });

  it('lets a customer cancel an upcoming booking and shows its cancelled status', async () => {
    travel.getMyBookings.and.returnValue(of([booking]));
    travel.cancelBooking.and.returnValue(of({ ...booking, status: 'cancelled' }));
    await createComponent('customer');

    fixture.detectChanges();
    expect(travel.getMyBookings).toHaveBeenCalled();
    const cancelButton = fixture.nativeElement.querySelector('.cancel-button') as HTMLButtonElement;
    expect(cancelButton).toBeTruthy();

    cancelButton.click();
    fixture.detectChanges();
    const dialog = fixture.nativeElement.querySelector('.cancel-dialog') as HTMLDialogElement;
    expect(dialog.open).toBeTrue();
    const confirmButton = fixture.nativeElement.querySelector('.confirm-cancel-button') as HTMLButtonElement;
    confirmButton.click();
    fixture.detectChanges();

    expect(travel.cancelBooking).toHaveBeenCalledWith(booking._id);
    expect(fixture.nativeElement.textContent).toContain('Cancelled');
    expect(fixture.nativeElement.querySelector('.cancel-button')).toBeNull();
    expect(dialog.open).toBeFalse();
  });

  it('loads the admin booking list for an admin account', async () => {
    travel.getUpcomingBookings.and.returnValue(of([]));
    await createComponent('admin');

    fixture.detectChanges();

    expect(travel.getUpcomingBookings).toHaveBeenCalled();
    expect(travel.getMyBookings).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('Booking management');
  });
});

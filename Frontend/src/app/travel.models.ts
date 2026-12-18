export type UserRole = 'customer' | 'driver' | 'admin';
export type RegistrationRole = 'customer' | 'driver';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface TravelRoute {
  _id: string;
  origin: string;
  destination: string;
  departureAt: string;
  duration: string;
  price: number;
  availableSeats: number;
  vehicle: string;
  driverName: string;
}

export interface NewTravelRoute {
  origin: string;
  destination: string;
  departureAt: string;
  duration: string;
  price: number;
  availableSeats: number;
  vehicle: string;
}

export interface Booking {
  _id: string;
  route: TravelRoute;
  customer?: string | { _id: string; name: string; email: string };
  seats: number;
  total: number;
  status: 'confirmed' | 'cancelled';
  createdAt: string;
}

export type PageView = 'search' | 'login' | 'register' | 'bookings' | 'publish';

export interface AppNotice {
  message: string;
  type: 'success' | 'error';
}

export interface SearchFilters {
  from: string;
  to: string;
  date: string;
}

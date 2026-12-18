import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { AuthResponse, RegistrationRole, User } from './travel.models';
import { environment } from '../environments/environment';

const TOKEN_KEY = 'dr-travels-token';
const USER_KEY = 'dr-travels-user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  currentUser: User | null = this.readUser();

  register(name: string, email: string, password: string, role: RegistrationRole): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiBaseUrl}/auth/register`, { name, email, password, role })
      .pipe(tap((response) => this.saveSession(response)));
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiBaseUrl}/auth/login`, { email, password })
      .pipe(tap((response) => this.saveSession(response)));
  }

  logout(): void {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    this.currentUser = null;
  }

  private saveSession(response: AuthResponse): void {
    sessionStorage.setItem(TOKEN_KEY, response.token);
    sessionStorage.setItem(USER_KEY, JSON.stringify(response.user));
    this.currentUser = response.user;
  }

  private readUser(): User | null {
    const savedUser = sessionStorage.getItem(USER_KEY);
    if (!savedUser || !sessionStorage.getItem(TOKEN_KEY)) {
      return null;
    }
    try {
      const user = JSON.parse(savedUser) as User;
      return user.id && user.name && user.email ? user : null;
    } catch {
      sessionStorage.removeItem(USER_KEY);
      sessionStorage.removeItem(TOKEN_KEY);
      return null;
    }
  }
}

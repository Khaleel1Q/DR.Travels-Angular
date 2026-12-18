import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../auth.service';
import { AppNotice } from '../page.models';
import { RegistrationRole } from '../travel.models';

type AuthView = 'login' | 'register';

@Component({
  selector: 'app-auth-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './auth-page.component.html'
})
export class AuthPageComponent {
  private readonly auth = inject(AuthService);

  @Input() mode: AuthView = 'login';
  @Input() notice: AppNotice | null = null;
  @Output() modeChange = new EventEmitter<AuthView>();
  @Output() noticeChange = new EventEmitter<AppNotice | null>();
  @Output() authenticated = new EventEmitter<void>();

  name = '';
  email = '';
  password = '';
  role: RegistrationRole = 'customer';
  loading = false;

  setMode(mode: AuthView): void {
    this.modeChange.emit(mode);
    this.noticeChange.emit(null);
  }

  submit(): void {
    this.loading = true;
    this.noticeChange.emit(null);
    const request = this.mode === 'register'
      ? this.auth.register(this.name, this.email, this.password, this.role)
      : this.auth.login(this.email, this.password);

    request.subscribe({
      next: () => {
        this.loading = false;
        this.name = '';
        this.email = '';
        this.password = '';
        this.authenticated.emit();
      },
      error: (error: { error?: { message?: string } }) => {
        this.noticeChange.emit({
          message: error.error?.message || 'We could not complete sign in. Please try again.',
          type: 'error'
        });
        this.loading = false;
      }
    });
  }
}

import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Api } from '../core/api';
import { Auth } from '../core/auth';
import { errorText } from '../core/util';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  template: `
    <h1>Gym Tracker</h1>
    <form class="card" (ngSubmit)="login()">
      <label>Username <input name="u" [(ngModel)]="username" autocomplete="username" required /></label>
      <label>Password <input name="p" type="password" [(ngModel)]="password" autocomplete="current-password" required /></label>
      @if (error()) { <p class="error">{{ error() }}</p> }
      <button class="primary" [disabled]="busy()">{{ busy() ? 'Signing in…' : 'Sign in' }}</button>
    </form>
  `,
})
export class LoginPage {
  private api = inject(Api);
  private auth = inject(Auth);
  private router = inject(Router);
  username = '';
  password = '';
  busy = signal(false);
  error = signal('');

  async login() {
    this.busy.set(true);
    this.error.set('');
    this.auth.set(this.username.trim(), this.password);
    try {
      await this.api.me();
      this.router.navigate(['/']);
    } catch (e) {
      this.auth.clear();
      this.error.set((e as { status?: number }).status === 401 ? 'Wrong username or password.' : errorText(e));
    } finally {
      this.busy.set(false);
    }
  }
}

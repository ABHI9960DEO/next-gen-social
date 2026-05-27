import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, from, Observable, switchMap, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, AuthResponse } from '../models/user.model';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly base = environment.authServiceUrl + '/api/auth';
  private _isLoggedIn$ = new BehaviorSubject<boolean>(false);
  isLoggedIn$ = this._isLoggedIn$.asObservable();

  constructor(private http: HttpClient, private storage: StorageService) {
    this.checkLoginState();
  }

  private async checkLoginState() {
    const token = await this.storage.getToken();
    this._isLoggedIn$.next(!!token);
  }

  register(username: string, email: string, password: string, phoneNumber?: string): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.base}/register`, {
      username, email, password, phoneNumber
    }).pipe(
      tap(res => {
        if (res.success) this.saveSession(res.data);
      })
    );
  }

  login(usernameOrEmail: string, password: string): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.base}/login`, {
      usernameOrEmail, password
    }).pipe(
      tap(res => {
        if (res.success) this.saveSession(res.data);
      })
    );
  }

  private saveSession(data: AuthResponse) {
    from(this.storage.setToken(data.token)).subscribe();
    from(this.storage.setUser(data.userId, data.username)).subscribe();
    this._isLoggedIn$.next(true);
  }

  logout(): Observable<void> {
    return from(this.storage.clear()).pipe(
      tap(() => this._isLoggedIn$.next(false))
    );
  }

  async isAuthenticated(): Promise<boolean> {
    const token = await this.storage.getToken();
    return !!token;
  }
}
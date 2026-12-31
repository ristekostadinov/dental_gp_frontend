import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../envinronments/environment';
import { CurrentUser } from '../domains/CurrentUser';
import { RoleName } from '../domains/Role';

const STORAGE_KEY = 'currentUser';

/** Thrown when the password is right but the account belongs to a patient. */
export class NotStaffError extends Error {}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<CurrentUser | null>(readStoredUser());
  currentUser = this.currentUserSubject.asObservable();

  constructor(private _http: HttpClient) {}

  get currentUserValue(): CurrentUser | null {
    return this.currentUserSubject.value;
  }

  get isSuperAdmin(): boolean {
    return this.hasRole('SUPER_ADMIN');
  }

  /** Admins and the super admin manage everything; clinic staff only see appointments. */
  get isAdmin(): boolean {
    return this.isSuperAdmin || this.hasRole('ADMIN');
  }

  login(email: string, password: string): Observable<CurrentUser> {
    return this._http.post<CurrentUser>(`${environment.apiUrl}api/v1/auth/sign_in`, { email, password })
      .pipe(tap((user) => {
        if (!user.roles?.some((role) => role.name !== 'PATIENT')) {
          throw new NotStaffError();
        }
        // Kept in local storage so the user stays logged in after a page refresh
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
        this.currentUserSubject.next(user);
      }));
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.currentUserSubject.next(null);
  }

  signUp(rawValue: any) {
    return this._http.post<any>(`${environment.apiUrl}api/v1/auth/sign_up`, rawValue);
  }

  private hasRole(name: RoleName): boolean {
    return this.currentUserValue?.roles?.some((role) => role.name === name) ?? false;
  }
}

function readStoredUser(): CurrentUser | null {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  } catch {
    return null;
  }
}

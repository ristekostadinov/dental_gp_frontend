import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** Sends visitors who aren't logged in to the login page. */
export const authGuard: CanActivateFn = () =>
  inject(AuthService).currentUserValue?.token ? true : inject(Router).createUrlTree(['/login']);

/** Sends clinic staff back to appointments, the only section the backend lets them manage. */
export const adminGuard: CanActivateFn = () =>
  inject(AuthService).isAdmin ? true : inject(Router).createUrlTree(['/appointments']);

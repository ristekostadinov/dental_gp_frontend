import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { RoleName } from './domains/Role';

/** Test setup: the app's real routes, logged in with the given role, and no real requests. */
export function setUp(role?: RoleName): HttpTestingController {
  localStorage.removeItem('currentUser');
  if (role) {
    const user = { token: 't', username: 'me', email: 'me@example.com', roles: [{ id: 1, name: role }] };
    localStorage.setItem('currentUser', JSON.stringify(user));
  }
  TestBed.configureTestingModule({
    providers: [provideRouter(routes, withComponentInputBinding()), provideHttpClient(), provideHttpClientTesting()],
  });
  return TestBed.inject(HttpTestingController);
}

export const api = (path: string) => (request: { url: string }) =>
  request.url.split('?')[0] === `http://localhost:8080/api/${path}`;

export const page = <T>(content: T[]) => ({ content, totalElements: content.length, totalPages: 1, size: 1, number: 0 });

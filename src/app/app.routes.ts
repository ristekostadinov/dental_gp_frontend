import { Routes } from '@angular/router';
import { RegisterComponent } from './components/register/register.component';
import { LoginComponent } from './components/login/login.component';
import { UsersComponent } from './components/users/users.component';
import { section } from './section';
import { authGuard } from './guards/AuthGuard';
import { NavComponent } from './components/shared/nav/nav.component';

export const routes: Routes = [
  // Redirect the root path to /login
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full',
  },

  // Protected routes under NavComponent
  {
    path: '',
    component: NavComponent,
    canActivate: [authGuard],
    children: [
      { matcher: section('users'), component: UsersComponent },
      {
        matcher: section('patients'),
        loadComponent: () => import('./components/patients/patients.component').then((m) => m.PatientsComponent),
      },
      {
        matcher: section('clinics'),
        loadComponent: () => import('./components/clinics/clinics.component').then((m) => m.ClinicsComponent),
      },
      {
        path: 'appointment-calendar',
        loadComponent: () =>
          import('./components/appointment-calendar/appointment-calendar.component').then((m) => m.AppointmentCalendarComponent),
      },
      {
        matcher: section('categories'),
        loadComponent: () => import('./components/categories/categories.component').then((m) => m.CategoriesComponent),
      },
      {
        matcher: section('services'),
        loadComponent: () => import('./components/services/services.component').then((m) => m.ServicesComponent),
      },
      {
        path: 'cities',
        loadComponent: () => import('./components/cities/cities.component').then((m) => m.CitiesComponent),
      },
    ],
  },

  // Public routes
  {
    path: 'register',
    component: RegisterComponent,
  },
  {
    path: 'login',
    component: LoginComponent,
  },

  // Optional: catch-all for unknown routes
  {
    path: '**',
    redirectTo: '/login',
  },
];

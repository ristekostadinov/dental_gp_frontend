import { Routes } from '@angular/router';
import { RegisterComponent } from './components/register/register.component';
import { LoginComponent } from './components/login/login.component';
import { AppointmentsComponent } from './components/appointments/appointments.component';
import { section } from './section';
import { adminGuard, authGuard } from './guards/AuthGuard';
import { NavComponent } from './components/shared/nav/nav.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/appointments',
    pathMatch: 'full',
  },

  // Protected routes under NavComponent
  {
    path: '',
    component: NavComponent,
    canActivate: [authGuard],
    children: [
      // The page after logging in, so it isn't lazy
      { matcher: section('appointments'), component: AppointmentsComponent },
      {
        matcher: section('users'),
        canActivate: [adminGuard],
        loadComponent: () => import('./components/users/users.component').then((m) => m.UsersComponent),
      },
      {
        matcher: section('patients'),
        canActivate: [adminGuard],
        loadComponent: () => import('./components/patients/patients.component').then((m) => m.PatientsComponent),
      },
      {
        matcher: section('clinics'),
        canActivate: [adminGuard],
        loadComponent: () => import('./components/clinics/clinics.component').then((m) => m.ClinicsComponent),
      },
      {
        matcher: section('categories'),
        canActivate: [adminGuard],
        loadComponent: () => import('./components/categories/categories.component').then((m) => m.CategoriesComponent),
      },
      {
        matcher: section('services'),
        canActivate: [adminGuard],
        loadComponent: () => import('./components/services/services.component').then((m) => m.ServicesComponent),
      },
      {
        path: 'cities',
        canActivate: [adminGuard],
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

  // Unknown addresses; the guard sends visitors who aren't logged in to /login
  {
    path: '**',
    redirectTo: '/appointments',
  },
];

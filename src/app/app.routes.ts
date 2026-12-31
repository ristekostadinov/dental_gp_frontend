import { Routes } from '@angular/router';
import { RegisterComponent } from './components/register/register.component';
import { LoginComponent } from './components/login/login.component';
import { AdminComponent } from './components/admin/admin.component';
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
      { path: 'admin-panel', component: AdminComponent },
      {
        path: 'admin-panel/edit-user/:id',
        loadComponent: () =>
          import('./components/edit-user/edit-user.component').then((m) => m.EditUserComponent),
      },
      {
        path: 'patient-list',
        loadComponent: () =>
          import('./components/patient-list/patient-list.component').then((m) => m.PatientListComponent),
      },
      {
        path: 'create-patient',
        loadComponent: () =>
          import('./components/create-patient/create-patient.component').then((m) => m.CreatePatientComponent),
      },
      {
        path: 'patient-list/edit-patient/:id',
        loadComponent: () =>
          import('./components/edit-patient/edit-patient.component').then((m) => m.EditPatientComponent),
      },
      {
        path: 'resource-list',
        loadComponent: () =>
          import('./components/resource-list/resource-list.component').then((m) => m.ResourceListComponent),
      },
      {
        path: 'create-resource',
        loadComponent: () =>
          import('./components/create-resource/create-resource.component').then((m) => m.CreateResourceComponent),
      },
      {
        path: 'resource-list/edit-resource/:id',
        loadComponent: () =>
          import('./components/edit-resource/edit-resource.component').then((m) => m.EditResourceComponent),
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

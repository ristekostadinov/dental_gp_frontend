import { Routes } from '@angular/router';
import { RegisterComponent } from './components/register/register.component';
import { LoginComponent } from './components/login/login.component';
import { AdminComponent } from './components/admin/admin.component';
import { AuthGuard } from './guards/AuthGuard';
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
    canActivate: [AuthGuard],
    canActivateChild: [AuthGuard],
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
        path: 'category-list',
        loadComponent: () =>
          import('./components/categories-list/categories-list.component').then((m) => m.CategoriesListComponent),
      },
      {
        path: 'create-category',
        loadComponent: () =>
          import('./components/create-category/create-category.component').then((m) => m.CreateCategoryComponent),
      },
      {
        path: 'category-list/edit-category/:id',
        loadComponent: () =>
          import('./components/edit-category/edit-category.component').then((m) => m.EditCategoryComponent),
      },
      {
        path: 'dental-service-list',
        loadComponent: () =>
          import('./components/dental-service-list/dental-service-list.component').then((m) => m.DentalServiceListComponent),
      },
      {
        path: 'create-dental-service',
        loadComponent: () =>
          import('./components/create-dental-service/create-dental-service.component').then((m) => m.CreateDentalServiceComponent),
      },
      {
        path: 'dental-service-list/edit-dental-service/:id',
        loadComponent: () =>
          import('./components/edit-dental-service/edit-dental-service.component').then((m) => m.EditDentalServiceComponent),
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
        path: 'location-list',
        loadComponent: () =>
          import('./components/location-list/location-list.component').then((m) => m.LocationListComponent),
      },
      {
        path: 'location-list/location/:id',
        loadComponent: () =>
          import('./components/location-preview/location-preview.component').then((m) => m.LocationPreviewComponent),
      },
      {
        path: 'appointment-calendar',
        loadComponent: () =>
          import('./components/appointment-calendar/appointment-calendar.component').then((m) => m.AppointmentCalendarComponent),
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

# What the redesign changed

The redesign (pull request #14, December 2026) replaced almost every screen. Use this page to find where old code went. [Components](components.md) describes how the new code works.

The main idea: each entity used to have separate list, create and edit pages. Now it has one section with a list and a side panel, and the panel handles both adding and editing.

## Components

| Old | New |
|---|---|
| `patient-list`, `create-patient`, `edit-patient` | `patients/` |
| `resource-list`, `create-resource`, `edit-resource` | `clinics/` |
| `dental-service-list`, `create-dental-service`, `edit-dental-service` | `services/` |
| `categories-list`, `create-category`, `edit-category` | `categories/` |
| `location-list` | `cities/` |
| `admin`, `edit-user` | `users/`, which can now also add users |
| `appointment-calendar` (an empty stub) | `appointments/` |
| `home`, `location-preview` | Removed |
| `login`, `register`, `shared/nav` | Kept and restyled |

New shared parts are in `components/shared/`.

## Addresses

| Old | New |
|---|---|
| `/patient-list` | `/patients` |
| `/create-patient` | `/patients/new` |
| `/patient-list/edit-patient/5` | `/patients/5` |
| `/resource-list` | `/clinics` |
| `/dental-service-list` | `/services` |
| `/category-list` | `/categories` |
| `/location-list` | `/cities` |
| `/admin-panel` | `/users` |
| `/appointment-calendar` | `/appointments`, now the page after login |

Creating and editing follow the patients example in every section. Old addresses don't redirect to their new page; like any unknown address, they open Appointments.

## Other code

| Old | New |
|---|---|
| `services/guards/auth.guard.ts` | Removed; it duplicated `guards/AuthGuard.ts` |
| `AuthGuard` class | `authGuard` and `adminGuard` functions in `guards/AuthGuard.ts` |
| `broadcast.service.ts` | Removed |
| Reading `currentUser` from local storage | `AuthService`: `currentUserValue`, `isAdmin`, `isSuperAdmin` |
| `custom-theme.scss` and a CSS file per component | `src/styles.css` and Tailwind classes |

## Packages

- **Added:** Tailwind 4 with its PostCSS plugin, and the Onest font.
- **Removed:** `@angular/material`, `@angular/cdk`, `@angular/animations`, `@angular/platform-browser-dynamic`, `bootstrap` and `save`.

## Behaviour

- Clinic staff see only Appointments, and patient accounts can't log in.
- Only the super admin can change admin accounts.
- Every section except Appointments loads when it is first opened. With the removed packages, this cut the initial download from 1.26 MB to 457 kB.
- Passwords and login tokens are no longer written to the browser console.

## Finding the old code

The last commit before the redesign is `1755596`. To see an old file:

```bash
git show 1755596:src/app/components/patient-list/patient-list.component.ts
```

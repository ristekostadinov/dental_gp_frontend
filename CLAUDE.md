# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Angular 22 single-page app (standalone components, Tailwind 4) where a dental practice's admins and clinic staff manage appointments, patients and clinics. It is only the frontend: it needs a REST backend, kept outside this repo, at `http://localhost:8080/`.

## Commands

```bash
npm start                                   # dev server on http://localhost:4200
npx ng serve --configuration mk             # dev server with the Macedonian locale
npx ng build --configuration development    # quickest full type/template check
npm run build                               # production build (fails above a 1 MB initial bundle)
npx ng extract-i18n --output-path src/assets/i18n   # regenerate messages.xlf

npx ng test --watch=false --browsers=ChromeHeadless
npx ng test --watch=false --browsers=ChromeHeadless --include='src/app/components/login/**/*.spec.ts'   # single spec
```

Karma needs Chrome. Without it, point `CHROME_BIN` at another Chromium browser such as Edge (`C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe`).

There is no lint or e2e setup.

`docs/components.md` describes the shared components and how to add a section; update it when they change. `docs/redesign-changes.md` maps components and addresses from before the redesign to the current ones.

## Architecture

**Layers:** `components/` (one folder per section) → `services/` (one `HttpClient` wrapper per backend resource) → `domains/` (interfaces for full models, `*DTO` list shapes and `*Request` payloads).

**Routing:** a section's list and its side panel are one route. `section('patients')` (`section.ts`) matches `/patients`, `/patients/new` and `/patients/5`, so the list stays loaded while the panel changes; the last segment arrives as the `id` input. Every section is lazy except appointments, the page after login. A new section needs a route in `app.routes.ts` (with `adminGuard` unless clinic staff may use it) and an entry in `NavComponent.pages`.

**List sections** (all but appointments) are built from `components/shared/`:
- `RecordList` loads the rows. Lists load everything at once (`ALL_ROWS`) and search and page in the browser, because the backend can't search.
- `ListPageComponent` draws the search, table (list on phones), paging and the panel slot.
- A panel extends `RecordForm`, which loads, saves and deletes, and renders inside `RecordPanelComponent`.

**Appointments:** `clinic-time.ts` converts between backend instants and clinic time (`Europe/Skopje`, whatever the browser's zone); never use the browser's local time for visits. `visit.ts` holds the calendar rules without any Angular. The backend doesn't reject overlapping visits, so only the add form warns about them.

**Auth:** the sign-in response, including the JWT `token`, is stored in `localStorage` under `currentUser`; read it through `AuthService`. `interceptors/logging.interceptor.ts` is really the auth interceptor, despite its name: it adds the `Bearer` header and returns to `/login` on a 401.

**Roles:** patient-only accounts can't log in. Clinic staff get only appointments, and can't add visits yet because the backend doesn't tell the app which clinic they work at. Only the super admin can change admin accounts.

**API calls:** URLs are built as `` `${environment.apiUrl}api/...` ``; `apiUrl` already ends in a slash. The folder name is misspelled `src/envinronments`, and imports depend on it. There is a single environment file, with no per-configuration replacement. Auth endpoints are under `api/v1/auth/`, everything else under `api/`.

**Pagination is not uniform:** categories, dental services, resources and locations use `findAll(page, size)` and return `PaginatedResponse<T>`; patients, users, roles and appointments return plain arrays.

**Naming differs from the screen:** a clinic is a `Resource` and a city is a `Location` in code and API. `DentalServiceManager` (`dental.service.manager.ts`) is the HTTP service for the `DentalService` entity.

## Conventions

- User-facing text must be translatable: `i18n` attributes in templates, `$localize` in TypeScript. After changing text, run `extract-i18n`, then add the new units with a `<target>` to `src/assets/i18n/messages.mk.xlf` by hand; extraction only updates the source file `messages.xlf`.
- Format dates with Angular (`formatDate`, `DatePipe`), not `Intl`: browsers lack Macedonian month and day names and silently fall back to English.
- Colours, radii and repeated classes (`btn-primary`, `field`, `panel`, `alert`...) are defined in `src/styles.css`. Use those rather than raw values.
- Layout breakpoints: table instead of list from `md`, sidebar from `lg`, panel beside the list from `xl` (below that it replaces the list).
- Components set `changeDetection: ChangeDetectionStrategy.Eager` explicitly.
- Specs use `setUp(role)` from `src/app/testing.ts`: the app's real routes, a logged-in user and no real requests.

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Angular 22 single-page app (standalone components, Angular Material + Bootstrap) for managing a dental practice. It is only the frontend: it needs a REST backend, kept outside this repo, at `http://localhost:8080/`.

## Commands

```bash
npm start                                   # dev server on http://localhost:4200
npx ng serve --configuration mk             # dev server with the Macedonian locale
npx ng build --configuration development    # quickest full type/template check
npm run build                               # production build
npx ng extract-i18n --output-path src/assets/i18n   # regenerate messages.xlf

npx ng test --watch=false --browsers=ChromeHeadless
npx ng test --watch=false --browsers=ChromeHeadless --include='src/app/components/login/**/*.spec.ts'   # single spec
```

Karma needs Chrome. Without it, point `CHROME_BIN` at another Chromium browser such as Edge (`C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe`).

There is no lint or e2e setup (the README's `ng e2e` does not work).

### Known failures

Remove entries from this list as they are fixed.

- **`npm run build` fails** its 1 MB initial bundle budget (about 1.26 MB). The `development` and `mk` configurations set no budgets and build fine.
- **`ng test` does not compile, even with `--include`**: `app.component.spec.ts` still tests the CLI template's `title`, which `AppComponent` no longer has.
- With that spec excluded, 4 specs fail with `No provider found for ActivatedRoute`: Login, Register, PatientList and Nav. Components that use `RouterLink` need `provideRouter([])` in their TestBed.
- **`appointment.service.ts` has a broken import** (`../components/domains/Appointment`; should be `../domains/Appointment`). Builds pass only because nothing imports the service yet.

## Architecture

**Layers:** `components/` (one folder per screen) → `services/` (one `HttpClient` wrapper per backend resource) → `domains/` (interfaces). Each `domains/` file groups an entity's full model, its `*DTO` list shape, its `*Request` payload and its typed reactive form interface (`I*Form`).

**Routing:** `app.routes.ts` imports every component eagerly. Authenticated screens are children of a pathless `NavComponent` route (toolbar and side navigation) protected by `AuthGuard`; `login` and `register` sit outside it. A new screen needs a child route there and, if it belongs in the menu, an entry in `NavComponent.pages`. Edit routes nest under their list path, e.g. `patient-list/edit-patient/:id`.

**Auth:** the sign-in response, including the JWT `token`, is stored in `localStorage` under `currentUser`. `AuthService`, `AuthGuard`, the interceptor and `NavComponent` each read that key directly, so a change to its shape affects all four.
- `interceptors/logging.interceptor.ts` is really the auth interceptor, despite its name: it adds the `Bearer` header and redirects to `/login` on a 401.
- The guard in use is the class `guards/AuthGuard.ts`; `services/guards/auth.guard.ts` is an unused functional duplicate.
- Roles are not checked anywhere in the frontend routes.

**API calls:** URLs are built as `` `${environment.apiUrl}api/...` ``; `apiUrl` already ends in a slash. The folder name is misspelled `src/envinronments`, and imports depend on it. There is a single environment file, with no per-configuration replacement. Auth endpoints are under `api/v1/auth/`, everything else under `api/`.

**Pagination is not uniform:** categories, dental services, resources and locations use `findAll(page, size)` and return `PaginatedResponse<T>`; patients, users, roles and appointments return plain arrays.

**Naming:** `DentalServiceManager` (`dental.service.manager.ts`) is the HTTP service for the `DentalService` entity.

**Unfinished:** `AppointmentCalendarComponent` and `LocationPreviewComponent` are stubs, and the `Appointment` interfaces are empty.

## Conventions

- User-facing text must be translatable: `i18n` attributes in templates, `$localize` in TypeScript. After changing text, run `extract-i18n`, then add the new units with a `<target>` to `src/assets/i18n/messages.mk.xlf` by hand; extraction only updates the source file `messages.xlf`.
- Components set `changeDetection: ChangeDetectionStrategy.Eager` explicitly, and rely on it: they assign plain fields inside `subscribe` callbacks. Under `OnPush` those updates would not render.

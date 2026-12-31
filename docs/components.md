# Components

Paths are relative to `src/app/`.

- [Sections](#sections)
- [How a section works](#how-a-section-works)
- [Shared components](#shared-components)
- [Appointments](#appointments)
- [Add a section](#add-a-section)
- [Styling](#styling)
- [Texts and translations](#texts-and-translations)
- [Tests](#tests)

## Sections

Each section is one folder in `components/`. Some names differ between the screen and the backend.

| Section | Address | Component | Service | Backend resource |
|---|---|---|---|---|
| Appointments | `/appointments` | `AppointmentsComponent` | `AppointmentService` | `appointments` |
| Patients | `/patients` | `PatientsComponent` | `PatientService` | `patients` |
| Clinics | `/clinics` | `ClinicsComponent` | `ResourceService` | `resources` |
| Services | `/services` | `ServicesComponent` | `DentalServiceManager` | `dental-services` |
| Categories | `/categories` | `CategoriesComponent` | `CategoryService` | `categories` |
| Cities | `/cities` | `CitiesComponent` | `LocationService` | `locations` |
| Users | `/users` | `UsersComponent` | `UserService`, `RoleService` | `users`, `roles` |

`LoginComponent` and `RegisterComponent` sit outside the menu. Nothing links to `/register`, and the patient accounts it creates can't log in to this app.

Clinic staff can open only Appointments; `adminGuard` sends them back there from any other section.

## How a section works

Patients, Clinics, Services, Categories and Users all follow the same pattern. The list and the panel for one record are a single route:

| Address | Shows |
|---|---|
| `/patients` | The list |
| `/patients/new` | The list and an empty panel |
| `/patients/5` | The list and patient 5 |

`section('patients')` in `section.ts` matches all three, so the list isn't loaded again when the panel changes. The last part of the address reaches the component as its `id` input.

```
PatientsComponent                 loads, filters and turns patients into rows
└─ ListPageComponent              title, search, table, paging
   └─ PatientPanelComponent       the form; extends RecordForm
      └─ RecordPanelComponent     messages, save and delete buttons
         └─ SidePanelComponent    the card with its close or back button
```

1. The section component loads every record through a `RecordList`. The backend has no search, so searching and paging happen in the browser.
2. Clicking a row changes the address, which sets `id` and opens the panel.
3. The panel loads the full record, because lists contain only some of its fields.
4. After a save or delete the panel emits `changed`, and the section loads the list again.
5. After adding, the address moves to the new record. After deleting, the panel closes.

Cities is a plain searchable list without a panel, because the backend can't change cities.

## Shared components

All are in `components/shared/`.

### For sections

| Name | Purpose |
|---|---|
| `RecordList` | Loads the records. `items()` is null until the first load finishes, `failed()` is true after an error, and `load()` loads again while keeping the old rows on screen |
| `matches(query, ...texts)` | The search. Ignores case and accents, so "kicevo" finds "Kičevo" |
| `ListPageComponent` | `<app-list-page>`: the page around a list, with loading, error and empty messages |
| `RecordForm` | Base class for a panel: loads, saves and deletes a record, and keeps the state the template shows |
| `RecordPanelComponent` | `<app-record-panel>`: the frame around a panel's fields |

`ListPageComponent` inputs and outputs:

| Name | Meaning |
|---|---|
| `title`, `addLabel`, `searchLabel` | Texts |
| `link` | The section's address, such as `/patients` |
| `columns` | Column titles |
| `rows` | `{ id, cells, summary? }` for each record, or null while loading. `cells` has one text per column, starting with the name; `summary` is the line under the name on phones |
| `failed` | Shows the error message with a "Try again" button |
| `selected` | The `id` from the address |
| `pageSize` | Rows per page, 20 by default |
| `[(query)]` | The search text |
| `(retry)` | "Try again" was clicked |

Its content goes in three slots, chosen with an attribute: `count` ("13 patients"), `filter` (an extra filter, hidden on phones) and `panel`.

A class that extends `RecordForm` provides:

| Member | Meaning |
|---|---|
| `form`, `link` | The form group and the section's address |
| `fetch`, `create`, `update`, `remove` | The backend requests |
| `fill` | Puts a loaded record into the form |
| `errorFor` | Optional. Clearer messages for errors this record can have, such as an email already in use |

`RecordPanelComponent` takes the panel itself as `state`, plus `title`, `backLabel`, and optionally `deleteLabel` (leave it out when the record can't be deleted), `name` (for "Delete Endodontics?") and `readOnly`.

### Building blocks

| Component | Purpose |
|---|---|
| `SidePanelComponent` | The card beside a list. On narrow screens it replaces the list and gets a back button |
| `ConfirmComponent` | A button that asks "are you sure?" in place, then emits `confirmed` |
| `FieldErrorComponent` | The message under a form field. A new kind of validator needs a message here |
| `NavComponent` | The menu: a sidebar on wide screens, full-screen on narrow ones |
| `AuthLayoutComponent` | The page frame of login and register |
| `BrandComponent` | The logo and app name |

## Appointments

Appointments has its own layout, in `components/appointments/`:

| File | Purpose |
|---|---|
| `appointments.component` | The page: week calendar from tablet size, one day as a list on phones |
| `add-visit.component` | The panel for booking a visit |
| `visit-panel.component` | The panel showing one visit, with the cancel button |
| `visit.ts` | The rules without any Angular: opening hours, overlaps, side-by-side placement, free time |
| `clinic-time.ts` | Converts between the backend's times and clinic time |

Good to know:

- **Times are always clinic time** (`Europe/Skopje`), wherever the browser is. Within the calendar a day is a `YYYY-MM-DD` text and a time is minutes since midnight. Use `clinic-time.ts` for every conversion.
- **Opening hours** are 09:00 to 20:30, set by `OPENS` and `CLOSES` in `visit.ts`. The calendar grows if a visit falls outside them.
- **Overlapping visits** are not refused by the backend. The add form checks against the visits it has loaded, so two people booking at the same moment can still clash.
- **Clinic staff can't add visits**, because the backend doesn't say which clinic they work at.

## Add a section

Categories is the simplest example to copy.

1. Add the models to `domains/` and a service to `services/`.
2. Create the panel, extending `RecordForm`: see `categories/category-panel.component.ts`.
3. Create the section component around `<app-list-page>`: see `categories/categories.component.ts`.
4. Add a lazy route in `app.routes.ts`:

   ```ts
   {
     matcher: section('categories'),
     canActivate: [adminGuard], // leave out if clinic staff may use it
     loadComponent: () => import('./components/categories/categories.component').then((m) => m.CategoriesComponent),
   },
   ```

5. Add it to `pages` in `shared/nav/nav.component.ts`, among the admin entries unless clinic staff may use it.
6. Translate the new texts.

## Styling

Styling uses Tailwind classes in the templates; components have no CSS files. `src/styles.css` defines:

- **Colours**, by use: `navy` for text and dark areas, `brand` for buttons and links, `mist` for the background, `danger` for deleting and errors, `visit` for the calendar. Each works with any Tailwind prefix, such as `bg-navy`.
- **Repeated classes:** `btn-primary`, `btn-secondary`, `btn-danger`, `btn-icon`, `field`, `field-label`, `choice`, `hint`, `alert`, `panel`, `page-title`, `panel-title`.

The layout changes at three widths:

| From | Change |
|---|---|
| `md` (768 px) | Lists become tables, and the day list becomes the week calendar |
| `lg` (1024 px) | The menu becomes a sidebar |
| `xl` (1280 px) | The panel sits beside the list instead of replacing it |

## Texts and translations

Write texts in English, with `i18n` in templates and `$localize` in TypeScript. Then:

1. Run `npx ng extract-i18n --output-path src/assets/i18n`. This updates `messages.xlf` only.
2. Copy the new entries to `messages.mk.xlf` and give each a `<target>` with the Macedonian text.
3. Run `npx ng build --configuration mk`, which warns about missing translations.

Format dates with Angular's `formatDate` or `DatePipe`. The browser's own `Intl` formatting may have no Macedonian names and then silently shows English ones.

## Tests

Specs sit next to the code they test. `setUp(role)` in `testing.ts` prepares the app's real routes and a logged-in user, and blocks real requests; `api(path)` and `page(rows)` help to answer the requests a test expects.

`categories.component.spec.ts` covers the list and form behaviour that all sections share, so other sections only need tests for what is special about them. Patients, Clinics, Services and Cities have no specs of their own yet.

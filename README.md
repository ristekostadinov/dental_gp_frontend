# Dental Service Appointment: admin app

The web app that admins and clinic staff use to manage appointments, patients, clinics, services and users. It is built with Angular 22 and Tailwind 4, in English and Macedonian.

This repository is only the frontend. It needs the backend running at `http://localhost:8080/`; the address is set in `src/envinronments/environment.ts`.

## Getting started

You need Node 22.22.3 or newer in the 22 series, 24.15 or newer in the 24 series, or 26 and up.

```bash
npm install
npm start          # http://localhost:4200
```

Log in with a staff or admin account. Patient accounts are turned away.

## Commands

| Command | What it does |
|---|---|
| `npm start` | Runs the app in English |
| `npx ng serve --configuration mk` | Runs the app in Macedonian |
| `npm run build` | Production build in English, into `dist/`. Fails if the initial bundle exceeds 1 MB |
| `npx ng build --configuration production,mk` | Production build in Macedonian |
| `npx ng test --watch=false --browsers=ChromeHeadless` | Runs all tests once |
| `npx ng extract-i18n --output-path src/assets/i18n` | Collects the texts to translate |

The tests need Chrome. To use Edge instead, set `CHROME_BIN` to the path of `msedge.exe`.

## Who sees what

| Role | Access |
|---|---|
| Super admin | Everything, including admin accounts |
| Admin | Everything, but can't change other admins' accounts |
| Clinic staff | Appointments of their own clinic: view and cancel, not add yet |
| Patient | Can't log in here |

## Documentation

- [Components](docs/components.md): how the screens are built, what each shared component does, and how to add a section.
- [What the redesign changed](docs/redesign-changes.md): where each old component and address went.

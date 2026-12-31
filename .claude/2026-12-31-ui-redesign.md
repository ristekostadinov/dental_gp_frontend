# Session summary: UI redesign (2026-12-31)

Merged to `main` in pull request #14 (`ui-redesign`). How the code works now is described in `CLAUDE.md`; this file records what was decided and what is left.

## Done

- Wrote `CLAUDE.md`.
- Redesigned every screen to match the mockups in `../screenshots/admin_frontend_mockup`.
- Replaced Angular Material and Bootstrap with Tailwind 4.
- Made every section lazy except Appointments, the page after login.
- Added Appointments: week calendar, day list on phones, add and cancel visits.
- Limited clinic staff to Appointments. Only the super admin can change admin accounts.
- Stopped logging passwords and tokens to the console.
- Translated all texts to Macedonian. A native speaker hasn't checked them yet.

Initial download went from 1.26 MB to 457 kB, `npm run build` passes, and all 25 tests pass.

Screens were checked only against intercepted sample data. Logging in, booking and cancelling were not tried against the real backend.

## Decisions

- Mockup fields the backend doesn't provide are left out, not faked. We return to them once the backend is fixed.
- No calendar library.
- Use the latest stable version of any new dependency.
- The user app (`dental_appointment_user_app`) is off limits for this work.
- The backend repo had uncommitted work, so it wasn't touched.

## Waiting on the backend

- Reject overlapping visits. Only the add form warns now, so two people booking at once can clash.
- Login: return the user's full name and clinic. Clinic staff can't add visits until then.
- Patient list: email and phone.
- User list: full name and clinic.
- Clinics: city, number of services, prices.
- Services: category. Categories: number of services.

## Open

- Register page: still at `/register` with no link to it. It creates patient accounts, which can't log in here. Suggested deleting it; not decided.
- GitHub reported 113 dependency vulnerabilities before the merge. Not looked into.
- Next: plan more features.

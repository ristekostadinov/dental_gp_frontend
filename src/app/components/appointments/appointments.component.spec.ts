import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Appointment } from '../../domains/Appointment';
import { api, page, setUp } from '../../testing';

const appointment = (values: Partial<Appointment>): Appointment => ({
  id: 7,
  fromDateTime: '2027-01-14T09:30:00Z',
  toDateTime: '2027-01-14T11:00:00Z',
  status: 'BOOKED',
  type: 'TREATMENT',
  clinicId: 2,
  clinicName: 'Nikol Dent',
  dentalServiceName: 'Ceramic Braces',
  patientId: 1,
  patientName: 'Ivana Dimitrova',
  patientEmail: 'ivana@example.com',
  ...values,
});

describe('AppointmentsComponent', () => {
  let http: HttpTestingController;
  let harness: RouterTestingHarness;
  const text = () => (harness.routeNativeElement as HTMLElement).textContent!;
  const button = (label: string) =>
    [...harness.routeNativeElement!.querySelectorAll('button')].find((item) => item.textContent!.trim() === label);

  async function open(url: string, appointments: Appointment[]) {
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    http.expectOne(api('appointments')).flush(appointments);
    http
      .match(api('resources'))
      .forEach((request) => request.flush(page([{ id: 1, name: 'First' }, { id: 2, name: 'Nikol Dent' }])));
    harness.detectChanges();
    await harness.fixture.whenStable();
    harness.detectChanges();
  }

  it('opens a visit by its address, in its own week and clinic', async () => {
    http = setUp('ADMIN');
    await open('/appointments/7', [appointment({})]);
    expect(text()).toContain('11 to 17 January 2027');
    expect(text()).toContain('10:30 to 12:00');
    expect(harness.routeNativeElement!.querySelector<HTMLSelectElement>('#clinic')!.selectedOptions[0].text).toBe('Nikol Dent');
  });

  it('cancels a visit only after asking', async () => {
    http = setUp('ADMIN');
    await open('/appointments/7', [appointment({})]);
    button('Cancel visit')!.click();
    harness.detectChanges();
    http.expectNone(api('appointments/7/cancel'));
    button('Yes, cancel visit')!.click();
    http.expectOne(api('appointments/7/cancel')).flush(appointment({ status: 'CANCELLED' }));
    harness.detectChanges();
    expect(text()).toContain('Cancelled');
    expect(button('Cancel visit')).toBeUndefined();
  });

  it("warns about an overlap and won't book it", async () => {
    http = setUp('ADMIN');
    const today = new Date().toISOString().slice(0, 10);
    // Covers the whole of today, whatever time the form suggests
    const busy = appointment({ clinicId: 1, fromDateTime: `${today}T00:00:00Z`, toDateTime: `${today}T21:30:00Z` });
    await open('/appointments/new', [busy]);
    http.expectOne(api('dental-services')).flush(page([{ id: 3, name: 'Retainers' }]));
    harness.detectChanges();
    expect(text()).toContain('Ivana Dimitrova is already booked');
    expect(button('Book visit')!.disabled).toBeTrue();
  });

  it('shows clinic staff their clinic without booking or other sections', async () => {
    http = setUp('CLINIC_STAFF');
    await open('/patients', [appointment({})]);
    expect(TestBed.inject(Router).url).toBe('/appointments');
    expect(text()).toContain('at Nikol Dent');
    expect(button('Add visit')).toBeUndefined();
    http.expectNone(api('resources'));
  });
});

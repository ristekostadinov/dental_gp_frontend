import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { api, setUp } from '../../testing';

/** What is special about patients; categories.component.spec.ts covers the shared list and form. */
describe('PatientsComponent', () => {
  const ivana = { id: 1, firstName: 'Ivana', lastName: 'Dimitrova', insurance: true };
  const marko = { id: 2, firstName: 'Marko', lastName: 'Danev', insurance: false };
  const markoDetails = { ...marko, email: 'marko@example.com', phoneNumber: null };

  let http: HttpTestingController;
  let harness: RouterTestingHarness;
  const element = () => harness.routeNativeElement as HTMLElement;
  const names = () => [...element().querySelectorAll('tbody tr')].map((row) => row.querySelector('a')!.textContent!.trim());
  const button = (label: string) => [...element().querySelectorAll('button')].find((item) => item.textContent!.trim() === label)!;
  const click = (label: string) => {
    button(label).click();
    harness.detectChanges();
  };
  const type = (selector: string, value: string, event = 'input') => {
    const field = element().querySelector<HTMLInputElement | HTMLSelectElement>(selector)!;
    field.value = value;
    field.dispatchEvent(new Event(event));
    harness.detectChanges();
  };
  const flushList = () => {
    http.expectOne(api('patients')).flush([ivana, marko]);
    harness.detectChanges();
  };

  async function open(url: string) {
    await harness.navigateByUrl(url);
    flushList();
  }

  async function openMarko() {
    await open('/patients/2');
    http.expectOne(api('patients/2')).flush(markoDetails);
    harness.detectChanges();
  }

  function fillNew() {
    type('#firstName', 'Nina');
    type('#lastName', 'Popova');
    type('#email', 'nina@example.com');
    type('#phoneNumber', '+389 70 000 115');
    type('#password', 'secret123');
  }

  beforeEach(async () => {
    http = setUp('ADMIN');
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => http.verify());

  it('filters by insurance, together with the search', async () => {
    await open('/patients');
    expect(names()).toEqual(['Ivana Dimitrova', 'Marko Danev']);
    type('#insurance', 'no', 'change');
    expect(names()).toEqual(['Marko Danev']);
    type('#search', 'ivana');
    expect(names()).toEqual([]);
    type('#insurance', 'yes', 'change');
    expect(names()).toEqual(['Ivana Dimitrova']);
  });

  it('adds a patient with a password, insured unless changed, and opens them', async () => {
    await open('/patients/new');
    fillNew();
    click('Save');
    const request = http.expectOne((r) => r.method === 'POST' && api('patients')(r));
    expect(request.request.body).toEqual({
      firstName: 'Nina',
      lastName: 'Popova',
      email: 'nina@example.com',
      phoneNumber: '+389 70 000 115',
      insurance: true,
      password: 'secret123',
    });
    request.flush({ id: 3 });
    flushList();
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/patients/3');
    harness.detectChanges();
    http.expectOne(api('patients/3'));
  });

  it("doesn't save a phone number with letters or a short password", async () => {
    await open('/patients/new');
    fillNew();
    type('#phoneNumber', 'call me');
    type('#password', 'short');
    click('Save');
    http.expectNone((r) => r.method === 'POST');
    expect(element().textContent).toContain('Use only digits');
    expect(element().textContent).toContain('Use at least 8 characters.');
  });

  it('edits without a password, and asks for a phone number that is missing', async () => {
    await openMarko();
    expect(element().querySelector('#password')).toBeNull();
    click('Save changes');
    http.expectNone((r) => r.method === 'PUT');
    type('#phoneNumber', '070 000 115');
    click('Save changes');
    const request = http.expectOne((r) => r.method === 'PUT' && api('patients/2')(r));
    expect(request.request.body).toEqual({
      firstName: 'Marko',
      lastName: 'Danev',
      email: 'marko@example.com',
      phoneNumber: '070 000 115',
      insurance: false,
    });
    request.flush(markoDetails);
    flushList();
  });

  it('explains when the email is taken and when the patient is also staff', async () => {
    await openMarko();
    type('#phoneNumber', '070 000 115');
    click('Save changes');
    http.expectOne((r) => r.method === 'PUT').flush('taken', { status: 400, statusText: 'Bad Request' });
    harness.detectChanges();
    expect(element().textContent).toContain('This email is already used by another account.');
    click('Save changes');
    http.expectOne((r) => r.method === 'PUT').flush('staff', { status: 403, statusText: 'Forbidden' });
    harness.detectChanges();
    expect(element().textContent).toContain('only change them under Users');
  });

  it('asks by name before deleting', async () => {
    await openMarko();
    click('Delete patient');
    expect(element().textContent).toContain('Delete Marko Danev?');
    http.expectNone((r) => r.method === 'DELETE');
    click('Yes, delete');
    http.expectOne((r) => r.method === 'DELETE' && api('patients/2')(r)).flush(null);
    flushList();
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/patients');
  });
});

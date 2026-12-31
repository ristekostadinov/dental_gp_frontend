import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { api, page, setUp } from '../../testing';

/** Also covers the list page and record form that every section shares. */
describe('CategoriesComponent', () => {
  let http: HttpTestingController;
  let harness: RouterTestingHarness;
  const element = () => harness.routeNativeElement as HTMLElement;
  const button = (label: string) => [...element().querySelectorAll('button')].find((item) => item.textContent!.trim() === label)!;
  const flushList = () => {
    http.expectOne(api('categories')).flush(page([{ id: 1, name: 'Endodontics' }, { id: 2, name: 'Hirurgija Č' }]));
    harness.detectChanges();
  };
  const type = (selector: string, value: string) => {
    const input = element().querySelector<HTMLInputElement>(selector)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    harness.detectChanges();
  };

  beforeEach(async () => {
    http = setUp('ADMIN');
    harness = await RouterTestingHarness.create();
  });

  it('filters by name, ignoring case and accents', async () => {
    await harness.navigateByUrl('/categories');
    flushList();
    expect(element().querySelectorAll('tbody tr').length).toBe(2);
    type('#search', 'HIRURGIJA c');
    expect(element().querySelectorAll('tbody tr').length).toBe(1);
    expect(element().textContent).toContain('1 category');
  });

  it('saves a change and refreshes the list', async () => {
    await harness.navigateByUrl('/categories/1');
    flushList();
    http.expectOne(api('categories/1')).flush({ id: 1, name: 'Endodontics' });
    harness.detectChanges();
    type('#name', 'Endo');
    button('Save changes').click();
    const request = http.expectOne((r) => r.method === 'PUT' && api('categories/1')(r));
    expect(request.request.body).toEqual({ name: 'Endo' });
    request.flush({ id: 1, name: 'Endo' });
    flushList();
    expect(element().textContent).toContain('Changes saved.');
  });

  it("doesn't save an empty name", async () => {
    await harness.navigateByUrl('/categories/new');
    flushList();
    button('Save').click();
    harness.detectChanges();
    http.expectNone((r) => r.method === 'POST');
    expect(element().textContent).toContain('Fill in this field.');
  });

  it('explains why a category in use stays, and closes the panel after a delete', async () => {
    await harness.navigateByUrl('/categories/1');
    flushList();
    http.expectOne(api('categories/1')).flush({ id: 1, name: 'Endodontics' });
    harness.detectChanges();
    button('Delete category').click();
    harness.detectChanges();
    button('Yes, delete').click();
    http.expectOne((r) => r.method === 'DELETE').flush('conflict', { status: 409, statusText: 'Conflict' });
    harness.detectChanges();
    expect(element().textContent).toContain('first move its services');
    button('Yes, delete').click();
    http.expectOne((r) => r.method === 'DELETE').flush(null);
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/categories');
  });
});

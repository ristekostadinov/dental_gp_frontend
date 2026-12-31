import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BrandComponent } from '../brand/brand.component';

/** The curved navy header and narrow column used by the login and register pages. */
@Component({
  selector: 'app-auth-layout',
  imports: [BrandComponent],
  template: `
    <header class="bg-navy">
      <div class="mx-auto max-w-[480px] px-5 pb-1 pt-4.5"><app-brand /></div>
    </header>
    <svg aria-hidden="true" viewBox="0 0 1440 40" preserveAspectRatio="none" class="-mt-px block h-5 w-full fill-navy md:h-9">
      <path d="M0 0H1440V2Q720 78 0 2Z" />
    </svg>
    <main class="mx-auto max-w-[480px] px-5 pb-10 pt-8 md:pt-12"><ng-content /></main>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class AuthLayoutComponent {}

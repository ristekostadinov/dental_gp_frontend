import { ChangeDetectionStrategy, Component } from '@angular/core';

/** The logo and app name. Used on navy backgrounds. */
@Component({
  selector: 'app-brand',
  templateUrl: './brand.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class BrandComponent {}

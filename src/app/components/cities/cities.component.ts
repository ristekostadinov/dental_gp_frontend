import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { map } from 'rxjs';
import { LocationDTO } from '../../domains/Location';
import { LocationService } from '../../services/location.service';
import { ALL_ROWS, matches, RecordList } from '../shared/record-list';

/** The backend calls these locations. It has no way to change them, so the list is read-only. */
@Component({
  selector: 'app-cities',
  imports: [FormsModule],
  templateUrl: './cities.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class CitiesComponent {
  private service = inject(LocationService);
  query = signal('');
  list = new RecordList<LocationDTO>(() => this.service.findAll(0, ALL_ROWS).pipe(map((page) => page.content)));
  cities = computed(
    () =>
      this.list
        .items()
        ?.filter((city) => matches(this.query(), city.name))
        .sort((a, b) => a.name.localeCompare(b.name)) ?? null
  );

  constructor() {
    this.list.load();
  }
}

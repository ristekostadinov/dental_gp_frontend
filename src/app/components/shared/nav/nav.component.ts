import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { roleLabel } from '../../../domains/Role';
import { AuthService } from '../../../services/auth.service';
import { BrandComponent } from '../brand/brand.component';

interface Page {
  name: string;
  route: string;
}

/** The menu around every page: a sidebar on wide screens, a full-screen menu on narrow ones. */
@Component({
  selector: 'app-nav',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, BrandComponent],
  templateUrl: './nav.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class NavComponent {
  menuOpen = signal(false);
  pages: Page[] = [
    { name: $localize`Patients`, route: '/patient-list' },
    { name: $localize`Clinics`, route: '/resource-list' },
    { name: $localize`Services`, route: '/dental-service-list' },
    { name: $localize`Categories`, route: '/category-list' },
    { name: $localize`Cities`, route: '/location-list' },
    { name: $localize`Users`, route: '/admin-panel' },
  ];

  constructor(private router: Router, private authService: AuthService) {}

  get username(): string {
    return this.authService.currentUserValue?.username ?? '';
  }

  get role(): string {
    return roleLabel(this.authService.currentUserValue?.roles);
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}

export type RoleName = 'SUPER_ADMIN' | 'ADMIN' | 'CLINIC_STAFF' | 'PATIENT';

export interface Role{
    id: number;
    name: RoleName;
}

/** The highest role the user holds, as shown on screen. */
export function roleLabel(roles: Role[] | undefined): string {
  const names = (roles ?? []).map((role) => role.name);
  if (names.includes('SUPER_ADMIN')) return $localize`Super admin`;
  if (names.includes('ADMIN')) return $localize`Admin`;
  if (names.includes('CLINIC_STAFF')) return $localize`Clinic staff`;
  return $localize`No role`;
}

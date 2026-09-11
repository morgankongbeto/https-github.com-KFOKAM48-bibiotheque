export interface RoleHolder {
  roleName: string;
}

export const MANAGER_ROLES = ['Admin', 'BIBLIOTHECAIRE'] as const;
export const RESERVATION_ROLES = ['ADHERENT', 'BIBLIOTHECAIRE', 'Admin'] as const;

export function hasAnyRole(userRoles: RoleHolder[] | undefined, allowedRoles: readonly string[]) {
  return userRoles?.some((role) => allowedRoles.includes(role.roleName)) ?? false;
}

export function canManageUsers(userRoles: RoleHolder[] | undefined) {
  return hasAnyRole(userRoles, MANAGER_ROLES);
}

export function canManageReservations(userRoles: RoleHolder[] | undefined) {
  return hasAnyRole(userRoles, RESERVATION_ROLES);
}

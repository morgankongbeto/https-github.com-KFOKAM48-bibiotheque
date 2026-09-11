import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canManageReservations,
  canManageUsers,
  hasAnyRole,
  MANAGER_ROLES,
  RESERVATION_ROLES,
} from './roles.ts';

test('Admin et BIBLIOTHÉCAIRE peuvent gérer les utilisateurs', () => {
  assert.equal(canManageUsers([{ roleName: 'Admin' }]), true);
  assert.equal(canManageUsers([{ roleName: 'BIBLIOTHECAIRE' }]), true);
  assert.equal(canManageUsers([{ roleName: 'ADHERENT' }]), false);
});

test('Admin et BIBLIOTHÉCAIRE ont le même accès à la gestion des réservations dans React', () => {
  assert.equal(canManageReservations([{ roleName: 'Admin' }]), true);
  assert.equal(canManageReservations([{ roleName: 'BIBLIOTHECAIRE' }]), true);
  assert.equal(canManageReservations([{ roleName: 'ADHERENT' }]), true);
});

test('Les constantes de rôle gardent Admin et BIBLIOTHÉCAIRE ensemble pour les fonctionnalités de gestion', () => {
  assert.deepEqual([...MANAGER_ROLES].sort(), ['Admin', 'BIBLIOTHECAIRE'].sort());
  assert.equal(hasAnyRole([{ roleName: 'Admin' }], MANAGER_ROLES), true);
  assert.equal(hasAnyRole([{ roleName: 'BIBLIOTHECAIRE' }], MANAGER_ROLES), true);
  assert.equal(RESERVATION_ROLES.includes('Admin'), true);
  assert.equal(RESERVATION_ROLES.includes('BIBLIOTHECAIRE'), true);
});

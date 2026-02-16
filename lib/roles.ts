/*
 * Define application roles and provide helper functions for role based
 * access control (RBAC).  Roles are stored as an enum in Prisma (see
 * prisma/schema.prisma).  These helpers centralise role checks and
 * simplify permission logic throughout the application.
 */

export enum Role {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

export function isAdmin(role: Role | undefined): boolean {
  return role === Role.ADMIN;
}

export function isUser(role: Role | undefined): boolean {
  return role === Role.USER || role === Role.ADMIN;
}

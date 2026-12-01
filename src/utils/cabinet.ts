import type { Role } from '../types'

// A department head has two workspaces while retaining one authenticated account.
export function cabinetRoleFor(role: Role, pathname: string): Role {
  return role === 'department_head' && (pathname === '/teacher' || pathname.startsWith('/teacher/')) ? 'teacher' : role
}

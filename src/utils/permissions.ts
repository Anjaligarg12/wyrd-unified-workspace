import { MODULE_LIST, type ModuleConfig } from '@/config/modules';
import { ROLES } from '@/config/roles';
import type { ModuleId, UserRole } from '@/types';

export function canAccessModule(role: UserRole, moduleId: ModuleId): boolean {
  return ROLES[role].allowedModules.includes(moduleId);
}

export function getAccessibleModules(role: UserRole): ModuleConfig[] {
  return MODULE_LIST.filter((mod) => canAccessModule(role, mod.id));
}

export function getDefaultRouteForRole(role: UserRole): string {
  return ROLES[role].defaultRoute;
}

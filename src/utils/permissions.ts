import { MODULE_LIST, type ModuleConfig } from '@/config/modules';
import { ROLES } from '@/config/roles';
import type { ModuleId, UserRole } from '@/types';

const INVOICE_CODE_REGEX = /\bINV-\d{4}-\d+\b/g;

export function canAccessModule(role: UserRole, moduleId: ModuleId): boolean {
  return ROLES[role].allowedModules.includes(moduleId);
}

export function getAccessibleModules(role: UserRole): ModuleConfig[] {
  return MODULE_LIST.filter((mod) => canAccessModule(role, mod.id));
}

export function getRestrictedModules(role: UserRole): ModuleConfig[] {
  return MODULE_LIST.filter((mod) => !canAccessModule(role, mod.id));
}

export function getDefaultRouteForRole(role: UserRole): string {
  return ROLES[role].defaultRoute;
}

export function isFinanceOnlyMessage(senderRole: string, subject: string): boolean {
  return (
    /finance controller|accounts payable/i.test(senderRole) ||
    /remittance|invoice/i.test(subject)
  );
}

export function sanitizeFinanceText(text: string, allowFinance: boolean): string {
  if (allowFinance) return text;
  return text.replace(INVOICE_CODE_REGEX, '[finance ref hidden]');
}

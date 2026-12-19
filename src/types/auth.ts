import type { ModuleId } from './common';

export type UserRole = 'studio_lead' | 'editor';

export interface RoleDefinition {
  id: UserRole;
  label: string;
  shortLabel: string;
  description: string;
  defaultRoute: string;
  allowedModules: ModuleId[];
}

export interface TeamMember {
  id: string;
  name: string;
  initials: string;
  title: string;
  department: 'Production' | 'Editorial' | 'Design' | 'Operations' | 'Growth';
  email: string;
  role: UserRole;
}

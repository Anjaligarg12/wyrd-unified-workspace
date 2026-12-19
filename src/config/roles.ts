import type { RoleDefinition, UserRole } from '@/types';

/**
 * Centralized frontend-only permission matrix for demonstration purposes.
 * NOTE: This is NOT production authentication or server-side authorization.
 */
export const ROLES: Record<UserRole, RoleDefinition> = {
  admin: {
    id: 'admin',
    label: 'Admin',
    shortLabel: 'Admin',
    description:
      'Full access to Home, Projects, Clients, Finance, Hiring, Sales, and Design System.',
    defaultRoute: '/',
    allowedModules: [
      'home',
      'projects',
      'clients',
      'finance',
      'hiring',
      'sales',
      'design-system',
    ],
  },
  editor: {
    id: 'editor',
    label: 'Editor',
    shortLabel: 'Editor',
    description:
      'Restricted access to Home, Projects, Clients, and Design System only.',
    defaultRoute: '/',
    allowedModules: ['home', 'projects', 'clients', 'design-system'],
  },
};

export const ROLE_ORDER: UserRole[] = ['admin', 'editor'];

export const DEFAULT_ROLE: UserRole = 'admin';

import type { RoleDefinition, UserRole } from '@/types';

export const ROLES: Record<UserRole, RoleDefinition> = {
  studio_lead: {
    id: 'studio_lead',
    label: 'Studio Lead',
    shortLabel: 'Lead',
    description:
      'Full access across Home, Projects, Clients, Finance, Hiring, Sales, and the Design System.',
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
      'Restricted production role with access strictly to Projects and Clients.',
    defaultRoute: '/projects',
    allowedModules: ['projects', 'clients'],
  },
};

export const ROLE_ORDER: UserRole[] = ['studio_lead', 'editor'];

export const DEFAULT_ROLE: UserRole = 'studio_lead';

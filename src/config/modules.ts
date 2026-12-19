import type { LucideIcon } from 'lucide-react';
import {
  Briefcase,
  FolderKanban,
  Home,
  Palette,
  ReceiptText,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { ModuleId } from '@/types';

export interface ModuleConfig {
  id: ModuleId;
  label: string;
  navGroup: 'workspace' | 'modules' | 'system';
  route: string;
  icon: LucideIcon;
  eyebrow: string;
  description: string;
}

export const MODULES: Record<ModuleId, ModuleConfig> = {
  home: {
    id: 'home',
    label: 'Home',
    navGroup: 'workspace',
    route: '/',
    icon: Home,
    eyebrow: 'Daily triage',
    description: 'Unified attention queue across all five studio modules.',
  },
  projects: {
    id: 'projects',
    label: 'Projects',
    navGroup: 'modules',
    route: '/projects',
    icon: FolderKanban,
    eyebrow: 'Production module',
    description: 'Active deliverables, owners, blockers, and client handoffs.',
  },
  clients: {
    id: 'clients',
    label: 'Clients',
    navGroup: 'modules',
    route: '/clients',
    icon: Users,
    eyebrow: 'Relationships module',
    description: 'Client directory, health signals, messages, and meeting prep.',
  },
  finance: {
    id: 'finance',
    label: 'Finance',
    navGroup: 'modules',
    route: '/finance',
    icon: ReceiptText,
    eyebrow: 'Finance module',
    description: 'Invoices, overdue receivables, drafts, and retainer cadence.',
  },
  hiring: {
    id: 'hiring',
    label: 'Hiring',
    navGroup: 'modules',
    route: '/hiring',
    icon: Briefcase,
    eyebrow: 'Talent module',
    description: 'Open studio roles tied to upcoming production demand.',
  },
  sales: {
    id: 'sales',
    label: 'Sales',
    navGroup: 'modules',
    route: '/sales',
    icon: TrendingUp,
    eyebrow: 'Pipeline module',
    description: 'Retainer renewals, expansions, and new client proposals.',
  },
  'design-system': {
    id: 'design-system',
    label: 'Design System',
    navGroup: 'system',
    route: '/design-system',
    icon: Palette,
    eyebrow: 'System reference',
    description: 'Color tokens, typography, spacing, and reusable primitives.',
  },
};

export const MODULE_LIST: ModuleConfig[] = [
  MODULES.home,
  MODULES.projects,
  MODULES.clients,
  MODULES.finance,
  MODULES.hiring,
  MODULES.sales,
  MODULES['design-system'],
];

export const BUSINESS_MODULES: ModuleConfig[] = [
  MODULES.projects,
  MODULES.clients,
  MODULES.finance,
  MODULES.hiring,
  MODULES.sales,
];

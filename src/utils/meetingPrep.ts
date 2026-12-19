import type {
  BallInCourt,
  BusinessModuleId,
  ClientMeetingBundle,
  ModuleId,
  StatusTagToneLike,
} from './meetingPrepTypes';
import { formatCurrency } from './currency';
import { formatRelativeDay, formatShortDate, isDueToday, isOverdue } from './date';
import { getTeamMemberById } from './selectors';
import type { WorkspaceDataset } from '@/types';

export interface PrepActionItem {
  id: string;
  code: string;
  module: BusinessModuleId;
  title: string;
  detail: string;
  ownerName: string;
  statusLabel: string;
  statusTone: StatusTagToneLike;
  ballInCourt: Exclude<BallInCourt, 'none'>;
  deadlineLabel?: string;
  deadlineDate?: string;
  isOverdue: boolean;
  isDueToday: boolean;
  route: string;
  sortRank: number;
}

export interface AgendaPoint {
  id: string;
  order: number;
  category: BusinessModuleId;
  title: string;
  reason: string;
  ownerHint: string;
  sourceCode: string;
  route: string;
  ballInCourt: BallInCourt;
}

const INVOICE_CODE_REGEX = /\bINV-\d{4}-\d+\b/g;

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

export function buildClientActionItems(
  dataset: WorkspaceDataset,
  bundle: ClientMeetingBundle,
  canAccess: (moduleId: ModuleId) => boolean,
): {
  waitingOnClient: PrepActionItem[];
  waitingOnTeam: PrepActionItem[];
} {
  const ref = dataset.referenceDate;
  const items: PrepActionItem[] = [];

  // Projects (always accessible to Lead & Editor)
  for (const project of bundle.projects) {
    if (project.status === 'delivered' || project.ballInCourt === 'none') continue;
    const owner = getTeamMemberById(dataset, project.ownerId);
    const overdue = isOverdue(project.dueDate, ref);
    const dueToday = isDueToday(project.dueDate, ref);
    items.push({
      id: `prep-${project.id}`,
      code: project.code,
      module: 'projects',
      title: project.title,
      detail: project.waitingReason ?? project.summary,
      ownerName: owner?.name ?? 'Studio team',
      statusLabel: project.status.replace('_', ' '),
      statusTone: overdue
        ? 'overdue'
        : project.status === 'blocked'
          ? 'blocked'
          : project.status === 'in_review'
            ? 'review'
            : 'progress',
      ballInCourt: project.ballInCourt,
      deadlineLabel: `${formatRelativeDay(project.dueDate, ref)} · ${formatShortDate(project.dueDate)}`,
      deadlineDate: project.dueDate,
      isOverdue: overdue,
      isDueToday: dueToday,
      route: `/projects?focus=${encodeURIComponent(project.code)}`,
      sortRank: overdue ? 0 : dueToday ? 1 : 2,
    });
  }

  // Client messages requiring response or unread
  const allowFinance = canAccess('finance');
  for (const msg of bundle.messages) {
    if (!allowFinance && isFinanceOnlyMessage(msg.senderRole, msg.subject)) continue;
    if (!msg.requiresResponse && !msg.unread) continue;
    if (msg.ballInCourt === 'none') continue;
    const owner = getTeamMemberById(dataset, bundle.client.accountLeadId);
    items.push({
      id: `prep-${msg.id}`,
      code: msg.channel.replace('_', ' ').toUpperCase(),
      module: 'clients',
      title: sanitizeFinanceText(msg.subject, allowFinance),
      detail: `${msg.senderName}: ${sanitizeFinanceText(msg.preview, allowFinance)}`,
      ownerName: owner?.name ?? 'Account lead',
      statusLabel: msg.requiresResponse ? 'Needs reply' : 'Unread',
      statusTone: msg.requiresResponse ? 'accent' : 'neutral',
      ballInCourt: msg.ballInCourt,
      deadlineLabel: formatRelativeDay(msg.sentAt, ref),
      deadlineDate: msg.sentAt,
      isOverdue: false,
      isDueToday: isDueToday(msg.sentAt, ref),
      route: '#latest-client-message',
      sortRank: isDueToday(msg.sentAt, ref) ? 1 : 2,
    });
  }

  // Finance (restricted from Editor)
  if (canAccess('finance')) {
    for (const invoice of bundle.invoices) {
      if (invoice.status === 'paid' || invoice.ballInCourt === 'none') continue;
      const overdue = invoice.status === 'overdue' || isOverdue(invoice.dueDate, ref);
      const dueToday = isDueToday(invoice.dueDate, ref);
      const owner = getTeamMemberById(dataset, bundle.client.accountLeadId);
      items.push({
        id: `prep-${invoice.id}`,
        code: invoice.number,
        module: 'finance',
        title: `${invoice.milestoneLabel} (${formatCurrency(invoice.amount, invoice.currency)})`,
        detail: invoice.notes ?? `Issued ${formatShortDate(invoice.issuedDate)}`,
        ownerName: owner?.name ?? 'Finance',
        statusLabel: invoice.status,
        statusTone: overdue ? 'overdue' : invoice.status === 'sent' ? 'review' : 'neutral',
        ballInCourt: invoice.ballInCourt,
        deadlineLabel: `${formatRelativeDay(invoice.dueDate, ref)} · ${formatShortDate(invoice.dueDate)}`,
        deadlineDate: invoice.dueDate,
        isOverdue: overdue,
        isDueToday: dueToday,
        route: `/finance?focus=${encodeURIComponent(invoice.number)}`,
        sortRank: overdue ? 0 : dueToday ? 1 : 2,
      });
    }
  }

  // Sales (restricted from Editor)
  if (canAccess('sales')) {
    for (const opp of bundle.sales) {
      if (opp.stage === 'won' || opp.stage === 'paused' || opp.ballInCourt === 'none') continue;
      const overdue = isOverdue(opp.nextStepDueDate, ref);
      const dueToday = isDueToday(opp.nextStepDueDate, ref);
      const owner = getTeamMemberById(dataset, opp.ownerId);
      items.push({
        id: `prep-${opp.id}`,
        code: opp.code,
        module: 'sales',
        title: `${opp.title} (${formatCurrency(opp.estimatedValue, opp.currency)})`,
        detail: opp.nextStep,
        ownerName: owner?.name ?? 'Growth',
        statusLabel: opp.stage.replace('_', ' '),
        statusTone: overdue ? 'overdue' : opp.stage === 'proposal_sent' ? 'review' : 'progress',
        ballInCourt: opp.ballInCourt,
        deadlineLabel: `${formatRelativeDay(opp.nextStepDueDate, ref)} · ${formatShortDate(opp.nextStepDueDate)}`,
        deadlineDate: opp.nextStepDueDate,
        isOverdue: overdue,
        isDueToday: dueToday,
        route: `/sales?focus=${encodeURIComponent(opp.code)}`,
        sortRank: overdue ? 0 : dueToday ? 1 : 2,
      });
    }
  }

  // Hiring (restricted from Editor)
  if (canAccess('hiring')) {
    for (const role of bundle.hiring) {
      if (role.stage === 'filled' || role.ballInCourt === 'none') continue;
      const owner = getTeamMemberById(dataset, role.ownerId);
      items.push({
        id: `prep-${role.id}`,
        code: role.code,
        module: 'hiring',
        title: role.roleTitle,
        detail: role.summary,
        ownerName: owner?.name ?? 'Operations',
        statusLabel: role.stage.replace('_', ' '),
        statusTone: role.stage === 'offer' ? 'review' : 'progress',
        ballInCourt: role.ballInCourt,
        deadlineLabel: `Target ${formatShortDate(role.targetStartDate)}`,
        deadlineDate: role.targetStartDate,
        isOverdue: isOverdue(role.targetStartDate, ref),
        isDueToday: isDueToday(role.targetStartDate, ref),
        route: '/hiring',
        sortRank: role.stage === 'offer' ? 1 : 3,
      });
    }
  }

  const sortFn = (a: PrepActionItem, b: PrepActionItem) => {
    if (a.sortRank !== b.sortRank) return a.sortRank - b.sortRank;
    const tA = a.deadlineDate ? new Date(a.deadlineDate).getTime() : Number.MAX_SAFE_INTEGER;
    const tB = b.deadlineDate ? new Date(b.deadlineDate).getTime() : Number.MAX_SAFE_INTEGER;
    return tA - tB;
  };

  return {
    waitingOnClient: items.filter((i) => i.ballInCourt === 'client').sort(sortFn),
    waitingOnTeam: items.filter((i) => i.ballInCourt === 'team').sort(sortFn),
  };
}

/**
 * Generates a concise deterministic meeting agenda strictly from the permission-filtered
 * actionable records without inventing any data outside the shared dataset.
 */
export function buildMeetingAgenda(
  waitingOnClient: PrepActionItem[],
  waitingOnTeam: PrepActionItem[],
): AgendaPoint[] {
  const combined = [...waitingOnClient, ...waitingOnTeam].sort((a, b) => {
    if (a.isOverdue !== b.isOverdue) return a.isOverdue ? -1 : 1;
    if (a.sortRank !== b.sortRank) return a.sortRank - b.sortRank;
    const moduleOrder: Record<BusinessModuleId, number> = {
      clients: 0,
      projects: 1,
      finance: 2,
      sales: 3,
      hiring: 4,
    };
    return moduleOrder[a.module] - moduleOrder[b.module];
  });

  // Deduplicate by id and limit to 5 focused agenda points
  const seen = new Set<string>();
  const points: AgendaPoint[] = [];

  for (const item of combined) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    points.push({
      id: `agenda-${item.id}`,
      order: points.length + 1,
      category: item.module,
      title: item.title,
      reason: item.detail,
      ownerHint: item.ballInCourt === 'client' ? 'Confirm with client' : `Team (${item.ownerName})`,
      sourceCode: item.code,
      route: item.route,
      ballInCourt: item.ballInCourt,
    });
    if (points.length >= 5) break;
  }

  return points;
}

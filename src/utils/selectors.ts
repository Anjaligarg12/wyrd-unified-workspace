import { BUSINESS_MODULES } from '@/config/modules';
import type {
  BusinessModuleId,
  Client,
  ClientMeetingBundle,
  ClientMessage,
  ModuleId,
  TeamMember,
  UnifiedAttentionItem,
  WorkspaceDataset,
  ModuleAttentionSummary,
} from '@/types';
import { formatCurrency } from './currency';
import { formatRelativeDay, getDayDelta, isDueToday, isOverdue } from './date';
import { isFinanceOnlyMessage, sanitizeFinanceText } from './permissions';

export function getClientById(
  dataset: WorkspaceDataset,
  clientId: string,
): Client | undefined {
  return dataset.clients.find((client) => client.id === clientId);
}

export function getTeamMemberById(
  dataset: WorkspaceDataset,
  memberId: string,
): TeamMember | undefined {
  return dataset.team.find((member) => member.id === memberId);
}

export function getMessagesForClient(
  dataset: WorkspaceDataset,
  clientId: string,
): ClientMessage[] {
  return dataset.messages
    .filter((message) => message.clientId === clientId)
    .sort((a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime());
}

export function getLatestClientMessage(
  dataset: WorkspaceDataset,
  clientId: string,
): ClientMessage | undefined {
  return getMessagesForClient(dataset, clientId)[0];
}

export function getClientMeetingBundle(
  dataset: WorkspaceDataset,
  clientId: string,
): ClientMeetingBundle | undefined {
  const client = getClientById(dataset, clientId);
  if (!client) return undefined;

  const projects = dataset.projects.filter((project) => project.clientId === clientId);
  const invoices = dataset.invoices.filter((invoice) => invoice.clientId === clientId);
  const sales = dataset.sales.filter((opportunity) => opportunity.clientId === clientId);
  const hiring = dataset.hiring.filter((role) =>
    role.relatedClientIds.includes(clientId),
  );
  const messages = getMessagesForClient(dataset, clientId);

  const activeBalls = [
    ...projects.filter((p) => p.status !== 'delivered').map((p) => p.ballInCourt),
    ...invoices.filter((i) => i.status !== 'paid').map((i) => i.ballInCourt),
    ...sales.filter((s) => s.stage !== 'won' && s.stage !== 'paused').map((s) => s.ballInCourt),
    ...hiring.filter((h) => h.stage !== 'filled').map((h) => h.ballInCourt),
  ];

  return {
    client,
    accountLead: getTeamMemberById(dataset, client.accountLeadId),
    latestMessage: messages[0],
    messages,
    projects,
    invoices,
    sales,
    hiring,
    waitingOnClientCount: activeBalls.filter((b) => b === 'client').length,
    waitingOnTeamCount: activeBalls.filter((b) => b === 'team').length,
  };
}

function resolveOwner(
  dataset: WorkspaceDataset,
  memberId?: string,
): { ownerId?: string; ownerName: string; ownerInitials: string } {
  const member = memberId ? getTeamMemberById(dataset, memberId) : undefined;
  if (!member) {
    return { ownerName: 'Studio team', ownerInitials: 'ST' };
  }
  return {
    ownerId: member.id,
    ownerName: member.name,
    ownerInitials: member.initials,
  };
}

function computeUrgencyScore(
  overdue: boolean,
  dueToday: boolean,
  priority: 'high' | 'medium' | 'low',
  daysDelta: number,
): number {
  const priorityBonus = priority === 'high' ? 30 : priority === 'medium' ? 15 : 0;
  if (overdue) return 1000 + priorityBonus + Math.min(Math.abs(daysDelta) * 5, 100);
  if (dueToday) return 700 + priorityBonus;
  const proximity = Math.max(0, 40 - Math.max(daysDelta, 0) * 5);
  return 200 + priorityBonus + proximity;
}

export function getUnifiedAttentionItems(
  dataset: WorkspaceDataset,
  canAccess: (moduleId: ModuleId) => boolean = () => true,
): UnifiedAttentionItem[] {
  const ref = dataset.referenceDate;
  const allowFinance = canAccess('finance');
  const items: UnifiedAttentionItem[] = [];

  // 1. Projects: overdue deliverables, blocked work, due-today work, and pending approvals
  if (canAccess('projects')) {
    for (const project of dataset.projects) {
      if (project.status === 'delivered') continue;
      const daysDelta = getDayDelta(project.dueDate, ref);
      const overdue = isOverdue(project.dueDate, ref);
      const dueToday = isDueToday(project.dueDate, ref);
      const needsAttention =
        overdue ||
        dueToday ||
        project.status === 'blocked' ||
        project.status === 'in_review';
      if (!needsAttention) continue;

      const client = getClientById(dataset, project.clientId);
      const owner = resolveOwner(dataset, project.ownerId);
      const priority = overdue || project.status === 'blocked' ? 'high' : project.priority;

      const nextAction =
        project.status === 'blocked'
          ? 'Unblock missing client assets or escalate in check-in'
          : project.status === 'in_review'
            ? 'Follow up on client sign-off notes'
            : dueToday
              ? 'Deliver current cut before end of day'
              : 'Check production schedule';

      items.push({
        id: project.id,
        code: project.code,
        module: 'projects',
        title: project.title,
        subtitle: project.waitingReason ?? project.summary,
        nextAction,
        clientId: project.clientId,
        clientName: client?.name,
        ...owner,
        route: `/projects?focus=${encodeURIComponent(project.code)}`,
        ballInCourt: project.ballInCourt,
        priority,
        dueDate: project.dueDate,
        daysDelta,
        urgencyScore: computeUrgencyScore(overdue, dueToday, priority, daysDelta),
        isOverdue: overdue,
        isDueToday: dueToday,
        statusLabel: project.status.replace('_', ' '),
        metaLabel: formatRelativeDay(project.dueDate, ref),
      });
    }
  }

  // 2. Clients: unanswered communications & unread messages
  if (canAccess('clients')) {
    for (const message of dataset.messages) {
      if (!allowFinance && isFinanceOnlyMessage(message.senderRole, message.subject)) continue;
      if (!message.unread && !message.requiresResponse) continue;
      const client = getClientById(dataset, message.clientId);
      const owner = resolveOwner(dataset, client?.accountLeadId);
      const daysDelta = getDayDelta(message.sentAt, ref);
      const dueToday = isDueToday(message.sentAt, ref);
      const priority = message.requiresResponse ? 'high' : 'medium';

      items.push({
        id: message.id,
        code: client?.code,
        module: 'clients',
        title: sanitizeFinanceText(message.subject, allowFinance),
        subtitle: `${message.senderName}: ${sanitizeFinanceText(message.preview, allowFinance)}`,
        nextAction:
          message.ballInCourt === 'team'
            ? 'Reply before next client touchpoint'
            : 'Confirm client update ahead of meeting',
        clientId: message.clientId,
        clientName: client?.name,
        ...owner,
        route: `/clients/${message.clientId}/prep`,
        ballInCourt: message.ballInCourt,
        priority,
        dueDate: message.sentAt,
        daysDelta,
        urgencyScore: computeUrgencyScore(false, dueToday, priority, daysDelta),
        isOverdue: false,
        isDueToday: dueToday,
        statusLabel: message.requiresResponse ? 'Needs reply' : 'Unread',
        metaLabel: formatRelativeDay(message.sentAt, ref),
      });
    }
  }

  // 3. Finance: overdue invoices & upcoming payment deadlines (within 5 days)
  if (allowFinance) {
    for (const invoice of dataset.invoices) {
      if (invoice.status === 'paid' || invoice.status === 'draft') continue;
      const daysDelta = getDayDelta(invoice.dueDate, ref);
      const overdue = invoice.status === 'overdue' || isOverdue(invoice.dueDate, ref);
      const dueToday = isDueToday(invoice.dueDate, ref);
      const dueSoon = invoice.status === 'sent' && daysDelta <= 5;
      if (!overdue && !dueToday && !dueSoon) continue;

      const client = getClientById(dataset, invoice.clientId);
      const owner = resolveOwner(dataset, client?.accountLeadId);
      const priority = overdue ? 'high' : 'medium';

      items.push({
        id: invoice.id,
        code: invoice.number,
        module: 'finance',
        title: invoice.milestoneLabel,
        subtitle: `${formatCurrency(invoice.amount, invoice.currency)} · ${client?.name ?? 'Client'}`,
        nextAction: overdue
          ? 'Confirm wire status or send payment reminder'
          : 'Monitor upcoming remittance deadline',
        clientId: invoice.clientId,
        clientName: client?.name,
        ...owner,
        route: '/finance',
        ballInCourt: invoice.ballInCourt,
        priority,
        dueDate: invoice.dueDate,
        daysDelta,
        urgencyScore: computeUrgencyScore(overdue, dueToday, priority, daysDelta),
        isOverdue: overdue,
        isDueToday: dueToday,
        statusLabel: overdue ? 'Overdue' : 'Due soon',
        metaLabel: formatRelativeDay(invoice.dueDate, ref),
      });
    }
  }

  // 4. Hiring: upcoming interviews & pending candidate decisions
  if (canAccess('hiring')) {
    for (const role of dataset.hiring) {
      if (role.stage === 'filled') continue;
      const hasActionableStage =
        role.interviewsScheduled > 0 || role.stage === 'offer';
      if (!hasActionableStage) continue;

      const primaryClient = role.relatedClientIds[0]
        ? getClientById(dataset, role.relatedClientIds[0])
        : undefined;
      const owner = resolveOwner(dataset, role.ownerId);
      const daysDelta = getDayDelta(role.targetStartDate, ref);
      const overdue = isOverdue(role.targetStartDate, ref);
      const dueToday = isDueToday(role.targetStartDate, ref);
      const priority = role.stage === 'offer' ? 'high' : role.priority;

      items.push({
        id: role.id,
        code: role.code,
        module: 'hiring',
        title: role.roleTitle,
        subtitle: `${role.activeCandidatesCount} candidates · ${role.interviewsScheduled} interview${role.interviewsScheduled === 1 ? '' : 's'} scheduled`,
        nextAction:
          role.stage === 'offer'
            ? 'Close pending candidate offer decision'
            : 'Complete scheduled interviews and scorecards',
        clientId: primaryClient?.id,
        clientName: primaryClient?.name,
        ...owner,
        route: '/hiring',
        ballInCourt: role.ballInCourt,
        priority,
        dueDate: role.targetStartDate,
        daysDelta,
        urgencyScore: computeUrgencyScore(overdue, dueToday, priority, daysDelta),
        isOverdue: overdue,
        isDueToday: dueToday,
        statusLabel: role.stage === 'offer' ? 'Offer pending' : 'Interviewing',
        metaLabel: formatRelativeDay(role.targetStartDate, ref),
      });
    }
  }

  // 5. Sales: follow-ups due & proposals awaiting responses
  if (canAccess('sales')) {
    for (const opportunity of dataset.sales) {
      if (opportunity.stage === 'won' || opportunity.stage === 'paused') continue;
      const daysDelta = getDayDelta(opportunity.nextStepDueDate, ref);
      const overdue = isOverdue(opportunity.nextStepDueDate, ref);
      const dueToday = isDueToday(opportunity.nextStepDueDate, ref);
      const awaitingProposal =
        opportunity.stage === 'proposal_sent' || opportunity.stage === 'negotiation';
      if (!overdue && !dueToday && !awaitingProposal) continue;

      const client = opportunity.clientId
        ? getClientById(dataset, opportunity.clientId)
        : undefined;
      const owner = resolveOwner(dataset, opportunity.ownerId);
      const priority = overdue ? 'high' : opportunity.priority;

      items.push({
        id: opportunity.id,
        code: opportunity.code,
        module: 'sales',
        title: opportunity.title,
        subtitle: `${formatCurrency(opportunity.estimatedValue, opportunity.currency)} · ${opportunity.nextStep}`,
        nextAction:
          opportunity.ballInCourt === 'team'
            ? 'Complete follow-up & send revised terms'
            : 'Check in for proposal response',
        clientId: opportunity.clientId,
        clientName: client?.name ?? opportunity.prospectName,
        ...owner,
        route: '/sales',
        ballInCourt: opportunity.ballInCourt,
        priority,
        dueDate: opportunity.nextStepDueDate,
        daysDelta,
        urgencyScore: computeUrgencyScore(overdue, dueToday, priority, daysDelta),
        isOverdue: overdue,
        isDueToday: dueToday,
        statusLabel: opportunity.stage.replace('_', ' '),
        metaLabel: formatRelativeDay(opportunity.nextStepDueDate, ref),
      });
    }
  }

  return items.sort((a, b) => {
    if (b.urgencyScore !== a.urgencyScore) return b.urgencyScore - a.urgencyScore;
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });
}

export function getWaitingCounts(dataset: WorkspaceDataset): {
  waitingOnClient: number;
  waitingOnTeam: number;
} {
  const items = getUnifiedAttentionItems(dataset);
  return {
    waitingOnClient: items.filter((item) => item.ballInCourt === 'client').length,
    waitingOnTeam: items.filter((item) => item.ballInCourt === 'team').length,
  };
}

export function getModuleAttentionSummaries(
  dataset: WorkspaceDataset,
  attentionItems: UnifiedAttentionItem[],
): ModuleAttentionSummary[] {
  const byModule = (mod: BusinessModuleId) =>
    attentionItems.filter((item) => item.module === mod);

  const metrics: Record<
    BusinessModuleId,
    { primaryMetric: string; secondaryMetric: string }
  > = {
    projects: {
      primaryMetric: `${dataset.projects.filter((p) => p.status === 'blocked').length} blocked`,
      secondaryMetric: `${dataset.projects.filter((p) => p.status === 'in_review').length} in review`,
    },
    clients: {
      primaryMetric: `${dataset.messages.filter((m) => m.unread).length} unread`,
      secondaryMetric: `${dataset.messages.filter((m) => m.requiresResponse).length} need reply`,
    },
    finance: {
      primaryMetric: `${dataset.invoices.filter((i) => i.status === 'overdue').length} overdue`,
      secondaryMetric: `${dataset.invoices.filter((i) => i.status === 'sent').length} awaiting payment`,
    },
    hiring: {
      primaryMetric: `${dataset.hiring.filter((h) => h.stage !== 'filled').reduce((sum, h) => sum + h.interviewsScheduled, 0)} interviews`,
      secondaryMetric: `${dataset.hiring.filter((h) => h.stage === 'offer').length} offer pending`,
    },
    sales: {
      primaryMetric: `${dataset.sales.filter((s) => s.stage === 'proposal_sent').length} proposals sent`,
      secondaryMetric: `${dataset.sales.filter((s) => s.stage === 'negotiation').length} negotiating`,
    },
  };

  return BUSINESS_MODULES.map((mod) => {
    const modId = mod.id as BusinessModuleId;
    const items = byModule(modId);
    return {
      module: modId,
      label: mod.label,
      route: mod.route,
      attentionCount: items.length,
      overdueCount: items.filter((item) => item.isOverdue).length,
      dueTodayCount: items.filter((item) => item.isDueToday).length,
      waitingOnClientCount: items.filter((item) => item.ballInCourt === 'client').length,
      waitingOnTeamCount: items.filter((item) => item.ballInCourt === 'team').length,
      ...metrics[modId],
    };
  });
}

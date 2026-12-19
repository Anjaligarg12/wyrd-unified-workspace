import type {
  Client,
  ClientMeetingBundle,
  ClientMessage,
  TeamMember,
  UnifiedAttentionItem,
  WorkspaceDataset,
} from '@/types';
import { formatCurrency } from './currency';
import { formatRelativeDay, isDueToday, isOverdue } from './date';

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

export function getUnifiedAttentionItems(
  dataset: WorkspaceDataset,
): UnifiedAttentionItem[] {
  const ref = dataset.referenceDate;
  const items: UnifiedAttentionItem[] = [];

  for (const project of dataset.projects) {
    if (project.status === 'delivered') continue;
    const overdue = isOverdue(project.dueDate, ref);
    const dueToday = isDueToday(project.dueDate, ref);
    if (!overdue && !dueToday && project.status !== 'blocked' && project.status !== 'in_review') {
      continue;
    }
    const client = getClientById(dataset, project.clientId);
    items.push({
      id: project.id,
      module: 'projects',
      title: project.title,
      subtitle: project.waitingReason ?? project.summary,
      clientId: project.clientId,
      clientName: client?.name,
      route: '/projects',
      ballInCourt: project.ballInCourt,
      priority: project.priority,
      dueDate: project.dueDate,
      isOverdue: overdue,
      isDueToday: dueToday,
      statusLabel: project.status.replace('_', ' '),
      metaLabel: formatRelativeDay(project.dueDate, ref),
    });
  }

  for (const invoice of dataset.invoices) {
    if (invoice.status === 'paid') continue;
    const overdue = invoice.status === 'overdue' || isOverdue(invoice.dueDate, ref);
    const dueToday = isDueToday(invoice.dueDate, ref);
    if (!overdue && !dueToday && invoice.status !== 'draft') continue;
    const client = getClientById(dataset, invoice.clientId);
    items.push({
      id: invoice.id,
      module: 'finance',
      title: `${invoice.number} · ${invoice.milestoneLabel}`,
      subtitle: `${formatCurrency(invoice.amount, invoice.currency)} · ${client?.name ?? 'Client'}`,
      clientId: invoice.clientId,
      clientName: client?.name,
      route: '/finance',
      ballInCourt: invoice.ballInCourt,
      priority: overdue ? 'high' : 'medium',
      dueDate: invoice.dueDate,
      isOverdue: overdue,
      isDueToday: dueToday,
      statusLabel: invoice.status,
      metaLabel: formatRelativeDay(invoice.dueDate, ref),
    });
  }

  for (const message of dataset.messages) {
    if (!message.unread && !message.requiresResponse) continue;
    const client = getClientById(dataset, message.clientId);
    items.push({
      id: message.id,
      module: 'clients',
      title: message.subject,
      subtitle: `${message.senderName}: ${message.preview}`,
      clientId: message.clientId,
      clientName: client?.name,
      route: `/clients/${message.clientId}/prep`,
      ballInCourt: message.ballInCourt,
      priority: message.requiresResponse ? 'high' : 'medium',
      dueDate: message.sentAt,
      isOverdue: false,
      isDueToday: isDueToday(message.sentAt, ref),
      statusLabel: message.requiresResponse ? 'Needs reply' : 'Unread',
      metaLabel: formatRelativeDay(message.sentAt, ref),
    });
  }

  for (const opportunity of dataset.sales) {
    if (opportunity.stage === 'won' || opportunity.stage === 'paused') continue;
    const overdue = isOverdue(opportunity.nextStepDueDate, ref);
    const dueToday = isDueToday(opportunity.nextStepDueDate, ref);
    if (!overdue && !dueToday && opportunity.stage !== 'negotiation') continue;
    const client = opportunity.clientId
      ? getClientById(dataset, opportunity.clientId)
      : undefined;
    items.push({
      id: opportunity.id,
      module: 'sales',
      title: opportunity.title,
      subtitle: opportunity.nextStep,
      clientId: opportunity.clientId,
      clientName: client?.name ?? opportunity.prospectName,
      route: '/sales',
      ballInCourt: opportunity.ballInCourt,
      priority: opportunity.priority,
      dueDate: opportunity.nextStepDueDate,
      isOverdue: overdue,
      isDueToday: dueToday,
      statusLabel: opportunity.stage.replace('_', ' '),
      metaLabel: formatCurrency(opportunity.estimatedValue, opportunity.currency),
    });
  }

  for (const role of dataset.hiring) {
    if (role.stage === 'filled') continue;
    if (role.priority !== 'high' && role.stage !== 'offer') continue;
    const primaryClient = role.relatedClientIds[0]
      ? getClientById(dataset, role.relatedClientIds[0])
      : undefined;
    items.push({
      id: role.id,
      module: 'hiring',
      title: role.roleTitle,
      subtitle: `${role.activeCandidatesCount} candidates · ${role.interviewsScheduled} interviews scheduled`,
      clientId: primaryClient?.id,
      clientName: primaryClient?.name,
      route: '/hiring',
      ballInCourt: role.ballInCourt,
      priority: role.priority,
      dueDate: role.targetStartDate,
      isOverdue: isOverdue(role.targetStartDate, ref),
      isDueToday: isDueToday(role.targetStartDate, ref),
      statusLabel: role.stage.replace('_', ' '),
      metaLabel: formatRelativeDay(role.targetStartDate, ref),
    });
  }

  return items.sort((a, b) => {
    if (a.isOverdue !== b.isOverdue) return a.isOverdue ? -1 : 1;
    if (a.isDueToday !== b.isDueToday) return a.isDueToday ? -1 : 1;
    const rank = { high: 0, medium: 1, low: 2 };
    return rank[a.priority] - rank[b.priority];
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

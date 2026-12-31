export type RoleTitle =
  | 'Administrator'
  | 'Chairman'
  | 'Treasurer'
  | 'Auditor / Reviewer'
  | 'Youth Coordinator'
  | 'General Member';

export type PermissionKey =
  | 'viewOverview'
  | 'manageMembers'
  | 'manageLoans'
  | 'approveApplications'
  | 'sendStatements'
  | 'exportAgmPack'
  | 'manageArchive'
  | 'manageRoles';

export type PermissionMap = Record<PermissionKey, boolean>;

export interface Member {
  id: string;
  name: string;
  email: string;
  phone: string;
  joinedYear: number;
  status: 'Active' | 'Senior Fellow' | 'Youth Associate';
  role: RoleTitle;
  permissions: PermissionMap;
  totalContribution: number;
  estimatedAnnualYield: number;
  monthlyContribution: number;
  nextOfKinName: string;
  nextOfKinRelation: string;
  youthEngaged: boolean;
  lastStatementSent: string;
}

export interface LoanRecord {
  id: string;
  memberId: string;
  memberName: string;
  principal: number;
  interestRatePercent: number;
  termMonths: number;
  amountRepaid: number;
  disbursedDate: string;
  dueDate: string;
  status: 'On Track' | 'Due Soon' | 'Overdue' | 'Cleared';
  approvedBy: string;
  purpose: string;
}

export interface InquiryApplication {
  id: string;
  applicantName: string;
  email: string;
  phone: string;
  type: 'Member Loan Request' | 'Membership Inquiry' | 'Youth Forum Registration';
  requestedAmount?: number;
  purpose: string;
  submittedAt: string;
  status: 'Pending Review' | 'Approved' | 'Declined';
  reviewedBy?: string;
}

export interface PortfolioAsset {
  id: string;
  category: string;
  riskLevel: 'Conservative' | 'Moderate' | 'Liquid Reserve';
  allocationUgx: number;
  annualYieldPercent: number;
  notes: string;
}

export interface ArchiveEntry {
  id: string;
  title: string;
  category: 'AGM Minutes & Audit' | 'Member & Youth Talks' | 'Club Rules & Governance';
  date: string;
  presenter: string;
  summary: string;
  keyTakeaways: string[];
  audience: 'All Members & Youth' | 'Executive Committee' | 'Members Only';
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  actorRole: string;
  action: string;
  detail: string;
}

export interface ClubEvent {
  id: string;
  title: string;
  dateLabel: string;
  location: string;
  audience: string;
  description: string;
}

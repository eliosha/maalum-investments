import { useEffect, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  Banknote,
  LayoutDashboard,
  Mail,
  Menu,
  RotateCcw,
  ShieldCheck,
  Type,
  Users,
  X,
} from 'lucide-react';
import { getTimeGreeting } from '../utils/format';
import type {
  ArchiveEntry,
  AuditLogEntry,
  InquiryApplication,
  LoanRecord,
  Member,
  PermissionKey,
  PortfolioAsset,
  RoleTitle,
} from '../types';
import { OverviewTab } from './portal/OverviewTab';
import { MembersTab } from './portal/MembersTab';
import { LoansTab } from './portal/LoansTab';
import { StatementsTab } from './portal/StatementsTab';
import { ArchiveTab } from './portal/ArchiveTab';
import { RolesAdminTab } from './portal/RolesAdminTab';

export type PortalTabId =
  | 'overview'
  | 'members'
  | 'loans'
  | 'statements'
  | 'archive'
  | 'roles';

interface PortalLayoutProps {
  activeTab: PortalTabId;
  onChangeTab: (tab: PortalTabId) => void;
  onBackToPublic: () => void;
  largeText: boolean;
  onToggleLargeText: () => void;
  members: Member[];
  activeOfficerId: string;
  onChangeOfficer: (memberId: string) => void;
  loans: LoanRecord[];
  applications: InquiryApplication[];
  assets: PortfolioAsset[];
  archive: ArchiveEntry[];
  auditLogs: AuditLogEntry[];
  onAddMember: (member: Member) => void;
  onApproveApplication: (appId: string, decision: 'Approved' | 'Declined') => void;
  onAddLoan: (loan: LoanRecord) => void;
  onRecordRepayment: (loanId: string, amountUgx: number) => void;
  onDispatchStatements: (targetLabel: string, count: number, memberId?: string) => void;
  onAddArchiveEntry: (entry: ArchiveEntry) => void;
  onAppointRole: (memberId: string, newRole: RoleTitle) => void;
  onTogglePermission: (memberId: string, permission: PermissionKey) => void;
  onLogAction: (action: string, detail: string) => void;
  onResetDemo: () => void;
}

export function PortalLayout({
  activeTab,
  onChangeTab,
  onBackToPublic,
  largeText,
  onToggleLargeText,
  members,
  activeOfficerId,
  onChangeOfficer,
  loans,
  applications,
  assets,
  archive,
  auditLogs,
  onAddMember,
  onApproveApplication,
  onAddLoan,
  onRecordRepayment,
  onDispatchStatements,
  onAddArchiveEntry,
  onAppointRole,
  onTogglePermission,
  onLogAction,
  onResetDemo,
}: PortalLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [statementMemberId, setStatementMemberId] = useState(members[0]?.id ?? 'M-001');
  const [greetingText, setGreetingText] = useState(() => getTimeGreeting());

  useEffect(() => {
    const timer = window.setInterval(() => setGreetingText(getTimeGreeting()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const activeOfficer = members.find((m) => m.id === activeOfficerId) ?? members[0];
  const pendingCount = applications.filter((a) => a.status === 'Pending Review').length;

  const navItems: { id: PortalTabId; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { id: 'overview', label: 'Overview & AGM', icon: LayoutDashboard },
    { id: 'members', label: 'Members & Youth', icon: Users },
    { id: 'loans', label: 'Loans & Inquiries', icon: Banknote, badge: pendingCount || undefined },
    { id: 'statements', label: 'Monthly Statements', icon: Mail },
    { id: 'archive', label: 'Meeting Archive', icon: Archive },
    { id: 'roles', label: 'Roles & Access (Admin)', icon: ShieldCheck },
  ];

  const handleSelectTab = (tab: PortalTabId) => {
    onChangeTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="portal-shell">
      <aside
        className={`portal-sidebar${mobileMenuOpen ? ' mobile-open' : ''}`}
        aria-label="Executive Portal Navigation"
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="portal-brand">
            <p className="portal-brand-title">Maalum Investments</p>
            <p className="portal-brand-sub">Executive &amp; Admin Portal</p>
          </div>
          {mobileMenuOpen ? (
            <button
              type="button"
              className="dialog-close-btn"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close portal menu"
            >
              <X size={18} aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <nav className="portal-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className="portal-nav-btn"
                aria-current={activeTab === item.id ? 'page' : undefined}
                onClick={() => handleSelectTab(item.id)}
              >
                <span className="portal-nav-btn-left">
                  <Icon size={18} aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                {item.badge ? <span className="portal-nav-pill">{item.badge}</span> : null}
              </button>
            );
          })}
        </nav>

        <div className="portal-sidebar-footer">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ width: '100%' }}
            onClick={onBackToPublic}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            Back to Public Website
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ width: '100%', color: '#dce5f4', borderColor: 'rgba(255,255,255,0.22)' }}
            onClick={onResetDemo}
          >
            <RotateCcw size={14} aria-hidden="true" />
            Reset Demo Data
          </button>
        </div>
      </aside>

      <div className="portal-main">
        {activeTab !== 'overview' ? (
          <header className="portal-topbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm mobile-nav-toggle"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open portal navigation"
              >
                <Menu size={18} aria-hidden="true" />
                Menu
              </button>

              <span className="portal-topbar-greeting">
                {greetingText}, <strong>{activeOfficer.name.split(' ')[0]}</strong>
              </span>

              <div className="officer-switcher">
                <label htmlFor="active-officer-select">Viewing Portal As:</label>
                <select
                  id="active-officer-select"
                  value={activeOfficer.id}
                  onChange={(e) => onChangeOfficer(e.target.value)}
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} — {m.role}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="header-actions">
              <button
                type="button"
                className="text-scale-btn"
                aria-pressed={largeText}
                onClick={onToggleLargeText}
              >
                <Type size={16} aria-hidden="true" />
                {largeText ? 'Large Text: On' : 'Large Text'}
              </button>
            </div>
          </header>
        ) : null}

        <main className="portal-content">
          {!activeOfficer.permissions.viewOverview && activeTab !== 'roles' ? (
            <div className="status-banner warn" role="status">
              <div>
                <strong>Limited Access Notice:</strong>{' '}
                <strong>
                  {activeOfficer.name} ({activeOfficer.role})
                </strong>{' '}
                currently has no leadership permissions assigned. An Administrator can grant access
                under <strong>Roles &amp; Access (Admin)</strong>, or switch back to an appointed
                officer in the top bar.
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onChangeOfficer(members[0].id)}
              >
                Switch to Administrator
              </button>
            </div>
          ) : null}

          {activeTab === 'overview' ? (
            <OverviewTab
              activeOfficer={activeOfficer}
              members={members}
              loans={loans}
              applications={applications}
              assets={assets}
              auditLogs={auditLogs}
              largeText={largeText}
              onToggleLargeText={onToggleLargeText}
              onChangeOfficer={onChangeOfficer}
              onOpenMobileNav={() => setMobileMenuOpen(true)}
              onLogAction={onLogAction}
              onNavigateTab={(tab) => onChangeTab(tab as PortalTabId)}
            />
          ) : null}

          {activeTab === 'members' ? (
            <MembersTab
              activeOfficer={activeOfficer}
              members={members}
              onAddMember={onAddMember}
              onInspectStatement={(memberId) => {
                setStatementMemberId(memberId);
                onChangeTab('statements');
              }}
            />
          ) : null}

          {activeTab === 'loans' ? (
            <LoansTab
              activeOfficer={activeOfficer}
              members={members}
              loans={loans}
              applications={applications}
              onApproveApplication={onApproveApplication}
              onAddLoan={onAddLoan}
              onRecordRepayment={onRecordRepayment}
            />
          ) : null}

          {activeTab === 'statements' ? (
            <StatementsTab
              activeOfficer={activeOfficer}
              members={members}
              loans={loans}
              selectedMemberId={statementMemberId}
              onSelectMember={setStatementMemberId}
              onDispatchStatements={onDispatchStatements}
            />
          ) : null}

          {activeTab === 'archive' ? (
            <ArchiveTab
              activeOfficer={activeOfficer}
              entries={archive}
              onAddEntry={onAddArchiveEntry}
            />
          ) : null}

          {activeTab === 'roles' ? (
            <RolesAdminTab
              activeOfficer={activeOfficer}
              members={members}
              onAppointRole={onAppointRole}
              onTogglePermission={onTogglePermission}
              onPreviewAsMember={(memberId) => {
                onChangeOfficer(memberId);
                onChangeTab('overview');
              }}
            />
          ) : null}
        </main>
      </div>
    </div>
  );
}

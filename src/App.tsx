import { useEffect, useState } from 'react';
import type {
  ArchiveEntry,
  AuditLogEntry,
  InquiryApplication,
  LoanRecord,
  Member,
  PermissionKey,
  RoleTitle,
} from './types';
import {
  INITIAL_APPLICATIONS,
  INITIAL_ARCHIVE,
  INITIAL_ASSETS,
  INITIAL_AUDIT_LOGS,
  INITIAL_LOANS,
  INITIAL_MEMBERS,
  ROLE_PRESETS,
} from './data/seedData';
import { calculateLoanTotals, formatUGX, nowTimestamp } from './utils/format';
import { PublicSite } from './components/PublicSite';
import { PortalLayout, type PortalTabId } from './components/PortalLayout';

const STORAGE_KEY = 'maalum_demo_state_v1';

interface DemoState {
  members: Member[];
  loans: LoanRecord[];
  applications: InquiryApplication[];
  archive: ArchiveEntry[];
  auditLogs: AuditLogEntry[];
}

function loadInitialState(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState;
      if (Array.isArray(parsed.members) && parsed.members.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage errors and fall back to seed data
  }
  return {
    members: INITIAL_MEMBERS,
    loans: INITIAL_LOANS,
    applications: INITIAL_APPLICATIONS,
    archive: INITIAL_ARCHIVE,
    auditLogs: INITIAL_AUDIT_LOGS,
  };
}

function parseRouteFromHash(): { view: 'public' | 'portal'; tab: PortalTabId } {
  const hash = window.location.hash;
  if (hash.startsWith('#/portal')) {
    const maybeTab = hash.replace('#/portal/', '').replace('#/portal', '') as PortalTabId;
    const validTabs: PortalTabId[] = [
      'overview',
      'members',
      'loans',
      'statements',
      'archive',
      'roles',
    ];
    return {
      view: 'portal',
      tab: validTabs.includes(maybeTab) ? maybeTab : 'overview',
    };
  }
  return { view: 'public', tab: 'overview' };
}

export function App() {
  const initialRoute = parseRouteFromHash();
  const [view, setView] = useState<'public' | 'portal'>(initialRoute.view);
  const [portalTab, setPortalTab] = useState<PortalTabId>(initialRoute.tab);
  const [largeText, setLargeText] = useState(false);

  const [state, setState] = useState<DemoState>(loadInitialState);
  const [activeOfficerId, setActiveOfficerId] = useState<string>(
    () => loadInitialState().members[0]?.id ?? 'M-001'
  );

  useEffect(() => {
    document.documentElement.dataset.textScale = largeText ? 'large' : 'default';
  }, [largeText]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in private browsing
    }
  }, [state]);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseRouteFromHash();
      setView(next.view);
      if (next.view === 'portal') {
        setPortalTab(next.tab);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const activeOfficer =
    state.members.find((m) => m.id === activeOfficerId) ?? state.members[0];

  const appendAudit = (
    prevLogs: AuditLogEntry[],
    action: string,
    detail: string,
    actorOverride?: { name: string; role: string }
  ): AuditLogEntry[] => [
    {
      id: `AUD-${Date.now()}`,
      timestamp: nowTimestamp(),
      actor: actorOverride?.name ?? activeOfficer.name,
      actorRole: actorOverride?.role ?? activeOfficer.role,
      action,
      detail,
    },
    ...prevLogs,
  ];

  const navigateToPortal = (tab = 'overview') => {
    const safeTab = tab as PortalTabId;
    setPortalTab(safeTab);
    setView('portal');
    window.location.hash = `#/portal/${safeTab}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToPublic = () => {
    setView('public');
    window.location.hash = '#/';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitInquiry = (
    payload: Omit<InquiryApplication, 'id' | 'submittedAt' | 'status'>
  ): InquiryApplication => {
    const created: InquiryApplication = {
      ...payload,
      id: `APP-${105 + state.applications.length}`,
      submittedAt: nowTimestamp(),
      status: 'Pending Review',
    };

    setState((prev) => ({
      ...prev,
      applications: [created, ...prev.applications],
      auditLogs: appendAudit(
        prev.auditLogs,
        'New Website Inquiry Received',
        `${created.type} (${created.id}) submitted by ${created.applicantName}${
          created.requestedAmount ? ` for ${formatUGX(created.requestedAmount)}` : ''
        }.`,
        { name: 'Public Website Form', role: 'System' }
      ),
    }));

    return created;
  };

  const handleAddMember = (member: Member) => {
    setState((prev) => ({
      ...prev,
      members: [...prev.members, member],
      auditLogs: appendAudit(
        prev.auditLogs,
        'Member Registered',
        `Added ${member.name} (${member.id}) with opening contribution ${formatUGX(
          member.totalContribution
        )}.`
      ),
    }));
  };

  const handleApproveApplication = (appId: string, decision: 'Approved' | 'Declined') => {
    setState((prev) => {
      const target = prev.applications.find((a) => a.id === appId);
      const updatedApps = prev.applications.map((a) =>
        a.id === appId
          ? { ...a, status: decision, reviewedBy: `${activeOfficer.name} (${activeOfficer.role})` }
          : a
      );
      return {
        ...prev,
        applications: updatedApps,
        auditLogs: appendAudit(
          prev.auditLogs,
          `Application ${decision}`,
          `${target ? target.applicantName : appId} (${appId}) marked as ${decision}.`
        ),
      };
    });
  };

  const handleAddLoan = (loan: LoanRecord) => {
    setState((prev) => ({
      ...prev,
      loans: [loan, ...prev.loans],
      auditLogs: appendAudit(
        prev.auditLogs,
        'Loan Facility Recorded',
        `Issued ${loan.id} to ${loan.memberName} for ${formatUGX(loan.principal)} at ${
          loan.interestRatePercent
        }% (${loan.termMonths} months).`
      ),
    }));
  };

  const handleRecordRepayment = (loanId: string, amountUgx: number) => {
    setState((prev) => {
      const target = prev.loans.find((l) => l.id === loanId);
      const updatedLoans = prev.loans.map((l) => {
        if (l.id !== loanId) return l;
        const { totalRepayable } = calculateLoanTotals(l.principal, l.interestRatePercent);
        const newRepaid = Math.min(totalRepayable, l.amountRepaid + amountUgx);
        const newStatus: LoanRecord['status'] =
          newRepaid >= totalRepayable ? 'Cleared' : 'On Track';
        return { ...l, amountRepaid: newRepaid, status: newStatus };
      });
      return {
        ...prev,
        loans: updatedLoans,
        auditLogs: appendAudit(
          prev.auditLogs,
          'Loan Repayment Logged',
          `Recorded ${formatUGX(amountUgx)} payment for ${target?.memberName ?? loanId} (${loanId}).`
        ),
      };
    });
  };

  const handleDispatchStatements = (targetLabel: string, count: number, memberId?: string) => {
    const todayIso = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        !memberId || m.id === memberId ? { ...m, lastStatementSent: todayIso } : m
      ),
      auditLogs: appendAudit(
        prev.auditLogs,
        'Monthly Statements Dispatched',
        `Sent ${count} monthly email + PDF statement(s) to ${targetLabel}.`
      ),
    }));
  };

  const handleAddArchiveEntry = (entry: ArchiveEntry) => {
    setState((prev) => ({
      ...prev,
      archive: [entry, ...prev.archive],
      auditLogs: appendAudit(
        prev.auditLogs,
        'Archive Document Published',
        `Saved "${entry.title}" under ${entry.category}.`
      ),
    }));
  };

  const handleAppointRole = (memberId: string, newRole: RoleTitle) => {
    setState((prev) => {
      const target = prev.members.find((m) => m.id === memberId);
      return {
        ...prev,
        members: prev.members.map((m) =>
          m.id === memberId
            ? { ...m, role: newRole, permissions: { ...ROLE_PRESETS[newRole] } }
            : m
        ),
        auditLogs: appendAudit(
          prev.auditLogs,
          'Leadership Role Appointed',
          `Appointed ${target?.name ?? memberId} as ${newRole} with updated portal access.`
        ),
      };
    });
  };

  const handleTogglePermission = (memberId: string, permission: PermissionKey) => {
    setState((prev) => {
      const target = prev.members.find((m) => m.id === memberId);
      const nextVal = target ? !target.permissions[permission] : true;
      return {
        ...prev,
        members: prev.members.map((m) =>
          m.id === memberId
            ? {
                ...m,
                permissions: {
                  ...m.permissions,
                  [permission]: nextVal,
                },
              }
            : m
        ),
        auditLogs: appendAudit(
          prev.auditLogs,
          'Access Permission Updated',
          `${nextVal ? 'Granted' : 'Revoked'} "${permission}" for ${target?.name ?? memberId}.`
        ),
      };
    });
  };

  const handleLogAction = (action: string, detail: string) => {
    setState((prev) => ({
      ...prev,
      auditLogs: appendAudit(prev.auditLogs, action, detail),
    }));
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      members: INITIAL_MEMBERS,
      loans: INITIAL_LOANS,
      applications: INITIAL_APPLICATIONS,
      archive: INITIAL_ARCHIVE,
      auditLogs: INITIAL_AUDIT_LOGS,
    });
    setActiveOfficerId(INITIAL_MEMBERS[0].id);
  };

  if (view === 'portal') {
    return (
      <PortalLayout
        activeTab={portalTab}
        onChangeTab={(tab) => navigateToPortal(tab)}
        onBackToPublic={navigateToPublic}
        largeText={largeText}
        onToggleLargeText={() => setLargeText((v) => !v)}
        members={state.members}
        activeOfficerId={activeOfficer.id}
        onChangeOfficer={setActiveOfficerId}
        loans={state.loans}
        applications={state.applications}
        assets={INITIAL_ASSETS}
        archive={state.archive}
        auditLogs={state.auditLogs}
        onAddMember={handleAddMember}
        onApproveApplication={handleApproveApplication}
        onAddLoan={handleAddLoan}
        onRecordRepayment={handleRecordRepayment}
        onDispatchStatements={handleDispatchStatements}
        onAddArchiveEntry={handleAddArchiveEntry}
        onAppointRole={handleAppointRole}
        onTogglePermission={handleTogglePermission}
        onLogAction={handleLogAction}
        onResetDemo={handleResetDemo}
      />
    );
  }

  return (
    <PublicSite
      largeText={largeText}
      onToggleLargeText={() => setLargeText((v) => !v)}
      onOpenPortal={(tab) => navigateToPortal(tab ?? 'overview')}
      onSubmitInquiry={handleSubmitInquiry}
    />
  );
}

export default App;

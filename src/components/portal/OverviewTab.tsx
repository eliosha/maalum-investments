import { useState } from 'react';
import { FileText, Printer, ShieldAlert, TrendingUp, Users, Wallet } from 'lucide-react';
import type {
  AuditLogEntry,
  InquiryApplication,
  LoanRecord,
  Member,
  PortfolioAsset,
} from '../../types';
import { calculateLoanTotals, formatUGX } from '../../utils/format';
import { ModalDialog } from '../ModalDialog';

interface OverviewTabProps {
  activeOfficer: Member;
  members: Member[];
  loans: LoanRecord[];
  applications: InquiryApplication[];
  assets: PortfolioAsset[];
  auditLogs: AuditLogEntry[];
  onLogAction: (action: string, detail: string) => void;
  onNavigateTab: (tab: string) => void;
}

export function OverviewTab({
  activeOfficer,
  members,
  loans,
  applications,
  assets,
  auditLogs,
  onLogAction,
  onNavigateTab,
}: OverviewTabProps) {
  const [agmOpen, setAgmOpen] = useState(false);

  const totalContributions = members.reduce((sum, m) => sum + m.totalContribution, 0);
  const totalEstimatedYield = members.reduce((sum, m) => sum + m.estimatedAnnualYield, 0);
  const totalAssetValue = assets.reduce((sum, a) => sum + a.allocationUgx, 0);
  const activeLoans = loans.filter((l) => l.status !== 'Cleared');
  const outstandingLoans = activeLoans.reduce((sum, l) => {
    const { totalRepayable } = calculateLoanTotals(l.principal, l.interestRatePercent);
    return sum + Math.max(0, totalRepayable - l.amountRepaid);
  }, 0);
  const pendingApps = applications.filter((a) => a.status === 'Pending Review').length;
  const youthCount = members.filter((m) => m.youthEngaged).length;

  const canExportAgm = activeOfficer.permissions.exportAgmPack;

  const handleOpenAgm = () => {
    onLogAction(
      'Previewed AGM & Audit Pack',
      `Prepared printable AGM summary for ${members.length} members and ${activeLoans.length} active loans.`
    );
    setAgmOpen(true);
  };

  return (
    <div style={{ display: 'grid', gap: '1.35rem' }}>
      <div className="portal-page-head">
        <div>
          <h1>Executive Overview &amp; AGM Summary</h1>
          <p>
            Live snapshot of Maalum Investments capital, asset allocation, loan health, and
            accountability records.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
          <button
            type="button"
            className="btn btn-gold btn-sm"
            disabled={!canExportAgm}
            title={
              canExportAgm
                ? 'Generate printable AGM & Audit Pack'
                : 'Current officer role does not have AGM export permission'
            }
            onClick={handleOpenAgm}
          >
            <FileText size={16} aria-hidden="true" />
            One-Click AGM &amp; Audit Pack
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">
            <Wallet size={15} aria-hidden="true" style={{ verticalAlign: '-2px', marginInlineEnd: 5 }} />
            Total Pooled Capital
          </div>
          <div className="kpi-value">{formatUGX(totalContributions)}</div>
          <div className="kpi-sub">
            Est. Annual Yield: <strong>{formatUGX(totalEstimatedYield)}</strong> (~12%)
          </div>
        </div>

        <div className="kpi-card accent-gold">
          <div className="kpi-label">
            <Users size={15} aria-hidden="true" style={{ verticalAlign: '-2px', marginInlineEnd: 5 }} />
            Registered Members
          </div>
          <div className="kpi-value">{members.length}</div>
          <div className="kpi-sub">
            {youthCount} of {members.length} families engaging Youth/Next-Gen
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <TrendingUp size={15} aria-hidden="true" style={{ verticalAlign: '-2px', marginInlineEnd: 5 }} />
            Outstanding Loan Balance
          </div>
          <div className="kpi-value">{formatUGX(outstandingLoans)}</div>
          <div className="kpi-sub">
            {activeLoans.length} active facilities ·{' '}
            {loans.filter((l) => l.status === 'Overdue').length} overdue
          </div>
        </div>

        <div className="kpi-card accent-gold">
          <div className="kpi-label">
            <ShieldAlert size={15} aria-hidden="true" style={{ verticalAlign: '-2px', marginInlineEnd: 5 }} />
            Pending Web Inquiries
          </div>
          <div className="kpi-value">{pendingApps}</div>
          <div className="kpi-sub">
            <button
              type="button"
              onClick={() => onNavigateTab('loans')}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                color: 'var(--navy-800)',
                fontWeight: 700,
                textDecoration: 'underline',
                cursor: 'pointer',
                font: 'inherit',
              }}
            >
              Review incoming queue &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Asset Allocation & Audit Trail */}
      <div className="card-grid-2" style={{ alignItems: 'start' }}>
        <section className="card" aria-labelledby="asset-mix-heading">
          <h2 id="asset-mix-heading" style={{ fontSize: '1.18rem', marginBlockEnd: '0.35rem' }}>
            Asset Inventory &amp; Conservative Portfolio Mix
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--muted)', marginBlockEnd: '1.1rem' }}>
            Aligned with club stewardship principles: favoring safe, verifiable holdings and steady
            yields over high-risk speculation.
          </p>

          <div className="alloc-list">
            {assets.map((asset) => {
              const pct = Math.round((asset.allocationUgx / totalAssetValue) * 100);
              return (
                <div key={asset.id}>
                  <div className="alloc-row-head">
                    <div>
                      <strong style={{ color: 'var(--navy-900)' }}>{asset.category}</strong>{' '}
                      <span
                        className={`badge ${
                          asset.riskLevel === 'Conservative'
                            ? 'badge-success'
                            : asset.riskLevel === 'Moderate'
                              ? 'badge-warn'
                              : 'badge-navy'
                        }`}
                      >
                        {asset.riskLevel}
                      </span>
                    </div>
                    <div className="tabular" style={{ fontWeight: 700, color: 'var(--navy-900)' }}>
                      {formatUGX(asset.allocationUgx)} ({pct}%)
                    </div>
                  </div>
                  <div className="alloc-track" aria-hidden="true">
                    <div className="alloc-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <div style={{ fontSize: '0.83rem', color: 'var(--muted)', marginBlockStart: '0.25rem' }}>
                    Avg. yield {asset.annualYieldPercent}% p.a. — {asset.notes}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card" aria-labelledby="audit-log-heading">
          <h2 id="audit-log-heading" style={{ fontSize: '1.18rem', marginBlockEnd: '0.35rem' }}>
            Recent Accountability &amp; Audit Trail
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--muted)', marginBlockEnd: '1rem' }}>
            Every leadership action, role appointment, statement dispatch, and loan decision is
            timestamped automatically.
          </p>

          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {auditLogs.slice(0, 6).map((log) => (
              <div
                key={log.id}
                style={{
                  padding: '0.75rem 0.9rem',
                  border: '1px solid var(--border)',
                  borderInlineStart: '3px solid var(--navy-900)',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--navy-50)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    gap: '0.35rem',
                    fontSize: '0.84rem',
                  }}
                >
                  <strong style={{ color: 'var(--navy-900)' }}>{log.action}</strong>
                  <span style={{ color: 'var(--muted)' }}>{log.timestamp}</span>
                </div>
                <div style={{ fontSize: '0.88rem', marginBlockStart: '0.2rem' }}>{log.detail}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--gold-700)', fontWeight: 600, marginBlockStart: '0.2rem' }}>
                  Recorded by {log.actor} ({log.actorRole})
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Printable One-Click AGM & Audit Pack Dialog */}
      <ModalDialog
        open={agmOpen}
        title="Maalum Investments — AGM & Audit Executive Pack"
        wide
        onClose={() => setAgmOpen(false)}
        footer={
          <>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAgmOpen(false)}>
              Close
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}>
              <Printer size={16} aria-hidden="true" />
              Print / Save A4 PDF
            </button>
          </>
        }
      >
        <div className="statement-sheet">
          <div className="statement-banner">
            <div>
              <div style={{ fontSize: '0.8rem', color: '#f4dfba', fontWeight: 700, letterSpacing: '0.08em' }}>
                ANNUAL GENERAL MEETING &amp; AUDIT SUMMARY
              </div>
              <h2>Maalum Investments · Club Maalum</h2>
            </div>
            <div style={{ textAlign: 'end', fontSize: '0.86rem', color: '#e4ebf5' }}>
              Prepared by: {activeOfficer.name} ({activeOfficer.role})
              <br />
              Currency: Ugandan Shillings (UGX)
            </div>
          </div>

          <div className="kpi-grid" style={{ marginBlockEnd: '1.25rem' }}>
            <div className="kpi-card">
              <div className="kpi-label">Total Member Contributions</div>
              <div className="kpi-value">{formatUGX(totalContributions)}</div>
            </div>
            <div className="kpi-card accent-gold">
              <div className="kpi-label">Estimated Annual Yield</div>
              <div className="kpi-value">{formatUGX(totalEstimatedYield)}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Outstanding Member Loans</div>
              <div className="kpi-value">{formatUGX(outstandingLoans)}</div>
            </div>
          </div>

          <h3 style={{ fontSize: '1.05rem', marginBlockEnd: '0.5rem' }}>Asset Allocation Summary</h3>
          <div className="table-wrapper" style={{ marginBlockEnd: '1.25rem' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Asset Category</th>
                  <th>Risk Profile</th>
                  <th>Allocation (UGX)</th>
                  <th>Yield p.a.</th>
                </tr>
              </thead>
              <tbody>
                {assets.map((a) => (
                  <tr key={a.id}>
                    <th>{a.category}</th>
                    <td data-label="Risk">{a.riskLevel}</td>
                    <td data-label="Allocation" className="tabular">
                      {formatUGX(a.allocationUgx)}
                    </td>
                    <td data-label="Yield" className="tabular">
                      {a.annualYieldPercent}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 style={{ fontSize: '1.05rem', marginBlockEnd: '0.5rem' }}>Active Loan Book Snapshot</h3>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Principal</th>
                  <th>Total Repayable</th>
                  <th>Repaid</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {loans.map((l) => {
                  const { totalRepayable } = calculateLoanTotals(l.principal, l.interestRatePercent);
                  return (
                    <tr key={l.id}>
                      <th>{l.memberName}</th>
                      <td data-label="Principal" className="tabular">
                        {formatUGX(l.principal)}
                      </td>
                      <td data-label="Repayable" className="tabular">
                        {formatUGX(totalRepayable)}
                      </td>
                      <td data-label="Repaid" className="tabular">
                        {formatUGX(l.amountRepaid)}
                      </td>
                      <td data-label="Status">{l.status}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}

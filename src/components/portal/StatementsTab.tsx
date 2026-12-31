import { useState } from 'react';
import { CheckCircle2, Mail, Printer, Send } from 'lucide-react';
import type { LoanRecord, Member } from '../../types';
import { calculateLoanTotals, formatShortDate, formatUGX } from '../../utils/format';

interface StatementsTabProps {
  activeOfficer: Member;
  members: Member[];
  loans: LoanRecord[];
  selectedMemberId: string;
  onSelectMember: (memberId: string) => void;
  onDispatchStatements: (targetLabel: string, count: number, memberId?: string) => void;
}

export function StatementsTab({
  activeOfficer,
  members,
  loans,
  selectedMemberId,
  onSelectMember,
  onDispatchStatements,
}: StatementsTabProps) {
  const [periodLabel, setPeriodLabel] = useState('December 2026');
  const [noticeText, setNoticeText] = useState(
    'Thank you for your continued discipline and fellowship. Our Q1 Members & Youth Stewardship Forum takes place in February 2027.'
  );
  const [dispatchStatus, setDispatchStatus] = useState('');

  const member = members.find((m) => m.id === selectedMemberId) ?? members[0];
  const memberLoans = loans.filter((l) => l.memberId === member.id && l.status !== 'Cleared');
  const totalLoanBalance = memberLoans.reduce((sum, l) => {
    const { totalRepayable } = calculateLoanTotals(l.principal, l.interestRatePercent);
    return sum + Math.max(0, totalRepayable - l.amountRepaid);
  }, 0);

  const canSend = activeOfficer.permissions.sendStatements;

  const handleSendOne = () => {
    onDispatchStatements(`${member.name} (${periodLabel})`, 1, member.id);
    setDispatchStatus(
      `Demo dispatch complete: ${periodLabel} email & PDF statement queued for ${member.name} (${member.email}).`
    );
  };

  const handleSendAll = () => {
    onDispatchStatements(`All ${members.length} Active Members (${periodLabel})`, members.length);
    setDispatchStatus(
      `Demo batch complete: ${periodLabel} email & PDF statements queued for all ${members.length} members.`
    );
  };

  return (
    <div style={{ display: 'grid', gap: '1.35rem' }}>
      <div className="portal-page-head no-print">
        <div>
          <h1>Automated Monthly Email Statements</h1>
          <p>
            Preview the exact plain-language email and printable A4 PDF statement sent to members
            every month—requiring zero passwords for older members to read.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => window.print()}
          >
            <Printer size={16} aria-hidden="true" />
            Print / Save PDF
          </button>
          <button
            type="button"
            className="btn btn-gold btn-sm"
            disabled={!canSend}
            title={canSend ? 'Send monthly statement batch' : 'Requires Send Monthly Statements permission'}
            onClick={handleSendAll}
          >
            <Send size={16} aria-hidden="true" />
            Send Batch to All ({members.length})
          </button>
        </div>
      </div>

      {dispatchStatus ? (
        <div className="status-banner success no-print" role="status" aria-live="polite">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle2 size={18} aria-hidden="true" />
            <span>{dispatchStatus}</span>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setDispatchStatus('')}
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {/* Controls */}
      <div className="card no-print">
        <div className="form-row-2">
          <div className="field">
            <label htmlFor="stmt-member">Select Member to Preview</label>
            <select
              id="stmt-member"
              value={member.id}
              onChange={(e) => onSelectMember(e.target.value)}
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.id}) — {m.email}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="stmt-period">Statement Month</label>
            <select
              id="stmt-period"
              value={periodLabel}
              onChange={(e) => setPeriodLabel(e.target.value)}
            >
              <option value="December 2026">December 2026</option>
              <option value="January 2027">January 2027</option>
              <option value="February 2027">February 2027</option>
            </select>
          </div>
        </div>

        <div className="field" style={{ marginBlockStart: '1rem' }}>
          <label htmlFor="stmt-note">Treasurer&apos;s Monthly Note (Included in Email &amp; PDF)</label>
          <textarea
            id="stmt-note"
            value={noticeText}
            onChange={(e) => setNoticeText(e.target.value)}
            style={{ minBlockSize: '74px' }}
          />
        </div>

        <div style={{ marginBlockStart: '0.9rem', display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={!canSend}
            onClick={handleSendOne}
          >
            <Mail size={16} aria-hidden="true" />
            Send Statement to {member.name}
          </button>
          <span style={{ alignSelf: 'center', fontSize: '0.86rem', color: 'var(--muted)' }}>
            Last dispatched: <strong>{formatShortDate(member.lastStatementSent)}</strong>
          </span>
        </div>
      </div>

      {/* Live Preview of Email + Printable A4 PDF Statement */}
      <article className="statement-sheet" aria-label="Monthly Member Statement Preview">
        <div className="statement-banner">
          <div>
            <div style={{ fontSize: '0.8rem', color: '#f4dfba', fontWeight: 700, letterSpacing: '0.08em' }}>
              MONTHLY MEMBER STATEMENT · {periodLabel.toUpperCase()}
            </div>
            <h2>Maalum Investments · Club Maalum</h2>
          </div>
          <div style={{ textAlign: 'end', fontSize: '0.88rem', color: '#e4ebf5' }}>
            Member ID: <strong>{member.id}</strong>
            <br />
            Email: {member.email}
          </div>
        </div>

        <p style={{ marginBlockEnd: '1rem' }}>
          Dear <strong>{member.name}</strong>,
          <br />
          Below is your monthly standing summary with Maalum Investments for{' '}
          <strong>{periodLabel}</strong>. A printable PDF copy is attached for your personal files.
        </p>

        <div className="kpi-grid" style={{ marginBlockEnd: '1.25rem' }}>
          <div className="kpi-card">
            <div className="kpi-label">Cumulative Contributions</div>
            <div className="kpi-value">{formatUGX(member.totalContribution)}</div>
            <div className="kpi-sub">Monthly pledge: {formatUGX(member.monthlyContribution)}</div>
          </div>

          <div className="kpi-card accent-gold">
            <div className="kpi-label">Estimated Annual Yield (12%)</div>
            <div className="kpi-value">{formatUGX(member.estimatedAnnualYield)}</div>
            <div className="kpi-sub">Audited at Annual General Meeting</div>
          </div>

          <div className="kpi-card">
            <div className="kpi-label">Active Loan Balance</div>
            <div className="kpi-value">{formatUGX(totalLoanBalance)}</div>
            <div className="kpi-sub">
              {memberLoans.length === 0
                ? 'No outstanding loans'
                : `${memberLoans.length} active facility`}
            </div>
          </div>
        </div>

        {memberLoans.length > 0 ? (
          <div className="table-wrapper" style={{ marginBlockEnd: '1.2rem' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Loan Ref</th>
                  <th>Principal</th>
                  <th>Total Repayable</th>
                  <th>Paid to Date</th>
                  <th>Due Date</th>
                </tr>
              </thead>
              <tbody>
                {memberLoans.map((l) => {
                  const { totalRepayable } = calculateLoanTotals(l.principal, l.interestRatePercent);
                  return (
                    <tr key={l.id}>
                      <th>{l.id}</th>
                      <td data-label="Principal" className="tabular">
                        {formatUGX(l.principal)}
                      </td>
                      <td data-label="Total Repayable" className="tabular">
                        {formatUGX(totalRepayable)}
                      </td>
                      <td data-label="Paid" className="tabular">
                        {formatUGX(l.amountRepaid)}
                      </td>
                      <td data-label="Due Date">{formatShortDate(l.dueDate)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}

        <div className="card card-warm" style={{ marginBlockEnd: '1rem' }}>
          <strong style={{ color: 'var(--navy-900)', display: 'block', marginBlockEnd: '0.3rem' }}>
            Note from the Office of the Treasurer
          </strong>
          <p style={{ margin: 0, color: 'var(--ink)' }}>{noticeText}</p>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: '0.5rem',
            fontSize: '0.84rem',
            color: 'var(--muted)',
            borderBlockStart: '1px solid var(--border)',
            paddingBlockStart: '0.85rem',
          }}
        >
          <span>
            Recorded Next-of-Kin / Youth Contact: <strong>{member.nextOfKinName}</strong> (
            {member.nextOfKinRelation})
          </span>
          <span>Prepared via Maalum Investments Digital Portal</span>
        </div>
      </article>
    </div>
  );
}

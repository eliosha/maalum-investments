import { useState, type FormEvent } from 'react';
import { Check, PlusCircle, X } from 'lucide-react';
import type { InquiryApplication, LoanRecord, Member } from '../../types';
import { calculateLoanTotals, formatShortDate, formatUGX, formatUGXCompact } from '../../utils/format';
import { ModalDialog } from '../ModalDialog';

interface LoansTabProps {
  activeOfficer: Member;
  members: Member[];
  loans: LoanRecord[];
  applications: InquiryApplication[];
  onApproveApplication: (appId: string, decision: 'Approved' | 'Declined') => void;
  onAddLoan: (loan: LoanRecord) => void;
  onRecordRepayment: (loanId: string, amountUgx: number) => void;
}

export function LoansTab({
  activeOfficer,
  members,
  loans,
  applications,
  onApproveApplication,
  onAddLoan,
  onRecordRepayment,
}: LoansTabProps) {
  const [newLoanOpen, setNewLoanOpen] = useState(false);
  const [memberId, setMemberId] = useState(members[0]?.id ?? '');
  const [principalInput, setPrincipalInput] = useState('5000000');
  const [rateInput, setRateInput] = useState('10');
  const [termMonths, setTermMonths] = useState('6');
  const [purpose, setPurpose] = useState('');

  const [repayLoan, setRepayLoan] = useState<LoanRecord | null>(null);
  const [repayAmount, setRepayAmount] = useState('1000000');

  const canManageLoans = activeOfficer.permissions.manageLoans;
  const canApprove = activeOfficer.permissions.approveApplications;

  const totalDisbursed = loans.reduce((sum, l) => sum + l.principal, 0);
  const totalInterestExpected = loans.reduce(
    (sum, l) => sum + calculateLoanTotals(l.principal, l.interestRatePercent).expectedInterest,
    0
  );
  const totalRepayableAll = totalDisbursed + totalInterestExpected;
  const totalCollectedAll = loans.reduce((sum, l) => sum + l.amountRepaid, 0);
  const overallRecoveryPct =
    totalRepayableAll > 0 ? Math.round((totalCollectedAll / totalRepayableAll) * 100) : 100;

  const parsedPrincipal = Number(principalInput.replace(/[^0-9]/g, '')) || 0;
  const parsedRate = Number(rateInput) || 0;
  const preview = calculateLoanTotals(parsedPrincipal, parsedRate);

  const handleCreateLoan = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const borrower = members.find((m) => m.id === memberId);
    if (!borrower || parsedPrincipal < 100_000) return;

    const now = new Date();
    const due = new Date(now);
    due.setMonth(due.getMonth() + (Number(termMonths) || 6));

    onAddLoan({
      id: `LN-2027-0${loans.length + 1}`,
      memberId: borrower.id,
      memberName: borrower.name,
      principal: parsedPrincipal,
      interestRatePercent: parsedRate,
      termMonths: Number(termMonths) || 6,
      amountRepaid: 0,
      disbursedDate: now.toISOString().slice(0, 10),
      dueDate: due.toISOString().slice(0, 10),
      status: 'On Track',
      approvedBy: `${activeOfficer.name} (${activeOfficer.role})`,
      purpose: purpose.trim() || 'Member credit facility',
    });

    setNewLoanOpen(false);
    setPurpose('');
  };

  const handleRepaySubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!repayLoan) return;
    const amt = Number(repayAmount.replace(/[^0-9]/g, '')) || 0;
    if (amt <= 0) return;
    onRecordRepayment(repayLoan.id, amt);
    setRepayLoan(null);
  };

  return (
    <div style={{ display: 'grid', gap: '1.35rem' }}>
      <div className="portal-page-head">
        <div>
          <h1>Loans, Interest &amp; Website Applications</h1>
          <p>
            Review incoming requests submitted on the public website and monitor active loans,
            interest rates, and expected returns.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={!canManageLoans}
          title={
            canManageLoans
              ? 'Record a new member loan'
              : 'Current appointed role cannot create loans'
          }
          onClick={() => setNewLoanOpen(true)}
        >
          <PlusCircle size={16} aria-hidden="true" />
          Record New Loan
        </button>
      </div>

      {/* Visual Loan Book Health Strip */}
      <section className="viz-grid-3" aria-label="Loan book summary">
        <div className="viz-card" style={{ gap: '0.45rem' }}>
          <div className="viz-card-head">
            <span className="viz-card-title">Total Principal Disbursed</span>
            <span className="badge badge-navy">{loans.length} facilities</span>
          </div>
          <div className="viz-big-num">{formatUGXCompact(totalDisbursed)}</div>
          <div className="viz-subline">
            Expected interest return: <strong>+{formatUGXCompact(totalInterestExpected)}</strong>
          </div>
        </div>

        <div className="viz-card" style={{ gap: '0.5rem' }}>
          <div className="viz-card-head">
            <span className="viz-card-title">Overall Repayment Recovery</span>
            <span className="viz-delta-pill">{overallRecoveryPct}% recovered</span>
          </div>
          <div className="viz-big-num">{formatUGXCompact(totalCollectedAll)}</div>
          <div className="inline-progress-track">
            <div className="inline-progress-fill success" style={{ width: `${overallRecoveryPct}%` }} />
          </div>
        </div>

        <div className="viz-card" style={{ gap: '0.45rem' }}>
          <div className="viz-card-head">
            <span className="viz-card-title">Incoming Web Queue</span>
            <span className="badge badge-gold">Live sync</span>
          </div>
          <div className="viz-big-num">
            {applications.filter((a) => a.status === 'Pending Review').length} Pending
          </div>
          <div className="viz-subline">
            {loans.filter((l) => l.status === 'Overdue').length} overdue ·{' '}
            {loans.filter((l) => l.status === 'Cleared').length} cleared in full
          </div>
        </div>
      </section>

      {/* Incoming Public Website Applications */}
      <div
        tabIndex={0}
        role="region"
        aria-labelledby="apps-table-caption"
        className="table-wrapper"
      >
        <table className="data-table">
          <caption id="apps-table-caption">
            Incoming Website Applications &amp; Inquiries ({applications.length})
          </caption>
          <thead>
            <tr>
              <th>Applicant</th>
              <th>Type</th>
              <th>Requested Amount</th>
              <th>Purpose</th>
              <th>Status</th>
              <th>Review Action</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => (
              <tr key={app.id}>
                <th>
                  <div>{app.applicantName}</div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 500, color: 'var(--muted)' }}>
                    {app.id} · {app.submittedAt}
                  </div>
                </th>
                <td data-label="Type">
                  <span className="badge badge-navy">{app.type}</span>
                </td>
                <td data-label="Amount" className="tabular" style={{ fontWeight: 700 }}>
                  {app.requestedAmount ? formatUGX(app.requestedAmount) : '—'}
                </td>
                <td data-label="Purpose" style={{ maxInlineSize: '30ch' }}>
                  {app.purpose}
                </td>
                <td data-label="Status">
                  <span
                    className={`badge ${
                      app.status === 'Approved'
                        ? 'badge-success'
                        : app.status === 'Declined'
                          ? 'badge-danger'
                          : 'badge-warn'
                    }`}
                  >
                    {app.status}
                  </span>
                </td>
                <td data-label="Action">
                  {app.status === 'Pending Review' ? (
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={!canApprove}
                        title={canApprove ? 'Approve request' : 'Requires Approve Applications permission'}
                        onClick={() => onApproveApplication(app.id, 'Approved')}
                      >
                        <Check size={14} aria-hidden="true" />
                        Approve
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        disabled={!canApprove}
                        onClick={() => onApproveApplication(app.id, 'Declined')}
                      >
                        <X size={14} aria-hidden="true" />
                        Decline
                      </button>
                    </div>
                  ) : (
                    <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                      {app.reviewedBy ?? 'Reviewed'}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Active Loan Book */}
      <div
        tabIndex={0}
        role="region"
        aria-labelledby="loans-table-caption"
        className="table-wrapper"
      >
        <table className="data-table">
          <caption id="loans-table-caption">
            Member Loan Book &amp; Expected Returns ({loans.length} records)
          </caption>
          <thead>
            <tr>
              <th>Borrower</th>
              <th>Principal &amp; Rate</th>
              <th>Expected Return</th>
              <th>Remaining Balance</th>
              <th>Due Date &amp; Status</th>
              <th>Repayment</th>
            </tr>
          </thead>
          <tbody>
            {loans.map((l) => {
              const { expectedInterest, totalRepayable } = calculateLoanTotals(
                l.principal,
                l.interestRatePercent
              );
              const balance = Math.max(0, totalRepayable - l.amountRepaid);
              const repaidPct = Math.min(100, Math.round((l.amountRepaid / totalRepayable) * 100));
              return (
                <tr key={l.id}>
                  <th>
                    <div>{l.memberName}</div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 500, color: 'var(--muted)' }}>
                      {l.id} · {l.purpose}
                    </div>
                  </th>
                  <td data-label="Principal" className="tabular">
                    <strong>{formatUGX(l.principal)}</strong>
                    <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                      {l.interestRatePercent}% · {l.termMonths} months
                    </div>
                  </td>
                  <td data-label="Expected Return" className="tabular">
                    <strong>{formatUGX(totalRepayable)}</strong>
                    <div style={{ fontSize: '0.78rem', color: 'var(--success-fg)' }}>
                      +{formatUGX(expectedInterest)} interest
                    </div>
                  </td>
                  <td data-label="Balance" className="tabular" style={{ fontWeight: 700 }}>
                    <div className="inline-progress-wrap">
                      <div>{formatUGX(balance)}</div>
                      <div className="inline-progress-track">
                        <div
                          className={`inline-progress-fill${
                            l.status === 'Cleared'
                              ? ' success'
                              : l.status === 'Overdue'
                                ? ' danger'
                                : ''
                          }`}
                          style={{ width: `${repaidPct}%` }}
                        />
                      </div>
                      <div style={{ fontSize: '0.76rem', fontWeight: 500, color: 'var(--muted)' }}>
                        {repaidPct}% repaid ({formatUGXCompact(l.amountRepaid)})
                      </div>
                    </div>
                  </td>
                  <td data-label="Status">
                    <div>{formatShortDate(l.dueDate)}</div>
                    <span
                      className={`badge ${
                        l.status === 'Cleared' || l.status === 'On Track'
                          ? 'badge-success'
                          : l.status === 'Due Soon'
                            ? 'badge-warn'
                            : 'badge-danger'
                      }`}
                    >
                      {l.status}
                    </span>
                  </td>
                  <td data-label="Repayment">
                    {l.status !== 'Cleared' ? (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        disabled={!canManageLoans}
                        onClick={() => {
                          setRepayLoan(l);
                          setRepayAmount(String(Math.min(balance, 1_000_000)));
                        }}
                      >
                        Log Payment
                      </button>
                    ) : (
                      <span className="badge badge-success">Paid in Full</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* New Loan & Live Interest Calculator Dialog */}
      <ModalDialog
        open={newLoanOpen}
        title="Record New Member Loan & Interest Calculator"
        onClose={() => setNewLoanOpen(false)}
      >
        <form className="form-stack" onSubmit={handleCreateLoan}>
          <div className="field">
            <label htmlFor="loan-member">Member Borrower</label>
            <select
              id="loan-member"
              value={memberId}
              onChange={(e) => setMemberId(e.target.value)}
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.id}) — Savings {formatUGX(m.totalContribution)}
                </option>
              ))}
            </select>
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="loan-principal">Principal Amount (UGX)</label>
              <input
                id="loan-principal"
                type="text"
                inputMode="numeric"
                required
                value={principalInput}
                onChange={(e) => setPrincipalInput(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="loan-rate">Interest Rate (%)</label>
              <input
                id="loan-rate"
                type="text"
                inputMode="decimal"
                required
                value={rateInput}
                onChange={(e) => setRateInput(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="loan-term">Repayment Term (Months)</label>
              <select
                id="loan-term"
                value={termMonths}
                onChange={(e) => setTermMonths(e.target.value)}
              >
                <option value="3">3 Months</option>
                <option value="6">6 Months</option>
                <option value="9">9 Months</option>
                <option value="12">12 Months</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="loan-purpose">Loan Purpose</label>
              <input
                id="loan-purpose"
                type="text"
                required
                placeholder="e.g. Property maintenance"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
              />
            </div>
          </div>

          <div className="card card-warm">
            <strong style={{ color: 'var(--navy-900)' }}>Automatic Return Preview</strong>
            <div
              className="tabular"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '0.75rem',
                marginBlockStart: '0.5rem',
              }}
            >
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Expected Interest</div>
                <strong style={{ color: 'var(--success-fg)' }}>
                  {formatUGX(preview.expectedInterest)}
                </strong>
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Total Repayable</div>
                <strong style={{ color: 'var(--navy-900)' }}>
                  {formatUGX(preview.totalRepayable)}
                </strong>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setNewLoanOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              Record Loan Facility
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Log Repayment Dialog */}
      <ModalDialog
        open={Boolean(repayLoan)}
        title={repayLoan ? `Log Repayment — ${repayLoan.memberName}` : 'Log Repayment'}
        onClose={() => setRepayLoan(null)}
      >
        {repayLoan ? (
          <form className="form-stack" onSubmit={handleRepaySubmit}>
            <p style={{ marginBlockEnd: 0, color: 'var(--muted)' }}>
              Facility <strong>{repayLoan.id}</strong> · Already repaid{' '}
              <strong>{formatUGX(repayLoan.amountRepaid)}</strong>
            </p>
            <div className="field">
              <label htmlFor="repay-amount">Payment Amount Received (UGX)</label>
              <input
                id="repay-amount"
                type="text"
                inputMode="numeric"
                required
                autoFocus
                value={repayAmount}
                onChange={(e) => setRepayAmount(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setRepayLoan(null)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm">
                Save Repayment
              </button>
            </div>
          </form>
        ) : null}
      </ModalDialog>
    </div>
  );
}

import { useState, type FormEvent } from 'react';
import { Mail, Search, UserPlus } from 'lucide-react';
import type { Member } from '../../types';
import { ROLE_PRESETS } from '../../data/seedData';
import { formatUGX, formatUGXCompact } from '../../utils/format';
import { ModalDialog } from '../ModalDialog';

interface MembersTabProps {
  activeOfficer: Member;
  members: Member[];
  onAddMember: (member: Member) => void;
  onInspectStatement: (memberId: string) => void;
}

export function MembersTab({
  activeOfficer,
  members,
  onAddMember,
  onInspectStatement,
}: MembersTabProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | Member['status']>('All');
  const [addOpen, setAddOpen] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState<Member['status']>('Active');
  const [totalContribution, setTotalContribution] = useState('5000000');
  const [monthlyContribution, setMonthlyContribution] = useState('350000');
  const [nextOfKinName, setNextOfKinName] = useState('');
  const [nextOfKinRelation, setNextOfKinRelation] = useState('');
  const [youthEngaged, setYouthEngaged] = useState(true);

  const canManageMembers = activeOfficer.permissions.manageMembers;

  const totalCapital = members.reduce((sum, m) => sum + m.totalContribution, 0);
  const maxContrib = Math.max(...members.map((m) => m.totalContribution), 1);
  const youthCount = members.filter((m) => m.youthEngaged).length;
  const youthPct = members.length > 0 ? Math.round((youthCount / members.length) * 100) : 0;
  const seniorCount = members.filter((m) => m.status === 'Senior Fellow').length;

  const filtered = members.filter((m) => {
    const matchesStatus = statusFilter === 'All' || m.status === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.role.toLowerCase().includes(q) ||
      m.nextOfKinName.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const handleAddSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const contrib = Number(totalContribution.replace(/[^0-9]/g, '')) || 0;
    const monthly = Number(monthlyContribution.replace(/[^0-9]/g, '')) || 0;
    const newMember: Member = {
      id: `M-0${members.length + 1}`,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      joinedYear: 2026,
      status,
      role: 'General Member',
      permissions: { ...ROLE_PRESETS['General Member'] },
      totalContribution: contrib,
      estimatedAnnualYield: Math.round(contrib * 0.12),
      monthlyContribution: monthly,
      nextOfKinName: nextOfKinName.trim() || 'Not specified',
      nextOfKinRelation: nextOfKinRelation.trim() || 'Family',
      youthEngaged,
      lastStatementSent: 'Pending first cycle',
    };
    onAddMember(newMember);
    setAddOpen(false);
    setName('');
    setEmail('');
    setPhone('');
    setNextOfKinName('');
    setNextOfKinRelation('');
  };

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div className="portal-page-head">
        <div>
          <h1>Members &amp; Next-Gen Directory</h1>
          <p>
            Track active members, pooled contributions, appointed club titles, and linked next-of-kin
            / youth participants for continuity.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={!canManageMembers}
          title={
            canManageMembers
              ? 'Register a new member'
              : 'Your current appointed role has read-only access to members'
          }
          onClick={() => setAddOpen(true)}
        >
          <UserPlus size={16} aria-hidden="true" />
          Add New Member
        </button>
      </div>

      {/* Visual Member Summary Strip */}
      <section className="viz-grid-3" aria-label="Membership visual summary">
        <div className="viz-card" style={{ gap: '0.45rem' }}>
          <div className="viz-card-head">
            <span className="viz-card-title">Total Member Equity</span>
            <span className="badge badge-navy">{members.length} members</span>
          </div>
          <div className="viz-big-num">{formatUGXCompact(totalCapital)}</div>
          <div className="viz-subline">
            Avg. {formatUGXCompact(Math.round(totalCapital / Math.max(1, members.length)))} per member
          </div>
        </div>

        <div className="viz-card" style={{ gap: '0.5rem' }}>
          <div className="viz-card-head">
            <span className="viz-card-title">Club Maalum Youth Continuity</span>
            <span className="viz-delta-pill">{youthPct}% engaged</span>
          </div>
          <div className="viz-big-num">
            {youthCount} / {members.length} Families
          </div>
          <div className="inline-progress-track">
            <div className="inline-progress-fill success" style={{ width: `${youthPct}%` }} />
          </div>
        </div>

        <div className="viz-card" style={{ gap: '0.45rem' }}>
          <div className="viz-card-head">
            <span className="viz-card-title">Generation Balance</span>
            <span className="badge badge-gold">60+ &amp; Youth</span>
          </div>
          <div className="viz-big-num">{seniorCount} Senior Fellows</div>
          <div className="viz-subline">
            {members.filter((m) => m.status === 'Active').length} Active ·{' '}
            {members.filter((m) => m.status === 'Youth Associate').length} Youth Associate
          </div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <search className="card" style={{ padding: '1rem 1.15rem' }}>
        <div className="form-row-2" style={{ alignItems: 'end' }}>
          <div className="field">
            <label htmlFor="member-search">Search Members, Roles, or Youth Contacts</label>
            <div style={{ position: 'relative' }}>
              <input
                id="member-search"
                type="search"
                placeholder="Type a name, role, or next-of-kin..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{ width: '100%', paddingInlineStart: '2.4rem' }}
              />
              <Search
                size={17}
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  insetInlineStart: '0.8rem',
                  insetBlockStart: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--muted)',
                  pointerEvents: 'none',
                }}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="member-status-filter">Membership Category</label>
            <select
              id="member-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | Member['status'])}
            >
              <option value="All">All Categories ({members.length})</option>
              <option value="Senior Fellow">Senior Fellows</option>
              <option value="Active">Active Members</option>
              <option value="Youth Associate">Youth Associates</option>
            </select>
          </div>
        </div>
      </search>

      {/* Responsive Members Table */}
      <div
        tabIndex={0}
        role="region"
        aria-labelledby="members-table-caption"
        className="table-wrapper"
      >
        <table className="data-table">
          <caption id="members-table-caption">
            Maalum Investments Member Register ({filtered.length} shown)
          </caption>
          <thead>
            <tr>
              <th>Member</th>
              <th>Appointed Role</th>
              <th>Total Contributions</th>
              <th>Est. Annual Yield</th>
              <th>Next-Gen / Youth Link</th>
              <th>Statement</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((m) => (
              <tr key={m.id}>
                <th>
                  <div>{m.name}</div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--muted)' }}>
                    {m.id} · {m.phone}
                  </div>
                </th>
                <td data-label="Role">
                  <span
                    className={`badge ${
                      m.role === 'General Member' ? 'badge-neutral' : 'badge-gold'
                    }`}
                  >
                    {m.role}
                  </span>
                </td>
                <td data-label="Contributions" className="tabular" style={{ fontWeight: 700 }}>
                  <div className="inline-progress-wrap">
                    <div>{formatUGX(m.totalContribution)}</div>
                    <div className="inline-progress-track">
                      <div
                        className="inline-progress-fill"
                        style={{
                          width: `${Math.max(12, Math.round((m.totalContribution / maxContrib) * 100))}%`,
                        }}
                      />
                    </div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 500, color: 'var(--muted)' }}>
                      {formatUGX(m.monthlyContribution)}/mo ·{' '}
                      {Math.round((m.totalContribution / Math.max(1, totalCapital)) * 100)}% share
                    </div>
                  </div>
                </td>
                <td data-label="Est. Yield" className="tabular" style={{ color: 'var(--success-fg)', fontWeight: 600 }}>
                  {formatUGX(m.estimatedAnnualYield)}
                </td>
                <td data-label="Next-Gen Link">
                  <div style={{ fontWeight: 600 }}>{m.nextOfKinName}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                    {m.nextOfKinRelation}{' '}
                    {m.youthEngaged ? (
                      <span className="badge badge-success" style={{ marginInlineStart: 4 }}>
                        Youth Active
                      </span>
                    ) : null}
                  </div>
                </td>
                <td data-label="Action">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => onInspectStatement(m.id)}
                  >
                    <Mail size={15} aria-hidden="true" />
                    Statement
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Member Dialog */}
      <ModalDialog
        open={addOpen}
        title="Register New Member"
        onClose={() => setAddOpen(false)}
      >
        <form className="form-stack" onSubmit={handleAddSubmit}>
          <div className="field">
            <label htmlFor="new-member-name">Full Name</label>
            <input
              id="new-member-name"
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="new-member-email">Email (for monthly statements)</label>
              <input
                id="new-member-email"
                type="email"
                required
                autoCorrect="off"
                autoCapitalize="none"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="new-member-phone">Phone Number</label>
              <input
                id="new-member-phone"
                type="tel"
                required
                placeholder="+256 7XX XXX XXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="new-member-status">Category</label>
              <select
                id="new-member-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as Member['status'])}
              >
                <option value="Senior Fellow">Senior Fellow (60+)</option>
                <option value="Active">Active Member</option>
                <option value="Youth Associate">Youth Associate</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="new-member-contrib">Opening Contribution (UGX)</label>
              <input
                id="new-member-contrib"
                type="text"
                inputMode="numeric"
                value={totalContribution}
                onChange={(e) => setTotalContribution(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="new-member-monthly">Monthly Contribution (UGX)</label>
              <input
                id="new-member-monthly"
                type="text"
                inputMode="numeric"
                value={monthlyContribution}
                onChange={(e) => setMonthlyContribution(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="new-member-nok">Next-of-Kin / Youth Contact</label>
              <input
                id="new-member-nok"
                type="text"
                placeholder="e.g. Joshua Mukasa"
                value={nextOfKinName}
                onChange={(e) => setNextOfKinName(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row-2" style={{ alignItems: 'center' }}>
            <div className="field">
              <label htmlFor="new-member-rel">Relationship</label>
              <input
                id="new-member-rel"
                type="text"
                placeholder="e.g. Daughter (Youth Forum)"
                value={nextOfKinRelation}
                onChange={(e) => setNextOfKinRelation(e.target.value)}
              />
            </div>
            <label className="radio-option" style={{ marginBlockStart: '1.1rem' }}>
              <input
                type="checkbox"
                checked={youthEngaged}
                onChange={(e) => setYouthEngaged(e.target.checked)}
              />
              <span>Attends Club Maalum Youth Forums</span>
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAddOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              Save Member Record
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}

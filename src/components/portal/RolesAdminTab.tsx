import { useState } from 'react';
import { Eye, ShieldCheck, UserCog } from 'lucide-react';
import type { Member, PermissionKey, RoleTitle } from '../../types';
import { PERMISSION_META } from '../../data/seedData';

interface RolesAdminTabProps {
  activeOfficer: Member;
  members: Member[];
  onAppointRole: (memberId: string, newRole: RoleTitle) => void;
  onTogglePermission: (memberId: string, permission: PermissionKey) => void;
  onPreviewAsMember: (memberId: string) => void;
}

const ALL_ROLES: RoleTitle[] = [
  'Administrator',
  'Chairman',
  'Treasurer',
  'Auditor / Reviewer',
  'Youth Coordinator',
  'General Member',
];

export function RolesAdminTab({
  activeOfficer,
  members,
  onAppointRole,
  onTogglePermission,
  onPreviewAsMember,
}: RolesAdminTabProps) {
  const [selectedId, setSelectedId] = useState(members[1]?.id ?? members[0].id);
  const selectedMember = members.find((m) => m.id === selectedId) ?? members[0];
  const canManageRoles = activeOfficer.permissions.manageRoles;

  const activePermissionCount = (m: Member) =>
    Object.values(m.permissions).filter(Boolean).length;

  return (
    <div style={{ display: 'grid', gap: '1.35rem' }}>
      <div className="portal-page-head">
        <div>
          <h1>Admin Role Appointment &amp; Access Control</h1>
          <p>
            Instead of rigid separate systems, administrators appoint any member to a leadership
            role and fine-tune exactly which modules they can manage.
          </p>
        </div>
      </div>

      {!canManageRoles ? (
        <div className="status-banner warn" role="status">
          <div>
            <strong>Read-Only View:</strong> You are currently previewing the portal as{' '}
            <strong>
              {activeOfficer.name} ({activeOfficer.role})
            </strong>
            , who does not have <em>Appoint Roles &amp; Access</em> permission. Switch back to an
            Administrator in the top bar to modify appointments.
          </div>
        </div>
      ) : (
        <div className="status-banner info">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <ShieldCheck size={19} aria-hidden="true" />
            <span>
              <strong>Flexible Governance:</strong> Select any member below to appoint a leadership
              title, customize their individual permissions, or click <em>Preview Portal As</em> to
              test their exact view live.
            </span>
          </div>
        </div>
      )}

      {/* Member Directory for Appointment */}
      <div
        tabIndex={0}
        role="region"
        aria-labelledby="roles-table-caption"
        className="table-wrapper"
      >
        <table className="data-table">
          <caption id="roles-table-caption">
            Club Leadership Appointments &amp; Active Permissions
          </caption>
          <thead>
            <tr>
              <th>Member</th>
              <th>Appointed Role</th>
              <th>Portal Access</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => {
              const count = activePermissionCount(m);
              const isSelected = m.id === selectedMember.id;
              return (
                <tr
                  key={m.id}
                  style={
                    isSelected
                      ? { outline: '2px solid var(--gold-600)', outlineOffset: '-2px' }
                      : undefined
                  }
                >
                  <th>
                    <div>{m.name}</div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 500, color: 'var(--muted)' }}>
                      {m.id} · {m.status}
                    </div>
                  </th>
                  <td data-label="Appointed Role">
                    <label htmlFor={`role-select-${m.id}`} className="visually-hidden">
                      Role for {m.name}
                    </label>
                    <select
                      id={`role-select-${m.id}`}
                      value={m.role}
                      disabled={!canManageRoles}
                      onChange={(e) => onAppointRole(m.id, e.target.value as RoleTitle)}
                      style={{
                        font: 'inherit',
                        minBlockSize: '40px',
                        padding: '0.35rem 0.65rem',
                        borderRadius: 'var(--radius-sm)',
                        border: '1.5px solid var(--border-strong)',
                        background: 'var(--surface)',
                        fontWeight: 600,
                        color: 'var(--navy-900)',
                      }}
                    >
                      {ALL_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td data-label="Access">
                    <span className={`badge ${count > 0 ? 'badge-navy' : 'badge-neutral'}`}>
                      {count} / {PERMISSION_META.length} permissions
                    </span>
                  </td>
                  <td data-label="Actions">
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                      <button
                        type="button"
                        className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => setSelectedId(m.id)}
                      >
                        <UserCog size={15} aria-hidden="true" />
                        Customize
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => onPreviewAsMember(m.id)}
                      >
                        <Eye size={15} aria-hidden="true" />
                        Preview As
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Granular Permission Configurator for Selected Member */}
      <section className="card" aria-labelledby="perm-config-heading">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            marginBlockEnd: '1rem',
          }}
        >
          <div>
            <h2 id="perm-config-heading" style={{ fontSize: '1.18rem', marginBlockEnd: '0.2rem' }}>
              Permissions for {selectedMember.name}
            </h2>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--muted)' }}>
              Currently appointed as <strong style={{ color: 'var(--navy-900)' }}>{selectedMember.role}</strong>.
              Changing a member&apos;s role applies sensible defaults, and you can adjust any
              individual capability below.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-gold btn-sm"
            onClick={() => onPreviewAsMember(selectedMember.id)}
          >
            <Eye size={15} aria-hidden="true" />
            Test Portal as {selectedMember.name.split(' ')[0]}
          </button>
        </div>

        <div className="perm-grid">
          {PERMISSION_META.map((perm) => {
            const enabled = selectedMember.permissions[perm.key];
            return (
              <label
                key={perm.key}
                className={`perm-toggle${enabled ? ' enabled' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={enabled}
                  disabled={!canManageRoles}
                  onChange={() => onTogglePermission(selectedMember.id, perm.key)}
                />
                <span>
                  <strong>{perm.label}</strong>
                  <span>{perm.description}</span>
                </span>
              </label>
            );
          })}
        </div>
      </section>
    </div>
  );
}

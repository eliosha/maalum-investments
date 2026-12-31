import { useState, type FormEvent } from 'react';
import { BookOpen, PlusCircle, Printer } from 'lucide-react';
import type { ArchiveEntry, Member } from '../../types';
import { formatShortDate } from '../../utils/format';
import { ModalDialog } from '../ModalDialog';

interface ArchiveTabProps {
  activeOfficer: Member;
  entries: ArchiveEntry[];
  onAddEntry: (entry: ArchiveEntry) => void;
}

export function ArchiveTab({ activeOfficer, entries, onAddEntry }: ArchiveTabProps) {
  const [categoryFilter, setCategoryFilter] = useState<'All' | ArchiveEntry['category']>('All');
  const [readingEntry, setReadingEntry] = useState<ArchiveEntry | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ArchiveEntry['category']>('Member & Youth Talks');
  const [presenter, setPresenter] = useState('');
  const [summary, setSummary] = useState('');
  const [takeawaysRaw, setTakeawaysRaw] = useState('');

  const canManage = activeOfficer.permissions.manageArchive;

  const filtered = entries.filter(
    (e) => categoryFilter === 'All' || e.category === categoryFilter
  );

  const handleAdd = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const lines = takeawaysRaw
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    onAddEntry({
      id: `ARC-0${entries.length + 1}`,
      title: title.trim(),
      category,
      date: new Date().toISOString().slice(0, 10),
      presenter: presenter.trim() || `${activeOfficer.name} (${activeOfficer.role})`,
      audience: 'All Members & Youth',
      summary: summary.trim(),
      keyTakeaways: lines.length > 0 ? lines : ['Summary saved to Club Maalum private archive.'],
    });

    setAddOpen(false);
    setTitle('');
    setPresenter('');
    setSummary('');
    setTakeawaysRaw('');
  };

  return (
    <div style={{ display: 'grid', gap: '1.35rem' }}>
      <div className="portal-page-head">
        <div>
          <h1>Private Meeting &amp; Governance Archive</h1>
          <p>
            A permanent, members-only library for AGM audits, Club Maalum &amp; Youth talks, and
            written governance rules—so club wisdom never gets lost in phone chats.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={!canManage}
          title={canManage ? 'Save a new meeting note' : 'Requires Manage Meeting Archive permission'}
          onClick={() => setAddOpen(true)}
        >
          <PlusCircle size={16} aria-hidden="true" />
          Add Archive Record
        </button>
      </div>

      {/* Category Filter Pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }} role="group" aria-label="Filter archive">
        {(
          ['All', 'AGM Minutes & Audit', 'Member & Youth Talks', 'Club Rules & Governance'] as const
        ).map((cat) => (
          <button
            key={cat}
            type="button"
            className={`btn btn-sm ${categoryFilter === cat ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setCategoryFilter(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Cards Grid */}
      <div className="card-grid-2">
        {filtered.map((entry) => (
          <article
            key={entry.id}
            className="card"
            style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.4rem' }}>
              <span
                className={`badge ${
                  entry.category === 'AGM Minutes & Audit'
                    ? 'badge-navy'
                    : entry.category === 'Member & Youth Talks'
                      ? 'badge-gold'
                      : 'badge-success'
                }`}
              >
                {entry.category}
              </span>
              <span style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>
                {formatShortDate(entry.date)}
              </span>
            </div>

            <h2 style={{ fontSize: '1.15rem', marginBlock: '0.15rem 0' }}>{entry.title}</h2>
            <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--gold-700)' }}>
              {entry.presenter} · {entry.audience}
            </div>
            <p style={{ fontSize: '0.93rem', flexGrow: 1 }}>{entry.summary}</p>

            <div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setReadingEntry(entry)}
              >
                <BookOpen size={15} aria-hidden="true" />
                Read Full Notes ({entry.keyTakeaways.length} takeaways)
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Reader Modal */}
      <ModalDialog
        open={Boolean(readingEntry)}
        title={readingEntry ? readingEntry.title : 'Archive Record'}
        wide
        onClose={() => setReadingEntry(null)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setReadingEntry(null)}
            >
              Close
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => window.print()}
            >
              <Printer size={16} aria-hidden="true" />
              Print Notes
            </button>
          </>
        }
      >
        {readingEntry ? (
          <div style={{ display: 'grid', gap: '0.9rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              <span className="badge badge-gold">{readingEntry.category}</span>
              <span className="badge badge-navy">{readingEntry.audience}</span>
              <span style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
                {formatShortDate(readingEntry.date)} · {readingEntry.presenter}
              </span>
            </div>

            <p className="prose" style={{ marginBlockEnd: '0.25rem' }}>
              {readingEntry.summary}
            </p>

            <div className="card card-warm">
              <h2 style={{ fontSize: '1.05rem', marginBlockEnd: '0.6rem' }}>Key Takeaways</h2>
              <ul style={{ margin: 0, paddingInlineStart: '1.25rem', display: 'grid', gap: '0.5rem' }}>
                {readingEntry.keyTakeaways.map((point, i) => (
                  <li key={i} style={{ color: 'var(--ink)' }}>
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </ModalDialog>

      {/* Add Archive Record Modal */}
      <ModalDialog
        open={addOpen}
        title="Add Private Meeting or Governance Record"
        onClose={() => setAddOpen(false)}
      >
        <form className="form-stack" onSubmit={handleAdd}>
          <div className="field">
            <label htmlFor="arc-title">Document / Meeting Title</label>
            <input
              id="arc-title"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="arc-cat">Category</label>
              <select
                id="arc-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as ArchiveEntry['category'])}
              >
                <option value="AGM Minutes & Audit">AGM Minutes &amp; Audit</option>
                <option value="Member & Youth Talks">Member &amp; Youth Talks</option>
                <option value="Club Rules & Governance">Club Rules &amp; Governance</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="arc-presenter">Presented / Prepared By</label>
              <input
                id="arc-presenter"
                type="text"
                placeholder="e.g. Office of the Treasurer"
                value={presenter}
                onChange={(e) => setPresenter(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="arc-summary">Executive Summary</label>
            <textarea
              id="arc-summary"
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="arc-takeaways">Key Takeaways (one per line)</label>
            <textarea
              id="arc-takeaways"
              placeholder="Enter each takeaway on a new line..."
              value={takeawaysRaw}
              onChange={(e) => setTakeawaysRaw(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAddOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              Publish to Private Archive
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}

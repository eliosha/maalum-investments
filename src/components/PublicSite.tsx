import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  FileCheck2,
  HeartHandshake,
  Lock,
  ShieldCheck,
  Type,
  Users,
} from 'lucide-react';
import type { ClubEvent, InquiryApplication } from '../types';
import { UPCOMING_EVENTS } from '../data/seedData';
import { ModalDialog } from './ModalDialog';

interface PublicSiteProps {
  largeText: boolean;
  onToggleLargeText: () => void;
  onOpenPortal: (initialTab?: string) => void;
  onSubmitInquiry: (
    payload: Omit<InquiryApplication, 'id' | 'submittedAt' | 'status'>
  ) => InquiryApplication;
}

export function PublicSite({
  largeText,
  onToggleLargeText,
  onOpenPortal,
  onSubmitInquiry,
}: PublicSiteProps) {
  const [applicantName, setApplicantName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [type, setType] = useState<InquiryApplication['type']>('Member Loan Request');
  const [requestedAmount, setRequestedAmount] = useState('');
  const [purpose, setPurpose] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<InquiryApplication | null>(null);
  const [formError, setFormError] = useState('');

  const [rsvpEvent, setRsvpEvent] = useState<ClubEvent | null>(null);
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpGroup, setRsvpGroup] = useState<'Senior Member' | 'Youth / Family Guest'>('Senior Member');
  const [rsvpDone, setRsvpDone] = useState(false);

  const handleInquirySubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError('');

    const cleanName = applicantName.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    const cleanPurpose = purpose.trim();

    if (!cleanName || !cleanEmail || !cleanPhone || !cleanPurpose) {
      setFormError('Please fill in all required fields before submitting.');
      return;
    }

    const numericAmount =
      type === 'Member Loan Request'
        ? Number(requestedAmount.replace(/[^0-9]/g, ''))
        : undefined;

    if (type === 'Member Loan Request' && (!numericAmount || numericAmount < 100_000)) {
      setFormError('Please enter a valid requested loan amount (minimum UGX 100,000).');
      return;
    }

    const created = onSubmitInquiry({
      applicantName: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      type,
      requestedAmount: numericAmount,
      purpose: cleanPurpose,
    });

    setSubmittedRecord(created);
    setApplicantName('');
    setEmail('');
    setPhone('');
    setRequestedAmount('');
    setPurpose('');
  };

  const handleRsvpSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!rsvpName.trim()) return;
    setRsvpDone(true);
  };

  return (
    <div>
      <header className="site-header">
        <div className="container site-header-inner">
          <a href="#top" className="brand-mark">
            <span className="brand-crest" aria-hidden="true">
              M
            </span>
            <span>
              <span className="brand-text-title">Maalum Investments</span>
              <span className="brand-text-sub">Club Maalum · Members &amp; Youth</span>
            </span>
          </a>

          <nav className="site-nav" aria-label="Primary navigation">
            <a href="#philosophy">Philosophy</a>
            <a href="#governance">Governance</a>
            <a href="#events">Gatherings</a>
            <a href="#inquire">Apply / Inquire</a>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="text-scale-btn"
              aria-pressed={largeText}
              onClick={onToggleLargeText}
              title="Increase text size for easier reading"
            >
              <Type size={16} aria-hidden="true" />
              {largeText ? 'Large Text: On' : 'Large Text'}
            </button>

            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onOpenPortal('overview')}
            >
              <Lock size={15} aria-hidden="true" />
              Executive Portal
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="hero">
          <div className="container hero-grid">
            <div>
              <span className="hero-eyebrow">
                <ShieldCheck size={15} aria-hidden="true" />
                Kampala, Uganda · Generational Investment Club
              </span>
              <h1>Building Wealth. Protecting Legacy. Moving Together.</h1>
              <p>
                Maalum Investments brings together experienced members and the next generation
                under <strong>Club Maalum — Members &amp; Youth</strong>. We invest with discipline,
                safeguard long-term assets, and uphold transparent digital stewardship for every
                member.
              </p>
              <div className="hero-actions">
                <a href="#inquire" className="btn btn-gold">
                  Submit Loan or Membership Inquiry
                  <ArrowRight size={17} aria-hidden="true" />
                </a>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => onOpenPortal('overview')}
                >
                  Preview Executive Portal Demo
                </button>
              </div>
            </div>

            <aside className="hero-panel" aria-label="Our Stewardship Commitments">
              <h2>How We Steward Member Trust</h2>
              <ul className="hero-checklist">
                <li>
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>
                    <strong>Conservative, Simple Investments:</strong> Prioritizing proven,
                    steady returns and diversified holdings over speculation.
                  </span>
                </li>
                <li>
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>
                    <strong>Monthly Written Transparency:</strong> Every member receives a clear
                    monthly statement showing standing, yields, and loan status.
                  </span>
                </li>
                <li>
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>
                    <strong>Next-Generation Continuity:</strong> Intentionally inviting youth
                    into Club Maalum discussions, governance, and mentorship.
                  </span>
                </li>
              </ul>
            </aside>
          </div>
        </section>

        {/* Philosophy & Club Maalum Pillars */}
        <section id="philosophy" className="section">
          <div className="container">
            <div className="section-header">
              <span className="section-kicker">Our Core Pillars</span>
              <h2>Rooted in Social Capital, Wisdom, and Continuity</h2>
              <p>
                True wealth is not only what sits in an account—it is the strength of the people
                beside you and the clarity of the structures you leave behind.
              </p>
            </div>

            <div className="card-grid-3">
              <article className="card">
                <div className="card-icon" aria-hidden="true">
                  <HeartHandshake size={22} />
                </div>
                <h3>Social Capital &amp; Togetherness</h3>
                <p>
                  No one builds lasting wealth alone. Club Maalum strengthens intentional networks
                  where members show up for one another, share hard-earned lessons, and lower risk
                  by moving together.
                </p>
              </article>

              <article className="card">
                <div className="card-icon" aria-hidden="true">
                  <ShieldCheck size={22} />
                </div>
                <h3>Disciplined Stewardship at 60+</h3>
                <p>
                  We regularly take stock of assets, favor simple and dependable returns, avoid
                  reckless borrowing, and diversify carefully—treating capital as a vehicle for
                  peace of mind and wellbeing.
                </p>
              </article>

              <article className="card">
                <div className="card-icon" aria-hidden="true">
                  <Users size={22} />
                </div>
                <h3>Club Maalum — Members &amp; Youth</h3>
                <p>
                  We bring children and youth to the table early—discovering genuine interest,
                  teaching financial discipline at board level, and building transparent structures
                  that outlive founders.
                </p>
              </article>
            </div>

            <div className="legacy-quote">
              <blockquote>
                &ldquo;Legacy is not only what we leave for the next generation—it is the
                discipline, clarity, and wisdom we leave in them.&rdquo;
              </blockquote>
              <p>Club Maalum — Members &amp; Youth Charter Principle</p>
            </div>
          </div>
        </section>

        {/* Governance & Professionalization */}
        <section id="governance" className="section section-alt">
          <div className="container">
            <div className="section-header">
              <span className="section-kicker">Professional Governance</span>
              <h2>Built on Clear Accounts, Clear Roles, and Accountability</h2>
              <p>
                All member financial figures and private records are kept strictly confidential
                inside our protected executive system—never published openly on the web.
              </p>
            </div>

            <div className="gov-grid">
              <div className="gov-item">
                <h3>Appointed Leadership Roles</h3>
                <p>
                  The Executive Committee assigns clear operational responsibilities across
                  Administration, Treasury, Audit Review, and Youth Coordination.
                </p>
              </div>
              <div className="gov-item">
                <h3>Annual Audits &amp; AGM Reporting</h3>
                <p>
                  Every financial year concludes with an audited Annual General Meeting review of
                  pooled contributions, yields, and active member facilities.
                </p>
              </div>
              <div className="gov-item">
                <h3>Cautious Member Credit Policy</h3>
                <p>
                  Member loans follow written eligibility limits, clear interest terms, and
                  leadership approval to protect both the borrower and club capital.
                </p>
              </div>
              <div className="gov-item">
                <h3>Automated Monthly Statements</h3>
                <p>
                  Members stay effortlessly informed through plain-language monthly email summaries
                  and printable statements—no complex logins required.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Upcoming Events & Forums */}
        <section id="events" className="section">
          <div className="container">
            <div className="section-header">
              <span className="section-kicker">Club Calendar</span>
              <h2>Upcoming Gatherings &amp; Youth Forums</h2>
              <p>
                Staying connected happens in the room. Reserve your seat for upcoming Club Maalum
                forums, financial reviews, and annual meetings.
              </p>
            </div>

            <div className="card-grid-3">
              {UPCOMING_EVENTS.map((evt) => (
                <article key={evt.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <div>
                    <span className="badge badge-gold">{evt.audience}</span>
                  </div>
                  <h3>{evt.title}</h3>
                  <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--navy-900)' }}>
                    <Calendar
                      size={15}
                      aria-hidden="true"
                      style={{ verticalAlign: '-2px', marginInlineEnd: '0.35rem' }}
                    />
                    {evt.dateLabel}
                  </p>
                  <p style={{ fontSize: '0.88rem' }}>
                    <Building2
                      size={15}
                      aria-hidden="true"
                      style={{ verticalAlign: '-2px', marginInlineEnd: '0.35rem' }}
                    />
                    {evt.location}
                  </p>
                  <p style={{ fontSize: '0.92rem', flexGrow: 1 }}>{evt.description}</p>
                  <div style={{ marginBlockStart: '0.4rem' }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setRsvpEvent(evt);
                        setRsvpName('');
                        setRsvpDone(false);
                      }}
                    >
                      Register Attendance
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Online Inquiry / Loan Application Form */}
        <section id="inquire" className="section section-alt">
          <div className="container">
            <div className="card-grid-2" style={{ alignItems: 'start' }}>
              <div>
                <span className="section-kicker">Online Requests</span>
                <h2>Loan Application &amp; Membership Inquiry</h2>
                <p className="prose" style={{ color: 'var(--muted)' }}>
                  Existing members can submit a loan request online, and prospective members or
                  youth family participants can register their interest here. Every submission goes
                  straight into the private Executive Portal for committee review.
                </p>

                <div className="card card-warm" style={{ marginBlockStart: '1.25rem' }}>
                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <FileCheck2 size={19} aria-hidden="true" />
                    Live Demo Connection
                  </h3>
                  <p style={{ fontSize: '0.93rem', color: 'var(--ink)' }}>
                    Try submitting this form right now—your request will immediately appear inside
                    the <strong>Executive Portal &rarr; Loans &amp; Applications</strong> queue and
                    be recorded in the Audit Trail.
                  </p>
                </div>
              </div>

              <div className="card">
                <form
                  className="form-stack"
                  onSubmit={handleInquirySubmit}
                  aria-labelledby="inquiry-form-heading"
                  noValidate
                >
                  <h3 id="inquiry-form-heading" style={{ marginBlockEnd: '0.2rem' }}>
                    Submit Request to Maalum Investments
                  </h3>

                  {submittedRecord ? (
                    <div className="status-banner success" role="status" aria-live="polite">
                      <div>
                        <strong>Request Received ({submittedRecord.id})</strong>
                        <div style={{ fontSize: '0.9rem' }}>
                          Thank you, {submittedRecord.applicantName}. Your{' '}
                          {submittedRecord.type.toLowerCase()} is now queued for leadership review.
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => onOpenPortal('loans')}
                      >
                        View in Executive Portal
                      </button>
                    </div>
                  ) : null}

                  {formError ? (
                    <div className="status-banner warn" role="alert">
                      <strong>{formError}</strong>
                    </div>
                  ) : null}

                  <fieldset className="choice-group">
                    <legend>What are you submitting?</legend>
                    <div className="radio-row">
                      {(
                        [
                          'Member Loan Request',
                          'Membership Inquiry',
                          'Youth Forum Registration',
                        ] as const
                      ).map((opt) => (
                        <label key={opt} className="radio-option">
                          <input
                            type="radio"
                            name="inquiryType"
                            value={opt}
                            checked={type === opt}
                            onChange={() => setType(opt)}
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <div className="field">
                    <label htmlFor="inq-name">
                      Full Name <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="inq-name"
                      name="applicantName"
                      type="text"
                      required
                      autoComplete="name"
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                    />
                  </div>

                  <div className="form-row-2">
                    <div className="field">
                      <label htmlFor="inq-email">
                        Email Address <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="inq-email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="inq-phone">
                        Phone Number <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="inq-phone"
                        name="phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        inputMode="tel"
                        placeholder="+256 7XX XXX XXX"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                  </div>

                  {type === 'Member Loan Request' ? (
                    <div className="field">
                      <label htmlFor="inq-amount">
                        Requested Amount (UGX) <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="inq-amount"
                        name="requestedAmount"
                        type="text"
                        inputMode="numeric"
                        aria-describedby="amount-hint"
                        placeholder="e.g. 5000000"
                        value={requestedAmount}
                        onChange={(e) => setRequestedAmount(e.target.value)}
                      />
                      <span id="amount-hint" className="hint">
                        Enter amount in Ugandan Shillings (subject to club lending limits and
                        leadership approval).
                      </span>
                    </div>
                  ) : null}

                  <div className="field">
                    <label htmlFor="inq-purpose">
                      Purpose / Brief Details <span aria-hidden="true">*</span>
                    </label>
                    <textarea
                      id="inq-purpose"
                      name="purpose"
                      required
                      placeholder="Briefly describe your loan purpose, repayment plan, or inquiry..."
                      value={purpose}
                      onChange={(e) => setPurpose(e.target.value)}
                    />
                  </div>

                  <div>
                    <button type="submit" className="btn btn-primary">
                      Submit to Executive Committee
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem' }}>
              Maalum Investments
            </strong>
            <div style={{ fontSize: '0.86rem', color: '#b7c7de', marginBlockStart: '0.2rem' }}>
              Club Maalum — Members &amp; Youth · Kampala, Uganda · Private financial records are
              restricted to authorized leadership.
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-gold btn-sm"
              onClick={() => onOpenPortal('overview')}
            >
              Open Executive Portal
            </button>
          </div>
        </div>
      </footer>

      {/* Event RSVP Modal */}
      <ModalDialog
        open={Boolean(rsvpEvent)}
        title={rsvpEvent ? `RSVP: ${rsvpEvent.title}` : 'Event RSVP'}
        onClose={() => setRsvpEvent(null)}
      >
        {rsvpEvent ? (
          rsvpDone ? (
            <div className="status-banner success" role="status">
              <div>
                <strong>Attendance Confirmed</strong>
                <div style={{ fontSize: '0.92rem' }}>
                  We have reserved a place for <strong>{rsvpName}</strong> ({rsvpGroup}) at{' '}
                  {rsvpEvent.title}.
                </div>
              </div>
            </div>
          ) : (
            <form className="form-stack" onSubmit={handleRsvpSubmit}>
              <p style={{ marginBlockEnd: '0.25rem', color: 'var(--muted)' }}>
                {rsvpEvent.dateLabel} · {rsvpEvent.location}
              </p>
              <div className="field">
                <label htmlFor="rsvp-name">Full Name</label>
                <input
                  id="rsvp-name"
                  type="text"
                  required
                  autoFocus
                  value={rsvpName}
                  onChange={(e) => setRsvpName(e.target.value)}
                />
              </div>
              <fieldset className="choice-group">
                <legend>Attending As</legend>
                <div className="radio-row">
                  {(['Senior Member', 'Youth / Family Guest'] as const).map((grp) => (
                    <label key={grp} className="radio-option">
                      <input
                        type="radio"
                        name="rsvpGroup"
                        checked={rsvpGroup === grp}
                        onChange={() => setRsvpGroup(grp)}
                      />
                      <span>{grp}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setRsvpEvent(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Confirm Attendance
                </button>
              </div>
            </form>
          )
        ) : null}
      </ModalDialog>
    </div>
  );
}

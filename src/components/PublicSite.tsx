import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Compass,
  FileCheck2,
  HeartHandshake,
  Landmark,
  Lock,
  Mail,
  ShieldCheck,
  Type,
  Users,
} from 'lucide-react';
import type { ClubEvent, InquiryApplication } from '../types';
import { UPCOMING_EVENTS } from '../data/seedData';
import { ModalDialog } from './ModalDialog';
import kampalaHeroImg from '../assets/kampala-hero.webp';
import ugxParallaxImg from '../assets/ugx-parallax.webp';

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
  const [type, setType] = useState<'Membership Inquiry' | 'Youth Forum Registration'>(
    'Membership Inquiry'
  );
  const [purpose, setPurpose] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<InquiryApplication | null>(null);
  const [formError, setFormError] = useState('');

  const [rsvpEvent, setRsvpEvent] = useState<ClubEvent | null>(null);
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpGroup, setRsvpGroup] = useState<'Senior Member' | 'Youth / Family Guest'>(
    'Senior Member'
  );
  const [rsvpDone, setRsvpDone] = useState(false);

  const parallaxWrapperRef = useRef<HTMLElement>(null);
  const parallaxImgRef = useRef<HTMLImageElement>(null);

  // Fallback for browsers without native CSS scroll-driven view-timeline (respects reduced motion)
  useEffect(() => {
    const wrapper = parallaxWrapperRef.current;
    const layer = parallaxImgRef.current;
    if (!wrapper || !layer) return;

    const nativeSupported =
      typeof CSS !== 'undefined' &&
      CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (nativeSupported || prefersReduced) return;

    const onScroll = () => {
      const rect = wrapper.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = rect.height + vh;
      const progress = Math.min(1, Math.max(0, (vh - rect.top) / total));
      const shiftPct = (progress - 0.5) * 18;
      layer.style.transform = `translate3d(0, ${shiftPct.toFixed(2)}%, 0) scale(1.04)`;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            window.addEventListener('scroll', onScroll, { passive: true });
            onScroll();
          } else {
            window.removeEventListener('scroll', onScroll);
          }
        });
      },
      { threshold: 0 }
    );

    observer.observe(wrapper);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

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

    const created = onSubmitInquiry({
      applicantName: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      type,
      purpose: cleanPurpose,
    });

    setSubmittedRecord(created);
    setApplicantName('');
    setEmail('');
    setPhone('');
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
            <a href="#charter">Wealth &amp; Legacy</a>
            <a href="#governance">Governance</a>
            <a href="#events">Gatherings</a>
            <a href="#inquire">Membership Inquiry</a>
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
        {/* ================= FULL-BLEED KAMPALA SUNSET HERO ================= */}
        <section className="hero">
          <img
            src={kampalaHeroImg}
            alt="Golden hour skyline of Kampala, Uganda"
            className="hero-bg-media"
            fetchPriority="high"
            decoding="async"
          />
          <div className="hero-scrim" aria-hidden="true" />

          <div className="container hero-content">
            <div className="hero-grid">
              <div>
                <span className="hero-eyebrow">
                  <ShieldCheck size={15} aria-hidden="true" />
                  Kampala, Uganda · Generational Investment Club
                </span>
                <h1>Building Wealth. Protecting Legacy. Moving Together.</h1>
                <p>
                  Maalum Investments unites seasoned members and the next generation under{' '}
                  <strong>Club Maalum — Members &amp; Youth</strong>. We steward capital with
                  discipline, protect long-term assets, and prepare families for lasting continuity.
                </p>
                <div className="hero-actions">
                  <a href="#inquire" className="btn btn-gold">
                    Membership &amp; Youth Inquiry
                    <ArrowRight size={17} aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => onOpenPortal('overview')}
                  >
                    Preview Executive Portal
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
                      dependable holdings and asset rationalization over speculation.
                    </span>
                  </li>
                  <li>
                    <CheckCircle2 size={18} aria-hidden="true" />
                    <span>
                      <strong>Monthly Written Transparency:</strong> Every member receives a clear
                      monthly statement showing standing and annual yield progress.
                    </span>
                  </li>
                  <li>
                    <CheckCircle2 size={18} aria-hidden="true" />
                    <span>
                      <strong>Next-Generation Continuity:</strong> Intentionally inviting children
                      and youth into Club Maalum forums, mentorship, and governance.
                    </span>
                  </li>
                </ul>
              </aside>
            </div>

            <div className="hero-strip" aria-label="Key club highlights">
              <div className="hero-strip-card">
                <span className="hero-strip-icon" aria-hidden="true">
                  <Landmark size={18} />
                </span>
                <span>
                  <span className="hero-strip-title">Asset-Backed Stewardship</span>
                  <span className="hero-strip-sub">Diversified, conservative holdings</span>
                </span>
              </div>
              <div className="hero-strip-card">
                <span className="hero-strip-icon" aria-hidden="true">
                  <Mail size={18} />
                </span>
                <span>
                  <span className="hero-strip-title">Automated Monthly Statements</span>
                  <span className="hero-strip-sub">Clear PDF summaries delivered by email</span>
                </span>
              </div>
              <div className="hero-strip-card">
                <span className="hero-strip-icon" aria-hidden="true">
                  <Compass size={18} />
                </span>
                <span>
                  <span className="hero-strip-title">Club Maalum — Members &amp; Youth</span>
                  <span className="hero-strip-sub">Bridging founders and the next generation</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ================= PHILOSOPHY & CORE PILLARS ================= */}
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
              <article className="pillar-card">
                <div className="pillar-top">
                  <div className="card-icon" style={{ marginBlockEnd: 0 }} aria-hidden="true">
                    <HeartHandshake size={22} />
                  </div>
                  <span className="pillar-num" aria-hidden="true">
                    01
                  </span>
                </div>
                <h3>Social Capital &amp; Togetherness</h3>
                <p style={{ color: 'var(--muted)', marginBlockEnd: 0 }}>
                  No one builds lasting wealth alone. Club Maalum strengthens intentional networks
                  where members show up for one another, share hard-earned wisdom, and lower risk
                  by moving together.
                </p>
              </article>

              <article className="pillar-card">
                <div className="pillar-top">
                  <div className="card-icon" style={{ marginBlockEnd: 0 }} aria-hidden="true">
                    <ShieldCheck size={22} />
                  </div>
                  <span className="pillar-num" aria-hidden="true">
                    02
                  </span>
                </div>
                <h3>Disciplined Stewardship at 60+</h3>
                <p style={{ color: 'var(--muted)', marginBlockEnd: 0 }}>
                  We regularly take inventory of assets, favor simple and dependable returns, spend
                  with intention, and diversify carefully—treating capital as a vehicle for peace
                  of mind and wellbeing.
                </p>
              </article>

              <article className="pillar-card">
                <div className="pillar-top">
                  <div className="card-icon" style={{ marginBlockEnd: 0 }} aria-hidden="true">
                    <Users size={22} />
                  </div>
                  <span className="pillar-num" aria-hidden="true">
                    03
                  </span>
                </div>
                <h3>Club Maalum — Members &amp; Youth</h3>
                <p style={{ color: 'var(--muted)', marginBlockEnd: 0 }}>
                  We bring children and youth to the table early—discovering genuine interest,
                  teaching financial discipline at board level, and building professional
                  structures that outlive founders.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* ================= UGANDAN SHILLING PARALLAX SHOWCASE BAND ================= */}
        <section
          id="charter"
          ref={parallaxWrapperRef}
          className="parallax-band"
          aria-labelledby="charter-quote-heading"
        >
          <img
            ref={parallaxImgRef}
            src={ugxParallaxImg}
            alt=""
            aria-hidden="true"
            className="parallax-bg-layer"
            loading="lazy"
            decoding="async"
          />
          <div className="parallax-scrim" aria-hidden="true" />

          <div className="container parallax-inner">
            <div className="parallax-quote-wrap">
              <span className="parallax-kicker">Club Maalum · Wealth &amp; Legacy Charter</span>
              <blockquote id="charter-quote-heading" className="parallax-quote">
                &ldquo;Legacy is not only what we leave for the next generation—it is the
                discipline, clarity, and wisdom we leave in them.&rdquo;
              </blockquote>
              <p className="parallax-caption">
                Guiding Principle · Maalum Investments Members &amp; Youth Forum
              </p>
            </div>

            <div className="parallax-glass-grid">
              <div className="parallax-glass-card">
                <h3>Protect &amp; Rationalize Assets</h3>
                <p>
                  Review holdings regularly so every shilling works reliably—balancing capital
                  safety with steady long-term yields.
                </p>
              </div>
              <div className="parallax-glass-card">
                <h3>Professionalize Governance</h3>
                <p>
                  Clear accounts, clear leadership roles, and written rules ensure organizations
                  and family estates endure cleanly.
                </p>
              </div>
              <div className="parallax-glass-card">
                <h3>Prepare the Next Generation</h3>
                <p>
                  Invite youth into real meetings early—showing the effort, discipline, and
                  values behind every asset built.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ================= GOVERNANCE & PROFESSIONALIZATION ================= */}
        <section id="governance" className="section section-alt">
          <div className="container">
            <div className="section-header">
              <span className="section-kicker">Professional Governance</span>
              <h2>Built on Clear Accounts, Clear Roles, and Confidentiality</h2>
              <p>
                All member financial figures, private records, and internal operations remain
                strictly confidential inside our protected Executive Portal—never exposed on the
                public web.
              </p>
            </div>

            <div className="gov-grid">
              <div className="gov-item">
                <h3>Appointed Leadership Roles</h3>
                <p>
                  Administrators assign clear responsibilities across Treasury, Audit Review,
                  Executive Oversight, and Youth Coordination.
                </p>
              </div>
              <div className="gov-item">
                <h3>Annual Audits &amp; AGM Reporting</h3>
                <p>
                  Every financial year concludes with an audited Annual General Meeting review of
                  pooled contributions, yields, and asset holdings.
                </p>
              </div>
              <div className="gov-item">
                <h3>Written Club Constitution &amp; Rules</h3>
                <p>
                  Decisions follow documented stewardship standards and transparent accountability
                  logs rather than informal guesswork.
                </p>
              </div>
              <div className="gov-item">
                <h3>Automated Monthly Statements</h3>
                <p>
                  Members stay effortlessly informed through plain-language monthly email summaries
                  and printable statements—no passwords required.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ================= UPCOMING GATHERINGS & FORUMS ================= */}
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
                <article
                  key={evt.id}
                  className="pillar-card"
                  style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}
                >
                  <div>
                    <span className="badge badge-gold">{evt.audience}</span>
                  </div>
                  <h3>{evt.title}</h3>
                  <p
                    style={{
                      fontSize: '0.9rem',
                      fontWeight: 600,
                      color: 'var(--navy-900)',
                      marginBlockEnd: 0,
                    }}
                  >
                    <Calendar
                      size={15}
                      aria-hidden="true"
                      style={{ verticalAlign: '-2px', marginInlineEnd: '0.35rem' }}
                    />
                    {evt.dateLabel}
                  </p>
                  <p style={{ fontSize: '0.88rem', color: 'var(--muted)', marginBlockEnd: 0 }}>
                    <Building2
                      size={15}
                      aria-hidden="true"
                      style={{ verticalAlign: '-2px', marginInlineEnd: '0.35rem' }}
                    />
                    {evt.location}
                  </p>
                  <p style={{ fontSize: '0.92rem', color: 'var(--muted)', flexGrow: 1, marginBlockEnd: 0 }}>
                    {evt.description}
                  </p>
                  <div style={{ marginBlockStart: '0.45rem' }}>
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

        {/* ================= DISCREET MEMBERSHIP & YOUTH INQUIRY FORM ================= */}
        <section id="inquire" className="section section-alt">
          <div className="container">
            <div className="card-grid-2" style={{ alignItems: 'start' }}>
              <div>
                <span className="section-kicker">Connect With Us</span>
                <h2>Membership &amp; Youth Forum Inquiry</h2>
                <p className="prose" style={{ color: 'var(--muted)' }}>
                  Interested in learning more about Maalum Investments or registering a next-generation
                  family member for an upcoming Club Maalum Youth Forum? Send a brief note below
                  and our committee will follow up discreetly.
                </p>

                <div className="card card-warm" style={{ marginBlockStart: '1.25rem' }}>
                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <FileCheck2 size={19} aria-hidden="true" />
                    Member Privacy First
                  </h3>
                  <p style={{ fontSize: '0.93rem', color: 'var(--ink)' }}>
                    All private financial requests, member records, and internal facilities are
                    handled strictly inside the password-protected Executive Portal—never exposed
                    publicly. Submissions here route straight to leadership for review.
                  </p>
                </div>
              </div>

              <div className="card" style={{ borderRadius: '16px' }}>
                <form
                  className="form-stack"
                  onSubmit={handleInquirySubmit}
                  aria-labelledby="inquiry-form-heading"
                  noValidate
                >
                  <h3 id="inquiry-form-heading" style={{ marginBlockEnd: '0.2rem' }}>
                    Send an Inquiry to Maalum Investments
                  </h3>

                  {submittedRecord ? (
                    <div className="status-banner success" role="status" aria-live="polite">
                      <div>
                        <strong>Inquiry Received ({submittedRecord.id})</strong>
                        <div style={{ fontSize: '0.9rem' }}>
                          Thank you, {submittedRecord.applicantName}. Your{' '}
                          {submittedRecord.type.toLowerCase()} has been routed to the committee.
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
                    <legend>How can we assist you?</legend>
                    <div className="radio-row">
                      {(['Membership Inquiry', 'Youth Forum Registration'] as const).map((opt) => (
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

                  <div className="field">
                    <label htmlFor="inq-purpose">
                      Brief Message <span aria-hidden="true">*</span>
                    </label>
                    <textarea
                      id="inq-purpose"
                      name="purpose"
                      required
                      placeholder="Share your interest in Maalum Investments or the Club Maalum Youth Forum..."
                      value={purpose}
                      onChange={(e) => setPurpose(e.target.value)}
                    />
                  </div>

                  <div>
                    <button type="submit" className="btn btn-primary">
                      Submit Inquiry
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

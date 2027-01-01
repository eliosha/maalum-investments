import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Crown,
  Download,
  FileText,
  Flame,
  Menu,
  Printer,
  Search,
  Settings,
  ShieldCheck,
  Type,
  Users,
} from 'lucide-react';
import type {
  AuditLogEntry,
  InquiryApplication,
  LoanRecord,
  Member,
  PortfolioAsset,
} from '../../types';
import { FINANCIAL_HISTORY_BY_YEAR } from '../../data/seedData';
import {
  calculateLoanTotals,
  formatLongDisplayDate,
  formatShortDate,
  formatUGX,
  formatUGXCompact,
  getInitials,
  getTimeGreeting,
} from '../../utils/format';
import { ModalDialog } from '../ModalDialog';

interface OverviewTabProps {
  activeOfficer: Member;
  members: Member[];
  loans: LoanRecord[];
  applications: InquiryApplication[];
  assets: PortfolioAsset[];
  auditLogs: AuditLogEntry[];
  largeText: boolean;
  onToggleLargeText: () => void;
  onChangeOfficer: (memberId: string) => void;
  onOpenMobileNav: () => void;
  onLogAction: (action: string, detail: string) => void;
  onNavigateTab: (tab: string) => void;
}

const DONUT_COLORS = ['#1B365D', '#B08D57', '#3567A6', '#7F9BBF'];

export function OverviewTab({
  activeOfficer,
  members,
  loans,
  applications,
  assets,
  auditLogs,
  largeText,
  onToggleLargeText,
  onChangeOfficer,
  onOpenMobileNav,
  onLogAction,
  onNavigateTab,
}: OverviewTabProps) {
  const [now, setNow] = useState(() => new Date());
  const [agmOpen, setAgmOpen] = useState(false);
  const [subView, setSubView] = useState<'all' | 'portfolio' | 'activity'>('all');
  const [fiscalYear, setFiscalYear] = useState<'2026' | '2025'>('2026');
  const [riskFilter, setRiskFilter] = useState<'All' | PortfolioAsset['riskLevel']>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [tableMode, setTableMode] = useState<'loans' | 'audit'>('loans');

  // Interactive chart hover/focus indices
  const [activeLineIdx, setActiveLineIdx] = useState(10); // Nov peak default
  const [activeBarIdx, setActiveBarIdx] = useState(10);
  const [activeSliceIdx, setActiveSliceIdx] = useState(0);

  // Keep greeting & date live automatically if the portal stays open across Morning/Afternoon/Evening
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const greeting = getTimeGreeting(now);
  const displayDate = formatLongDisplayDate(now);

  const history = FINANCIAL_HISTORY_BY_YEAR[fiscalYear];
  const series = history.series;

  const liveContributions = members.reduce((sum, m) => sum + m.totalContribution, 0);
  const totalContributions =
    fiscalYear === '2026' ? liveContributions : Math.round(liveContributions * 0.87);
  const monthlyInflow = members.reduce((sum, m) => sum + m.monthlyContribution, 0);
  const totalEstimatedYield =
    fiscalYear === '2026'
      ? members.reduce((sum, m) => sum + m.estimatedAnnualYield, 0)
      : Math.round(members.reduce((sum, m) => sum + m.estimatedAnnualYield, 0) * 0.84);

  const totalAssetValue = assets.reduce((sum, a) => sum + a.allocationUgx, 0);
  const filteredAssets = assets.filter((a) => riskFilter === 'All' || a.riskLevel === riskFilter);
  const cashReserveAsset = assets.find((a) => a.riskLevel === 'Liquid Reserve');
  const cashReservePct = cashReserveAsset
    ? ((cashReserveAsset.allocationUgx / totalAssetValue) * 100).toFixed(1)
    : '8.0';

  const activeLoans = loans.filter((l) => l.status !== 'Cleared');
  const totalLoanRepayable = loans.reduce(
    (sum, l) => sum + calculateLoanTotals(l.principal, l.interestRatePercent).totalRepayable,
    0
  );
  const totalLoanCollected = loans.reduce((sum, l) => sum + l.amountRepaid, 0);
  const outstandingLoans = activeLoans.reduce((sum, l) => {
    const { totalRepayable } = calculateLoanTotals(l.principal, l.interestRatePercent);
    return sum + Math.max(0, totalRepayable - l.amountRepaid);
  }, 0);
  const repaymentRatePct =
    totalLoanRepayable > 0 ? Math.round((totalLoanCollected / totalLoanRepayable) * 100) : 100;
  const overdueCount = loans.filter((l) => l.status === 'Overdue').length;
  const pendingApps = applications.filter((a) => a.status === 'Pending Review').length;
  const youthCount = members.filter((m) => m.youthEngaged).length;

  const targetProgressPct = Math.min(
    100,
    Math.round((totalContributions / history.targetCapitalUgx) * 100)
  );
  const calloutLeftPct = Math.min(84, Math.max(20, targetProgressPct));

  const canExportAgm = activeOfficer.permissions.exportAgmPack;

  const handleOpenAgm = () => {
    onLogAction(
      'Previewed AGM & Audit Pack',
      `Prepared printable AGM summary for ${members.length} members and ${activeLoans.length} active loans.`
    );
    setAgmOpen(true);
  };

  // --- SVG Line Chart Geometry (Card 2) ---
  const chartW = 290;
  const chartH = 104;
  const padX = 10;
  const padTop = 14;
  const padBot = 14;
  const yields = series.map((s) => s.yieldM);
  const minY = Math.min(...yields) * 0.85;
  const maxY = Math.max(...yields) * 1.12;

  const points = series.map((pt, i) => {
    const x = padX + (i / (series.length - 1)) * (chartW - padX * 2);
    const y =
      padTop + ((maxY - pt.yieldM) / Math.max(0.1, maxY - minY)) * (chartH - padTop - padBot);
    const ySecondary =
      padTop +
      ((maxY - pt.repaymentsM * 0.88) / Math.max(0.1, maxY - minY)) *
        (chartH - padTop - padBot);
    return { ...pt, x, y, ySecondary };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${chartH - padBot} L ${points[0].x.toFixed(1)} ${chartH - padBot} Z`;
  const secondaryPath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.ySecondary.toFixed(1)}`)
    .join(' ');

  const hoveredPoint = points[activeLineIdx] ?? points[points.length - 1];
  const hoveredBar = series[activeBarIdx] ?? series[series.length - 1];

  // --- SVG Donut Chart Geometry ---
  const radius = 78;
  const circumference = 2 * Math.PI * radius;
  let runningOffset = 0;
  const donutSlices = assets.map((asset, idx) => {
    const pct = asset.allocationUgx / totalAssetValue;
    const dashLen = pct * circumference;
    const slice = {
      asset,
      pct: Math.round(pct * 100),
      dashArray: `${dashLen} ${circumference - dashLen}`,
      dashOffset: -runningOffset,
      color: DONUT_COLORS[idx % DONUT_COLORS.length],
    };
    runningOffset += dashLen;
    return slice;
  });
  const focusedSlice = donutSlices[activeSliceIdx] ?? donutSlices[0];

  // Filtered lower table records
  const q = searchQuery.trim().toLowerCase();
  const visibleLoans = loans.filter(
    (l) =>
      !q ||
      l.memberName.toLowerCase().includes(q) ||
      l.purpose.toLowerCase().includes(q) ||
      l.status.toLowerCase().includes(q) ||
      l.id.toLowerCase().includes(q)
  );
  const visibleLogs = auditLogs.filter(
    (log) =>
      !q ||
      log.action.toLowerCase().includes(q) ||
      log.detail.toLowerCase().includes(q) ||
      log.actor.toLowerCase().includes(q)
  );

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      {/* ================= ATMOSPHERIC FLUTED-GLASS GREETING BANNER ================= */}
      <section className="greeting-banner" aria-label="Executive greeting and overview controls">
        <div className="greeting-banner-inner">
          <div className="greeting-top-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <button
                type="button"
                className="banner-icon-btn mobile-nav-toggle"
                onClick={onOpenMobileNav}
                aria-label="Open portal navigation"
              >
                <Menu size={18} aria-hidden="true" />
              </button>
              <span className="greeting-date">{displayDate}</span>
            </div>

            <div className="greeting-utility-row">
              <button
                type="button"
                className="banner-icon-btn"
                aria-pressed={largeText}
                onClick={onToggleLargeText}
                title={largeText ? 'Large Text: On (click to reset)' : 'Turn on Large Text for easier reading'}
                aria-label="Toggle large text mode"
              >
                <Type size={17} aria-hidden="true" />
              </button>

              <button
                type="button"
                className="banner-icon-btn"
                disabled={!canExportAgm}
                onClick={handleOpenAgm}
                title="Open printable AGM & Audit Pack"
                aria-label="Open printable AGM and Audit Pack"
              >
                <FileText size={17} aria-hidden="true" />
              </button>

              <button
                type="button"
                className="banner-icon-btn"
                onClick={() => onNavigateTab('roles')}
                title="Manage Appointed Roles & Access"
                aria-label="Open Roles and Access Settings"
              >
                <Settings size={17} aria-hidden="true" />
              </button>

              <div className="banner-officer-pill">
                <span className="officer-avatar" aria-hidden="true">
                  {getInitials(activeOfficer.name)}
                </span>
                <label htmlFor="banner-officer-select" className="visually-hidden">
                  Switch active officer view
                </label>
                <select
                  id="banner-officer-select"
                  value={activeOfficer.id}
                  onChange={(e) => onChangeOfficer(e.target.value)}
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.role})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="greeting-headline-block">
            <h1 className="greeting-title">
              {greeting}
              <span className="greeting-name-italic">{activeOfficer.name}</span>
            </h1>

            <div className="greeting-pills">
              <span className="glass-stat-pill">
                <span className="dot-green" aria-hidden="true" />
                Annual Yield +{history.yoyGrowthPercent}%
              </span>
              <span className="glass-stat-pill">
                <span className="dot-gold" aria-hidden="true" />
                Loan Recovery {repaymentRatePct}%
              </span>
              <span className="glass-stat-pill">
                <ShieldCheck size={14} aria-hidden="true" style={{ color: '#e6be6a' }} />
                {activeOfficer.role}
              </span>
            </div>
          </div>

          <div className="greeting-bottom-bar">
            <div className="banner-tabs" role="tablist" aria-label="Overview sections">
              {(
                [
                  { id: 'all', label: 'Overview' },
                  { id: 'portfolio', label: 'Asset Mix' },
                  { id: 'activity', label: 'Loans & Activity' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  className="banner-tab"
                  aria-selected={subView === tab.id}
                  onClick={() => setSubView(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="banner-controls">
              <label htmlFor="fy-select" className="visually-hidden">
                Financial Year
              </label>
              <select
                id="fy-select"
                className="banner-select-pill"
                value={fiscalYear}
                onChange={(e) => setFiscalYear(e.target.value as '2026' | '2025')}
              >
                <option value="2026">FY 2026</option>
                <option value="2025">FY 2025</option>
              </select>

              <label htmlFor="risk-select" className="visually-hidden">
                Filter Asset Risk Level
              </label>
              <select
                id="risk-select"
                className="banner-select-pill"
                value={riskFilter}
                onChange={(e) =>
                  setRiskFilter(e.target.value as 'All' | PortfolioAsset['riskLevel'])
                }
              >
                <option value="All">All Holdings</option>
                <option value="Conservative">Conservative</option>
                <option value="Moderate">Moderate</option>
                <option value="Liquid Reserve">Liquid Reserve</option>
              </select>

              <div className="banner-search-wrap">
                <label htmlFor="overview-search" className="visually-hidden">
                  Search overview activity and loans
                </label>
                <input
                  id="overview-search"
                  type="search"
                  className="banner-search-input"
                  placeholder="Search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Search size={15} className="banner-search-icon" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 3-CARD VISUAL ANALYTICS ROW ================= */}
      {subView === 'all' || subView === 'portfolio' ? (
        <section className="viz-grid-3" aria-label="Key visual performance metrics">
          {/* Card 1: Pooled Capital & Target Progress Bar */}
          <article className="viz-card">
            <div className="viz-card-head">
              <span className="viz-card-title">
                <Flame size={15} aria-hidden="true" style={{ color: 'var(--gold-700)' }} />
                Pooled Member Capital
              </span>
              <span className="tabular">Target {formatUGXCompact(history.targetCapitalUgx)}</span>
            </div>

            <div className="viz-headline-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span className="viz-big-num">{formatUGXCompact(totalContributions)}</span>
                <span className="viz-delta-pill">+{history.yoyGrowthPercent}%</span>
              </div>
              <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true">
                <circle cx="14" cy="14" r="6" fill="none" stroke="#B08D57" strokeWidth="2" />
                {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                  <line
                    key={deg}
                    x1="14"
                    y1="2.5"
                    x2="14"
                    y2="5.5"
                    stroke="#1B365D"
                    strokeWidth="2"
                    strokeLinecap="round"
                    transform={`rotate(${deg} 14 14)`}
                  />
                ))}
              </svg>
            </div>

            <p className="viz-subline">
              Capital grew <strong>+{history.yoyGrowthPercent}%</strong> across {members.length}{' '}
              registered members.
            </p>

            {/* Horizontal Progress Bar with Hatched Remaining Target */}
            <div className="target-bar-shell">
              <div
                className="target-bar-track"
                role="progressbar"
                aria-valuenow={targetProgressPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Capital at ${targetProgressPct}% of annual target`}
              >
                <div className="target-bar-fill" style={{ width: `${targetProgressPct}%` }} />
                <div className="target-bar-hatched" />
              </div>

              <div className="target-bar-scale">
                <span>0</span>
                <span>100M</span>
                <span>200M</span>
                <span>{Math.round(history.targetCapitalUgx / 1_000_000)}M</span>
              </div>

              <div className="target-bar-callout" style={{ left: `${calloutLeftPct}%` }}>
                <span className="tabular">{formatUGXCompact(totalContributions)}</span>
                <span className="viz-delta-pill">{targetProgressPct}%</span>
              </div>
            </div>

            <div className="viz-mini-footer">
              <div>
                <div className="viz-mini-label">Monthly Inflow</div>
                <div className="viz-mini-val">{formatUGXCompact(monthlyInflow)}</div>
              </div>
              <div>
                <div className="viz-mini-label">Est. Yield</div>
                <div className="viz-mini-val">{formatUGXCompact(totalEstimatedYield)}</div>
              </div>
              <div>
                <div className="viz-mini-label">Reserve</div>
                <div className="viz-mini-val">{cashReservePct}%</div>
              </div>
            </div>
          </article>

          {/* Card 2: Interactive 12-Month Yield Trajectory Line Chart */}
          <article className="viz-card">
            <div className="viz-card-head">
              <span className="viz-card-title">
                <Crown size={15} aria-hidden="true" style={{ color: 'var(--navy-900)' }} />
                Annual Yield Growth
              </span>
              <span className="tabular">Avg 12.0% p.a.</span>
            </div>

            <div className="viz-headline-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span className="viz-big-num">{formatUGXCompact(totalEstimatedYield)}</span>
                <span className="viz-delta-pill gold">+{history.yieldDeltaPercent}%</span>
              </div>
              <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true">
                {[
                  [14, 5],
                  [21, 9],
                  [21, 19],
                  [14, 23],
                  [7, 19],
                  [7, 9],
                  [14, 14],
                ].map(([cx, cy], idx) => (
                  <circle
                    key={idx}
                    cx={cx}
                    cy={cy}
                    r={idx === 6 ? 3 : 2}
                    fill={idx === 6 ? '#B08D57' : '#1B365D'}
                  />
                ))}
              </svg>
            </div>

            <p className="viz-subline">
              Hover or tap a month: <strong>{hoveredPoint.month} {fiscalYear}</strong> yield{' '}
              <strong>UGX {hoveredPoint.yieldM.toFixed(1)}M</strong> · capital{' '}
              <strong>UGX {hoveredPoint.capitalM.toFixed(1)}M</strong>
            </p>

            <div className="svg-chart-wrap">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                role="img"
                aria-label={`Monthly yield trend for financial year ${fiscalYear}`}
              >
                <defs>
                  <linearGradient id="yieldAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1B365D" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#1B365D" stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {/* Horizontal subtle grid lines */}
                {[22, 54, 86].map((gy) => (
                  <line
                    key={gy}
                    x1={padX}
                    y1={gy}
                    x2={chartW - padX}
                    y2={gy}
                    stroke="#E5ECF5"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                ))}

                {/* Secondary Repayments Line */}
                <path
                  d={secondaryPath}
                  fill="none"
                  stroke="#C9D5E6"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />

                {/* Primary Yield Area + Line */}
                <path d={areaPath} fill="url(#yieldAreaGrad)" />
                <path
                  d={linePath}
                  fill="none"
                  stroke="#1B365D"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />

                {/* Vertical Guide Line for Active Month */}
                <line
                  x1={hoveredPoint.x}
                  y1={padTop}
                  x2={hoveredPoint.x}
                  y2={chartH - padBot}
                  stroke="#B08D57"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />

                {/* Interactive Month Hotspots */}
                {points.map((pt, idx) => {
                  const isActive = idx === activeLineIdx;
                  return (
                    <g key={pt.month}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isActive ? 5 : 3}
                        fill={isActive ? '#B08D57' : '#1B365D'}
                        stroke="#FFFFFF"
                        strokeWidth={isActive ? 2 : 1}
                        style={{ cursor: 'pointer' }}
                        onMouseEnter={() => setActiveLineIdx(idx)}
                        onClick={() => setActiveLineIdx(idx)}
                      />
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r="11"
                        fill="transparent"
                        style={{ cursor: 'pointer' }}
                        onMouseEnter={() => setActiveLineIdx(idx)}
                        onClick={() => setActiveLineIdx(idx)}
                      />
                    </g>
                  );
                })}
              </svg>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.76rem',
                  color: 'var(--muted)',
                  marginBlockStart: '0.15rem',
                }}
              >
                <span>Jan {fiscalYear}</span>
                <span className="badge badge-navy tabular" style={{ fontSize: '0.74rem' }}>
                  {hoveredPoint.month}: UGX {hoveredPoint.yieldM.toFixed(1)}M
                </span>
                <span>Dec {fiscalYear}</span>
              </div>
            </div>
          </article>

          {/* Card 3: Loan Recovery & Monthly Activity Bar Sparkline */}
          <article className="viz-card">
            <div className="viz-card-head">
              <span className="viz-card-title">
                <Users size={15} aria-hidden="true" style={{ color: 'var(--navy-900)' }} />
                Portfolio &amp; Loan Health
              </span>
              <button
                type="button"
                onClick={() => onNavigateTab('loans')}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: 'var(--navy-900)',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.2rem',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                }}
                aria-label="Go to Loans and Inquiries"
              >
                Loans <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '0.75rem' }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted)', fontWeight: 600 }}>
                  Repayment Recovery
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBlockStart: '0.15rem' }}>
                  <span className="viz-big-num">{repaymentRatePct}%</span>
                  <span
                    className={`viz-delta-pill${overdueCount > 0 ? ' gold' : ''}`}
                    style={
                      overdueCount > 0
                        ? { background: 'var(--warn-bg)', color: 'var(--warn-fg)' }
                        : undefined
                    }
                  >
                    {overdueCount === 0 ? 'All Clear' : `${overdueCount} Overdue`}
                  </span>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBlockStart: '0.2rem' }}>
                  {hoveredBar.month}: <strong>UGX {hoveredBar.repaymentsM.toFixed(1)}M</strong>{' '}
                  collected
                </div>
              </div>
            </div>

            {/* 12-Month Vertical Bar Sparkline */}
            <div className="spark-bars-row" role="list" aria-label="Monthly repayment collections">
              {series.map((pt, idx) => {
                const isPeak = idx >= 8;
                const isActive = idx === activeBarIdx;
                return (
                  <button
                    key={pt.month}
                    type="button"
                    role="listitem"
                    className={`spark-bar-col${isPeak ? ' peak' : ''}${isActive ? ' active' : ''}`}
                    onMouseEnter={() => setActiveBarIdx(idx)}
                    onClick={() => setActiveBarIdx(idx)}
                    title={`${pt.month} ${fiscalYear}: UGX ${pt.repaymentsM.toFixed(1)}M collected`}
                    aria-label={`${pt.month}: UGX ${pt.repaymentsM.toFixed(1)} million collected`}
                  >
                    <span
                      className="spark-bar-pill"
                      style={{ height: `${Math.max(22, pt.activityScore)}%` }}
                    />
                    <span className="spark-bar-month">{pt.month.slice(0, 1)}</span>
                  </button>
                );
              })}
            </div>

            <div className="viz-mini-footer soft-box">
              <div>
                <div className="viz-mini-label">Active Loans</div>
                <div className="viz-mini-val">{activeLoans.length}</div>
              </div>
              <div>
                <div className="viz-mini-label">Youth Active</div>
                <div className="viz-mini-val">
                  {youthCount}/{members.length}
                </div>
              </div>
              <div>
                <div className="viz-mini-label">Web Inquiries</div>
                <div className="viz-mini-val">{pendingApps}</div>
              </div>
            </div>
          </article>
        </section>
      ) : null}

      {/* ================= INTERACTIVE ASSET MIX DONUT + BREAKDOWN ================= */}
      {subView === 'all' || subView === 'portfolio' ? (
        <section className="overview-panel" aria-labelledby="asset-donut-heading">
          <div className="overview-panel-head">
            <div>
              <h2 id="asset-donut-heading">Asset Inventory &amp; Conservative Portfolio Mix</h2>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.88rem', color: 'var(--muted)' }}>
                Click or hover any holding to inspect allocation share, risk profile, and annual
                return.
              </p>
            </div>
            <span className="badge badge-gold tabular">
              Total Portfolio: {formatUGX(totalAssetValue)}
            </span>
          </div>

          <div className="donut-layout">
            <div className="donut-box">
              <svg
                viewBox="0 0 210 210"
                width="210"
                height="210"
                role="img"
                aria-label="Conservative asset portfolio allocation donut chart"
              >
                <circle
                  cx="105"
                  cy="105"
                  r={radius}
                  fill="none"
                  stroke="#EDF1F7"
                  strokeWidth="26"
                />
                {donutSlices.map((s, idx) => {
                  const isFocused = idx === activeSliceIdx;
                  return (
                    <circle
                      key={s.asset.id}
                      cx="105"
                      cy="105"
                      r={radius}
                      fill="none"
                      stroke={s.color}
                      strokeWidth={isFocused ? 31 : 25}
                      strokeDasharray={s.dashArray}
                      strokeDashoffset={s.dashOffset}
                      transform="rotate(-90 105 105)"
                      style={{ cursor: 'pointer', transition: 'stroke-width 0.18s ease' }}
                      onMouseEnter={() => setActiveSliceIdx(idx)}
                      onClick={() => setActiveSliceIdx(idx)}
                    />
                  );
                })}
              </svg>

              <div className="donut-center">
                <span className="donut-center-label">{focusedSlice.asset.riskLevel}</span>
                <span className="donut-center-val">
                  {formatUGXCompact(focusedSlice.asset.allocationUgx)}
                </span>
                <span className="donut-center-sub">
                  {focusedSlice.pct}% · {focusedSlice.asset.annualYieldPercent}% p.a.
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gap: '0.65rem' }}>
              {filteredAssets.map((asset) => {
                const origIdx = assets.findIndex((a) => a.id === asset.id);
                const pct = Math.round((asset.allocationUgx / totalAssetValue) * 100);
                const isActive = origIdx === activeSliceIdx;
                return (
                  <button
                    key={asset.id}
                    type="button"
                    className={`asset-legend-item${isActive ? ' active' : ''}`}
                    onMouseEnter={() => setActiveSliceIdx(origIdx)}
                    onClick={() => setActiveSliceIdx(origIdx)}
                  >
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.45rem',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', fontWeight: 700, color: 'var(--navy-950)' }}>
                        <span
                          className="asset-swatch"
                          style={{ background: DONUT_COLORS[origIdx % DONUT_COLORS.length] }}
                        />
                        {asset.category}
                      </span>
                      <span className="tabular" style={{ fontWeight: 700, color: 'var(--navy-900)' }}>
                        {formatUGX(asset.allocationUgx)} ({pct}%)
                      </span>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        gap: '0.4rem',
                        fontSize: '0.83rem',
                        color: 'var(--muted)',
                      }}
                    >
                      <span>{asset.notes}</span>
                      <strong style={{ color: 'var(--gold-700)' }}>
                        {asset.annualYieldPercent}% p.a.
                      </strong>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* ================= BOTTOM VISUAL OVERVIEW TABLE PANEL ================= */}
      {subView === 'all' || subView === 'activity' ? (
        <section className="overview-panel" aria-labelledby="bottom-overview-heading">
          <div className="overview-panel-head">
            <div>
              <h2 id="bottom-overview-heading">
                {tableMode === 'loans'
                  ? 'Active Loan Book & Repayment Progress'
                  : 'Accountability & Leadership Audit Trail'}
              </h2>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              <div style={{ display: 'inline-flex', gap: '0.35rem' }} role="group" aria-label="Switch table view">
                <button
                  type="button"
                  className={`btn btn-sm ${tableMode === 'loans' ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setTableMode('loans')}
                >
                  Loan Overview ({visibleLoans.length})
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${tableMode === 'audit' ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setTableMode('audit')}
                >
                  Audit Trail ({visibleLogs.length})
                </button>
              </div>

              <button
                type="button"
                className="btn-dark-pill"
                disabled={!canExportAgm}
                title={
                  canExportAgm
                    ? 'Open printable AGM & Audit Pack'
                    : 'Current officer role does not have AGM export permission'
                }
                onClick={handleOpenAgm}
              >
                <Download size={15} aria-hidden="true" />
                Export AGM Pack
              </button>
            </div>
          </div>

          {tableMode === 'loans' ? (
            <div tabIndex={0} role="region" aria-label="Loan overview table" className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Member &amp; Facility</th>
                    <th>Purpose</th>
                    <th>Principal</th>
                    <th>Repayment Progress</th>
                    <th>Due Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleLoans.map((l) => {
                    const { totalRepayable } = calculateLoanTotals(
                      l.principal,
                      l.interestRatePercent
                    );
                    const pct = Math.min(100, Math.round((l.amountRepaid / totalRepayable) * 100));
                    return (
                      <tr key={l.id}>
                        <th>
                          <div>{l.memberName}</div>
                          <div style={{ fontSize: '0.78rem', fontWeight: 500, color: 'var(--muted)' }}>
                            {l.id} · {l.interestRatePercent}% interest
                          </div>
                        </th>
                        <td data-label="Purpose">{l.purpose}</td>
                        <td data-label="Principal" className="tabular" style={{ fontWeight: 700 }}>
                          {formatUGX(l.principal)}
                        </td>
                        <td data-label="Progress">
                          <div className="inline-progress-wrap">
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                fontSize: '0.8rem',
                                fontWeight: 700,
                              }}
                              className="tabular"
                            >
                              <span>{pct}%</span>
                              <span style={{ color: 'var(--muted)', fontWeight: 500 }}>
                                {formatUGXCompact(l.amountRepaid)} / {formatUGXCompact(totalRepayable)}
                              </span>
                            </div>
                            <div className="inline-progress-track">
                              <div
                                className={`inline-progress-fill${
                                  l.status === 'Cleared'
                                    ? ' success'
                                    : l.status === 'Overdue'
                                      ? ' danger'
                                      : ''
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td data-label="Due Date">{formatShortDate(l.dueDate)}</td>
                        <td data-label="Status">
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
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div tabIndex={0} role="region" aria-label="Audit trail table" className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Action</th>
                    <th>Recorded Detail</th>
                    <th>Officer</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleLogs.slice(0, 8).map((log) => (
                    <tr key={log.id}>
                      <th>{log.action}</th>
                      <td data-label="Detail">{log.detail}</td>
                      <td data-label="Officer">
                        <span className="badge badge-navy">
                          {log.actor} · {log.actorRole}
                        </span>
                      </td>
                      <td data-label="Timestamp" className="tabular" style={{ color: 'var(--muted)' }}>
                        {log.timestamp}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : null}

      {/* ================= PRINTABLE ONE-CLICK AGM & AUDIT PACK DIALOG ================= */}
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
              <div
                style={{
                  fontSize: '0.8rem',
                  color: '#f4dfba',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                }}
              >
                ANNUAL GENERAL MEETING &amp; AUDIT SUMMARY · FY {fiscalYear}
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

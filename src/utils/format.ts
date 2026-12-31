export function formatUGX(amount: number): string {
  return `UGX ${Math.round(amount).toLocaleString('en-UG')}`;
}

export function calculateLoanTotals(principal: number, interestRatePercent: number) {
  const expectedInterest = Math.round(principal * (interestRatePercent / 100));
  const totalRepayable = principal + expectedInterest;
  return { expectedInterest, totalRepayable };
}

export function formatShortDate(isoOrDate: string): string {
  if (!isoOrDate) return '—';
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function nowTimestamp(): string {
  return new Date().toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const SEVERITY_ORDER = [
  'critical',
  'high',
  'medium',
  'low',
  'negligible',
  'unknown',
] as const;

export type Severity = (typeof SEVERITY_ORDER)[number];

export const SEVERITY_COLORS: Record<Severity, string> = {
  critical: '#b71c1c',
  high: '#e53935',
  medium: '#fb8c00',
  low: '#fdd835',
  negligible: '#9e9e9e',
  unknown: '#9e9e9e',
};

export function severityColor(severity: string): string {
  return (
    SEVERITY_COLORS[severity.toLowerCase() as Severity] ??
    SEVERITY_COLORS.unknown
  );
}

/** Text colour that stays readable on `severityColor(severity)`. */
export function severityTextColor(severity: string): string {
  return severity.toLowerCase() === 'low' ? '#000' : '#fff';
}

export function severityRank(severity: string): number {
  const idx = SEVERITY_ORDER.indexOf(severity.toLowerCase() as Severity);
  return idx === -1 ? 99 : idx;
}

import { DailyRecord } from '../models/covid.models';

/**
 * Formats an ISO YYYY-MM-DD date string safely without local timezone shifting.
 */
export function formatIsoDate(isoDate: string, style: 'short' | 'medium' = 'short'): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return isoDate;
  }
  const [year, month, day] = parts;
  const date = new Date(Date.UTC(year, month - 1, day));
  const options: Intl.DateTimeFormatOptions =
    style === 'medium'
      ? { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }
      : { month: 'short', day: 'numeric', timeZone: 'UTC' };
  return new Intl.DateTimeFormat('en-US', options).format(date);
}

/**
 * Computes a trailing moving average over a chronological series of nullable numbers.
 */
export function computeMovingAverage(
  values: Array<number | null>,
  windowSize = 7
): Array<number | null> {
  return values.map((_, index) => {
    const start = Math.max(0, index - windowSize + 1);
    const slice = values.slice(start, index + 1).filter((v): v is number => v !== null);
    if (slice.length === 0) {
      return null;
    }
    const sum = slice.reduce((acc, value) => acc + value, 0);
    return Math.round(sum / slice.length);
  });
}

/**
 * Returns records sorted chronologically (oldest to newest) for charts.
 */
export function sortRecordsChronologically(records: DailyRecord[]): DailyRecord[] {
  return [...records].sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Computes positivity percentage safely (returns null when denominator <= 0 or numerator < 0).
 */
export function computePositivityRate(positive: number, totalTests: number): number | null {
  if (totalTests <= 0 || positive < 0) {
    return null;
  }
  const rate = (positive / totalTests) * 100;
  return Number.isFinite(rate) ? Math.min(rate, 100) : null;
}

/**
 * Triggers a client-side CSV download for daily COVID records.
 */
export function exportDailyRecordsToCsv(stateCode: string, records: DailyRecord[]): void {
  const headers = [
    'date',
    'positive_total',
    'positive_increase',
    'negative_increase',
    'total_test_results_increase',
    'death_total',
    'death_increase',
    'hospitalized_currently',
    'hospitalized_increase',
    'data_quality_grade',
  ];

  const rows = records.map((record) =>
    [
      record.date,
      record.positive_total ?? '',
      record.positive_increase ?? '',
      record.negative_increase ?? '',
      record.total_test_results_increase ?? '',
      record.death_total ?? '',
      record.death_increase ?? '',
      record.hospitalized_currently ?? '',
      record.hospitalized_increase ?? '',
      record.data_quality_grade ?? '',
    ].join(',')
  );

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `covid-${stateCode.toLowerCase()}-daily.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

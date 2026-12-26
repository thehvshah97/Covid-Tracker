export interface ErrorDetail {
  code: string;
  message: string;
  details: unknown | null;
}

export interface ErrorResponse {
  error: ErrorDetail;
}

export interface UpstreamStatus {
  available: boolean;
  production: boolean | null;
  build_time: string | null;
  run_number: number | null;
  error: string | null;
}

export interface StatusResponse {
  status: 'ok' | 'degraded';
  version: string;
  data_source: string;
  upstream: UpstreamStatus;
}

export interface StateInfo {
  code: string;
  name: string;
  notes: string | null;
  covid19_site: string | null;
  twitter: string | null;
  last_update_et: string | null;
}

export interface StateListResponse {
  count: number;
  states: StateInfo[];
}

export interface DailyRecord {
  date: string;
  positive_total: number | null;
  positive_increase: number | null;
  negative_increase: number | null;
  total_test_results_increase: number | null;
  death_total: number | null;
  death_increase: number | null;
  hospitalized_currently: number | null;
  hospitalized_increase: number | null;
  data_quality_grade: string | null;
}

export interface StateDailyResponse {
  state: string;
  count: number;
  total_available: number;
  start_date: string;
  end_date: string;
  records: DailyRecord[];
}

export interface SummaryMetrics {
  positive_cases: number;
  negative_cases: number;
  total_test_results_increase: number;
  deaths: number;
  hospitalized_increase: number;
  latest_hospitalized_currently: number | null;
}

export interface StateSummaryResponse {
  state: string;
  window: 'latest_available_days' | 'date_range';
  start_date: string;
  end_date: string;
  days_count: number;
  latest_available_date: string;
  is_archived: boolean;
  metrics: SummaryMetrics;
}

export interface ApiErrorInfo {
  code: string;
  message: string;
  status: number;
}

export type MetricKey =
  | 'positive_increase'
  | 'death_increase'
  | 'hospitalized_currently'
  | 'total_test_results_increase';

export interface MetricDefinition {
  key: MetricKey;
  label: string;
  shortLabel: string;
  description: string;
  color: string;
  fillColor: string;
  unit: string;
}

export const METRIC_DEFINITIONS: Record<MetricKey, MetricDefinition> = {
  positive_increase: {
    key: 'positive_increase',
    label: 'Daily New Cases',
    shortLabel: 'Cases',
    description: 'Daily reported increase in positive COVID-19 cases',
    color: '#2563eb',
    fillColor: 'rgba(37, 99, 235, 0.12)',
    unit: 'cases',
  },
  death_increase: {
    key: 'death_increase',
    label: 'Daily Deaths',
    shortLabel: 'Deaths',
    description: 'Daily reported increase in COVID-19 deaths',
    color: '#dc2626',
    fillColor: 'rgba(220, 38, 38, 0.11)',
    unit: 'deaths',
  },
  hospitalized_currently: {
    key: 'hospitalized_currently',
    label: 'Currently Hospitalized',
    shortLabel: 'Hospitalized',
    description: 'Point-in-time count of patients hospitalized with COVID-19',
    color: '#d97706',
    fillColor: 'rgba(217, 119, 6, 0.13)',
    unit: 'patients',
  },
  total_test_results_increase: {
    key: 'total_test_results_increase',
    label: 'Daily Tests Reported',
    shortLabel: 'Tests',
    description: 'Daily reported increase in total test results',
    color: '#0d9488',
    fillColor: 'rgba(13, 148, 136, 0.12)',
    unit: 'tests',
  },
};

export interface DateWindowSelection {
  mode: 'preset' | 'custom';
  days: number;
  startDate: string | null;
  endDate: string | null;
}

export const ARCHIVE_START_DATE = '2020-01-13';
export const ARCHIVE_END_DATE = '2021-03-07';

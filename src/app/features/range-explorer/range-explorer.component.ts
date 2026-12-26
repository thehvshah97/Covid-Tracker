import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ChartConfiguration, ChartType } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { Subject, catchError, forkJoin, of, takeUntil } from 'rxjs';
import {
  ARCHIVE_END_DATE,
  ARCHIVE_START_DATE,
  ApiErrorInfo,
  DailyRecord,
  METRIC_DEFINITIONS,
  MetricKey,
  StateDailyResponse,
  StateInfo,
  StateSummaryResponse,
} from '../../core/models/covid.models';
import { CovidApiService } from '../../core/services/covid-api.service';
import { DashboardStateService } from '../../core/services/dashboard-state.service';
import {
  computePositivityRate,
  exportDailyRecordsToCsv,
  formatIsoDate,
  sortRecordsChronologically,
} from '../../core/utils/covid.utils';

interface QueryPreset {
  label: string;
  startDate: string;
  endDate: string;
}

interface StateResult {
  code: string;
  summary: StateSummaryResponse;
  daily: StateDailyResponse;
}

@Component({
  selector: 'app-range-explorer',
  templateUrl: './range-explorer.component.html',
  styleUrls: ['./range-explorer.component.css'],
})
export class RangeExplorerComponent implements OnInit, OnDestroy {
  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;

  readonly archiveStart = ARCHIVE_START_DATE;
  readonly archiveEnd = ARCHIVE_END_DATE;
  readonly presets: QueryPreset[] = [
    { label: 'Final 30 Days', startDate: '2021-02-06', endDate: '2021-03-07' },
    { label: 'Winter Surge', startDate: '2020-12-01', endDate: '2021-01-31' },
    { label: 'Summer Wave', startDate: '2020-07-01', endDate: '2020-07-31' },
    { label: 'Early Spring', startDate: '2020-03-15', endDate: '2020-04-30' },
  ];

  readonly metricKeys: MetricKey[] = [
    'positive_increase',
    'death_increase',
    'hospitalized_currently',
    'total_test_results_increase',
  ];
  readonly metrics = METRIC_DEFINITIONS;

  form: FormGroup;
  states: StateInfo[] = [];

  primaryResult: StateResult | null = null;
  comparisonResult: StateResult | null = null;

  activeMetric: MetricKey = 'positive_increase';
  chartType: ChartType = 'line';
  chartData: ChartConfiguration['data'] = { labels: [], datasets: [] };
  chartOptions: ChartConfiguration['options'] = {};

  loading = false;
  error: string | null = null;
  validationError: string | null = null;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly fb: FormBuilder,
    private readonly covidApi: CovidApiService,
    private readonly dashboardState: DashboardStateService
  ) {
    this.form = this.fb.group({
      primaryState: [this.dashboardState.getSelectedState(), Validators.required],
      compareState: ['CA'],
      startDate: ['2020-12-01', Validators.required],
      endDate: ['2021-01-31', Validators.required],
    });
  }

  ngOnInit(): void {
    this.covidApi
      .getStates()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.states = response.states;
        },
        error: () => {
          // Handled when submitting queries.
        },
      });

    // Avoid comparing a state against itself on initial load.
    if (this.form.value.primaryState === this.form.value.compareState) {
      this.form.patchValue({ compareState: 'NY' });
    }

    this.onSubmit();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  applyPreset(preset: QueryPreset): void {
    this.form.patchValue({
      startDate: preset.startDate,
      endDate: preset.endDate,
    });
    this.onSubmit();
  }

  onSubmit(): void {
    this.validationError = null;
    this.error = null;

    if (this.form.invalid) {
      this.validationError = 'Please select a state and both start and end dates.';
      return;
    }

    const { primaryState, compareState, startDate, endDate } = this.form.value as {
      primaryState: string;
      compareState: string;
      startDate: string;
      endDate: string;
    };

    if (startDate > endDate) {
      this.validationError = 'Start date must be on or before end date.';
      return;
    }

    const normalizedPrimary = primaryState.trim().toUpperCase();
    const normalizedCompare = compareState ? compareState.trim().toUpperCase() : '';
    const shouldCompare = normalizedCompare !== '' && normalizedCompare !== normalizedPrimary;

    this.loading = true;
    const primaryReq$ = forkJoin({
      summary: this.covidApi.getStateSummary(normalizedPrimary, { startDate, endDate }),
      daily: this.covidApi.getStateDaily(normalizedPrimary, { startDate, endDate, limit: 1000 }),
    });

    const compareReq$ = shouldCompare
      ? forkJoin({
          summary: this.covidApi.getStateSummary(normalizedCompare, { startDate, endDate }),
          daily: this.covidApi.getStateDaily(normalizedCompare, {
            startDate,
            endDate,
            limit: 1000,
          }),
        }).pipe(catchError(() => of(null)))
      : of(null);

    forkJoin({ primary: primaryReq$, compare: compareReq$ })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ({ primary, compare }) => {
          this.loading = false;
          this.primaryResult = {
            code: normalizedPrimary,
            summary: primary.summary,
            daily: primary.daily,
          };
          this.comparisonResult = compare
            ? {
                code: normalizedCompare,
                summary: compare.summary,
                daily: compare.daily,
              }
            : null;
          this.rebuildChart();
        },
        error: (err: ApiErrorInfo) => {
          this.loading = false;
          this.primaryResult = null;
          this.comparisonResult = null;
          this.error = err.message;
        },
      });
  }

  selectMetric(metric: MetricKey): void {
    if (this.activeMetric === metric) {
      return;
    }
    this.activeMetric = metric;
    this.rebuildChart();
  }

  positivity(result: StateResult): number | null {
    return computePositivityRate(
      result.summary.metrics.positive_cases,
      result.summary.metrics.total_test_results_increase
    );
  }

  exportPrimaryCsv(): void {
    if (!this.primaryResult) {
      return;
    }
    exportDailyRecordsToCsv(this.primaryResult.code, this.primaryResult.daily.records);
  }

  formatDate(iso: string): string {
    return formatIsoDate(iso, 'medium');
  }

  stateName(code: string): string {
    return this.states.find((s) => s.code === code)?.name ?? code;
  }

  get comparisonRows(): Array<{
    label: string;
    primary: string;
    secondary: string | null;
  }> {
    if (!this.primaryResult) {
      return [];
    }
    const p = this.primaryResult.summary.metrics;
    const s = this.comparisonResult?.summary.metrics ?? null;
    const fmt = (val: number | null) => (val === null ? 'N/A' : val.toLocaleString('en-US'));
    const pPos = this.positivity(this.primaryResult);
    const sPos = this.comparisonResult ? this.positivity(this.comparisonResult) : null;

    return [
      { label: 'Positive Cases', primary: fmt(p.positive_cases), secondary: s ? fmt(s.positive_cases) : null },
      { label: 'Reported Deaths', primary: fmt(p.deaths), secondary: s ? fmt(s.deaths) : null },
      {
        label: 'Total Tests Added',
        primary: fmt(p.total_test_results_increase),
        secondary: s ? fmt(s.total_test_results_increase) : null,
      },
      {
        label: 'Negative Tests',
        primary: fmt(p.negative_cases),
        secondary: s ? fmt(s.negative_cases) : null,
      },
      {
        label: 'Hospitalized Increase',
        primary: fmt(p.hospitalized_increase),
        secondary: s ? fmt(s.hospitalized_increase) : null,
      },
      {
        label: 'Latest Hospitalized Currently',
        primary: fmt(p.latest_hospitalized_currently),
        secondary: s ? fmt(s.latest_hospitalized_currently) : null,
      },
      {
        label: 'Test Positivity Rate',
        primary: pPos !== null ? `${pPos.toFixed(1)}%` : 'N/A',
        secondary: s ? (sPos !== null ? `${sPos.toFixed(1)}%` : 'N/A') : null,
      },
    ];
  }

  private rebuildChart(): void {
    if (!this.primaryResult) {
      return;
    }

    const def = this.metrics[this.activeMetric];
    const primaryChron = sortRecordsChronologically(this.primaryResult.daily.records);
    const compareChron = this.comparisonResult
      ? sortRecordsChronologically(this.comparisonResult.daily.records)
      : [];

    const allDates = Array.from(
      new Set([
        ...primaryChron.map((r) => r.date),
        ...compareChron.map((r) => r.date),
      ])
    ).sort((a, b) => a.localeCompare(b));

    const mapByDate = (records: DailyRecord[]) => {
      const map = new Map<string, DailyRecord>();
      records.forEach((r) => map.set(r.date, r));
      return map;
    };

    const primaryMap = mapByDate(primaryChron);
    const compareMap = mapByDate(compareChron);

    const datasets: ChartConfiguration['data']['datasets'] = [
      {
        label: `${this.primaryResult.code} — ${def.shortLabel}`,
        data: allDates.map((d) => primaryMap.get(d)?.[this.activeMetric] ?? null),
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37, 99, 235, 0.1)',
        borderWidth: 2,
        fill: !this.comparisonResult ? 'origin' : false,
        tension: 0.25,
        spanGaps: true,
        pointRadius: allDates.length > 60 ? 0 : 2,
        pointHoverRadius: 4,
      },
    ];

    if (this.comparisonResult) {
      datasets.push({
        label: `${this.comparisonResult.code} — ${def.shortLabel}`,
        data: allDates.map((d) => compareMap.get(d)?.[this.activeMetric] ?? null),
        borderColor: '#0d9488',
        backgroundColor: 'rgba(13, 148, 136, 0.08)',
        borderWidth: 2,
        fill: false,
        tension: 0.25,
        spanGaps: true,
        pointRadius: allDates.length > 60 ? 0 : 2,
        pointHoverRadius: 4,
      });
    }

    this.chartData = {
      labels: allDates.map((d) => formatIsoDate(d, 'short')),
      datasets,
    };

    this.chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          display: true,
          position: 'top',
          align: 'end',
          labels: { usePointStyle: true, color: '#475569', font: { size: 12, weight: '500' } },
        },
        tooltip: {
          backgroundColor: '#0f172a',
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            title: (items) => {
              const idx = items[0]?.dataIndex;
              return idx !== undefined && allDates[idx] ? formatIsoDate(allDates[idx], 'medium') : '';
            },
            label: (ctx) => {
              const val = ctx.parsed.y;
              return `${ctx.dataset.label}: ${val !== null ? Math.round(val).toLocaleString('en-US') : 'N/A'}`;
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#64748b', font: { size: 11 }, maxRotation: 0, maxTicksLimit: 10 },
        },
        y: {
          beginAtZero: true,
          border: { display: false },
          grid: { color: '#eef2f6' },
          ticks: {
            color: '#64748b',
            font: { size: 11 },
            callback: (value) =>
              new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(
                Number(value)
              ),
          },
        },
      },
    };

    this.chart?.update();
  }
}

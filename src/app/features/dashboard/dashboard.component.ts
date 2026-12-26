import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, combineLatest, forkJoin, of, switchMap, takeUntil, catchError, map } from 'rxjs';
import {
  ARCHIVE_END_DATE,
  ARCHIVE_START_DATE,
  ApiErrorInfo,
  DailyRecord,
  DateWindowSelection,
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
} from '../../core/utils/covid.utils';

type SortField =
  | 'date'
  | 'positive_increase'
  | 'death_increase'
  | 'hospitalized_currently'
  | 'total_test_results_increase';

interface DashboardBundle {
  summary: StateSummaryResponse;
  daily: StateDailyResponse;
  detail: StateInfo | null;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit, OnDestroy {
  readonly presets = [
    { label: '7D', days: 7 },
    { label: '14D', days: 14 },
    { label: '30D', days: 30 },
    { label: '90D', days: 90 },
    { label: '180D', days: 180 },
    { label: '1Y', days: 365 },
  ];
  readonly archiveStart = ARCHIVE_START_DATE;
  readonly archiveEnd = ARCHIVE_END_DATE;

  states: StateInfo[] = [];
  selectedState = 'AZ';
  activeWindow: DateWindowSelection = {
    mode: 'preset',
    days: 30,
    startDate: null,
    endDate: null,
  };

  showCustomDates = false;
  customStartDate = '2021-01-01';
  customEndDate = '2021-01-31';
  customDateError: string | null = null;

  summary: StateSummaryResponse | null = null;
  daily: StateDailyResponse | null = null;
  stateDetail: StateInfo | null = null;

  loading = true;
  error: ApiErrorInfo | null = null;

  sortField: SortField = 'date';
  sortDirection: 'asc' | 'desc' = 'desc';
  tableLimit = 14;
  notesExpanded = false;

  private readonly refresh$ = new Subject<void>();
  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly covidApi: CovidApiService,
    private readonly dashboardState: DashboardStateService
  ) {}

  ngOnInit(): void {
    this.loadStatesList();

    combineLatest([
      this.dashboardState.selectedState$,
      this.dashboardState.dateWindow$,
      this.refresh$,
    ])
      .pipe(
        switchMap(([state, window]) => {
          this.selectedState = state;
          this.activeWindow = window;
          this.showCustomDates = window.mode === 'custom';
          if (window.startDate) {
            this.customStartDate = window.startDate;
          }
          if (window.endDate) {
            this.customEndDate = window.endDate;
          }

          this.loading = true;
          this.error = null;
          this.notesExpanded = false;

          return this.fetchDashboardBundle(state, window).pipe(
            map((bundle) => ({ bundle, err: null as ApiErrorInfo | null })),
            catchError((err: ApiErrorInfo) => of({ bundle: null, err }))
          );
        }),
        takeUntil(this.destroy$)
      )
      .subscribe(({ bundle, err }) => {
        this.loading = false;
        if (err) {
          this.error = err;
          this.summary = null;
          this.daily = null;
          this.stateDetail = null;
          return;
        }
        if (bundle) {
          this.summary = bundle.summary;
          this.daily = bundle.daily;
          this.stateDetail = bundle.detail;
        }
      });

    this.refresh$.next();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onStateChange(code: string): void {
    this.dashboardState.setSelectedState(code);
  }

  selectPreset(days: number): void {
    this.showCustomDates = false;
    this.customDateError = null;
    this.dashboardState.setPresetDays(days);
  }

  toggleCustomDates(): void {
    this.showCustomDates = !this.showCustomDates;
    this.customDateError = null;
  }

  applyCustomDates(): void {
    if (!this.customStartDate || !this.customEndDate) {
      this.customDateError = 'Please choose both a start date and an end date.';
      return;
    }
    if (this.customStartDate > this.customEndDate) {
      this.customDateError = 'Start date must be on or before end date.';
      return;
    }
    this.customDateError = null;
    this.dashboardState.setCustomDateRange(this.customStartDate, this.customEndDate);
  }

  retry(): void {
    if (this.states.length === 0) {
      this.loadStatesList();
    }
    this.refresh$.next();
  }

  get positivityRate(): number | null {
    if (!this.summary) {
      return null;
    }
    return computePositivityRate(
      this.summary.metrics.positive_cases,
      this.summary.metrics.total_test_results_increase
    );
  }

  get windowSummaryLabel(): string {
    if (!this.summary) {
      return '';
    }
    const range = `${formatIsoDate(this.summary.start_date, 'medium')} – ${formatIsoDate(
      this.summary.end_date,
      'medium'
    )}`;
    return this.summary.window === 'latest_available_days'
      ? `${range} • Latest ${this.summary.days_count} available days`
      : `${range} • ${this.summary.days_count} days`;
  }

  get dailyRecords(): DailyRecord[] {
    return this.daily?.records ?? [];
  }

  get sortedTableRecords(): DailyRecord[] {
    const records = [...this.dailyRecords];
    records.sort((a, b) => {
      if (this.sortField === 'date') {
        const cmp = a.date.localeCompare(b.date);
        return this.sortDirection === 'asc' ? cmp : -cmp;
      }
      const valA = a[this.sortField] ?? -Infinity;
      const valB = b[this.sortField] ?? -Infinity;
      return this.sortDirection === 'asc' ? valA - valB : valB - valA;
    });
    return this.tableLimit > 0 ? records.slice(0, this.tableLimit) : records;
  }

  toggleSort(field: SortField): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'desc' ? 'asc' : 'desc';
    } else {
      this.sortField = field;
      this.sortDirection = 'desc';
    }
  }

  sortIndicator(field: SortField): string {
    if (this.sortField !== field) {
      return '';
    }
    return this.sortDirection === 'asc' ? '▲' : '▼';
  }

  setTableLimit(limit: number): void {
    this.tableLimit = limit;
  }

  exportCsv(): void {
    if (this.dailyRecords.length === 0) {
      return;
    }
    exportDailyRecordsToCsv(this.selectedState, this.dailyRecords);
  }

  formatDate(iso: string): string {
    return formatIsoDate(iso, 'medium');
  }

  gradeClass(grade: string | null): string {
    if (!grade) {
      return '';
    }
    if (grade.startsWith('A')) {
      return 'grade-high';
    }
    if (grade.startsWith('B') || grade.startsWith('C')) {
      return 'grade-mid';
    }
    return 'grade-low';
  }

  get selectedStateName(): string {
    const found = this.states.find((s) => s.code === this.selectedState);
    return found ? found.name : this.selectedState;
  }

  get isLongNotes(): boolean {
    return (this.stateDetail?.notes?.length ?? 0) > 360;
  }

  get displayedNotes(): string {
    const notes = this.stateDetail?.notes ?? '';
    if (this.notesExpanded || notes.length <= 360) {
      return notes;
    }
    return `${notes.slice(0, 360).trimEnd()}…`;
  }

  private loadStatesList(): void {
    this.covidApi
      .getStates()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.states = response.states;
        },
        error: () => {
          // Primary data stream displays connection errors cleanly.
        },
      });
  }

  private fetchDashboardBundle(state: string, window: DateWindowSelection) {
    const isCustom = window.mode === 'custom' && window.startDate && window.endDate;
    const summary$ = this.covidApi.getStateSummary(
      state,
      isCustom
        ? { startDate: window.startDate, endDate: window.endDate }
        : { days: window.days }
    );
    const daily$ = this.covidApi.getStateDaily(
      state,
      isCustom
        ? { startDate: window.startDate, endDate: window.endDate, limit: 1000 }
        : { limit: Math.min(window.days, 1000) }
    );
    const detail$ = this.covidApi
      .getStateDetail(state)
      .pipe(catchError(() => of(null)));

    return forkJoin({ summary: summary$, daily: daily$, detail: detail$ });
  }
}

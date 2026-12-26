import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import {
  Subject,
  catchError,
  debounceTime,
  distinctUntilChanged,
  of,
  startWith,
  switchMap,
  takeUntil,
  map,
} from 'rxjs';
import { ApiErrorInfo, StateInfo } from '../../core/models/covid.models';
import { CovidApiService } from '../../core/services/covid-api.service';
import { DashboardStateService } from '../../core/services/dashboard-state.service';

@Component({
  selector: 'app-states-directory',
  templateUrl: './states-directory.component.html',
  styleUrls: ['./states-directory.component.css'],
})
export class StatesDirectoryComponent implements OnInit, OnDestroy {
  searchControl = new FormControl('', { nonNullable: true });
  states: StateInfo[] = [];
  loading = true;
  error: ApiErrorInfo | null = null;
  expandedNotes = new Set<string>();

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly covidApi: CovidApiService,
    private readonly dashboardState: DashboardStateService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.searchControl.valueChanges
      .pipe(
        startWith(this.searchControl.value),
        debounceTime(250),
        distinctUntilChanged(),
        switchMap((query) => {
          this.loading = true;
          this.error = null;
          return this.covidApi.getStates(query).pipe(
            map((response) => ({ response, err: null as ApiErrorInfo | null })),
            catchError((err: ApiErrorInfo) => of({ response: null, err }))
          );
        }),
        takeUntil(this.destroy$)
      )
      .subscribe(({ response, err }) => {
        this.loading = false;
        if (err) {
          this.error = err;
          this.states = [];
          return;
        }
        this.states = response?.states ?? [];
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  openDashboard(code: string): void {
    this.dashboardState.setSelectedState(code);
    this.router.navigate(['/dashboard']);
  }

  toggleNote(code: string): void {
    if (this.expandedNotes.has(code)) {
      this.expandedNotes.delete(code);
    } else {
      this.expandedNotes.add(code);
    }
  }

  clearSearch(): void {
    this.searchControl.setValue('');
  }

  noteSnippet(state: StateInfo): string {
    const notes = state.notes ?? '';
    if (this.expandedNotes.has(state.code) || notes.length <= 180) {
      return notes;
    }
    return `${notes.slice(0, 180).trimEnd()}…`;
  }
}

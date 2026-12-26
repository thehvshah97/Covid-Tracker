import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { ApiErrorInfo, StatusResponse } from '../../../core/models/covid.models';
import { CovidApiService } from '../../../core/services/covid-api.service';

@Component({
  selector: 'app-api-status',
  templateUrl: './api-status.component.html',
  styleUrls: ['./api-status.component.css'],
})
export class ApiStatusComponent implements OnInit, OnDestroy {
  status: StatusResponse | null = null;
  error: ApiErrorInfo | null = null;
  loading = true;
  private readonly destroy$ = new Subject<void>();

  constructor(private readonly covidApi: CovidApiService) {}

  ngOnInit(): void {
    this.checkStatus();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  checkStatus(): void {
    this.loading = true;
    this.error = null;
    this.covidApi
      .getStatus()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.status = response;
          this.loading = false;
        },
        error: (err: ApiErrorInfo) => {
          this.status = null;
          this.error = err;
          this.loading = false;
        },
      });
  }

  get statusClass(): string {
    if (this.loading) {
      return 'status-loading';
    }
    if (this.error) {
      return 'status-offline';
    }
    return this.status?.status === 'ok' ? 'status-ok' : 'status-degraded';
  }

  get statusLabel(): string {
    if (this.loading) {
      return 'Checking API…';
    }
    if (this.error) {
      return 'API Offline';
    }
    return this.status?.status === 'ok' ? 'API Online' : 'API Degraded';
  }

  get statusTooltip(): string {
    if (this.error) {
      return `${this.error.message} (Click to retry)`;
    }
    if (this.status) {
      const upstream = this.status.upstream.available
        ? 'Upstream reachable'
        : `Upstream issue: ${this.status.upstream.error ?? 'unavailable'}`;
      return `covid_api v${this.status.version} • ${upstream} (Click to refresh)`;
    }
    return 'Checking backend status…';
  }
}

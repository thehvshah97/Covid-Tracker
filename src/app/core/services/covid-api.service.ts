import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, catchError, shareReplay, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiErrorInfo,
  ErrorResponse,
  StateDailyResponse,
  StateInfo,
  StateListResponse,
  StateSummaryResponse,
  StatusResponse,
} from '../models/covid.models';

export interface DailyQueryOptions {
  startDate?: string | null;
  endDate?: string | null;
  limit?: number;
}

export interface SummaryQueryOptions {
  startDate?: string | null;
  endDate?: string | null;
  days?: number;
}

@Injectable({
  providedIn: 'root',
})
export class CovidApiService {
  private readonly baseUrl = environment.apiBaseUrl.replace(/\/+$/, '');
  private statesCache$: Observable<StateListResponse> | null = null;

  constructor(private readonly http: HttpClient) {}

  getStatus(): Observable<StatusResponse> {
    return this.http
      .get<StatusResponse>(`${this.baseUrl}/api/v1/status`)
      .pipe(catchError((err) => this.handleError(err)));
  }

  getStates(query?: string): Observable<StateListResponse> {
    const trimmed = query?.trim();
    if (!trimmed) {
      if (!this.statesCache$) {
        this.statesCache$ = this.http
          .get<StateListResponse>(`${this.baseUrl}/api/v1/states`)
          .pipe(
            shareReplay(1),
            catchError((err) => {
              this.statesCache$ = null;
              return this.handleError(err);
            })
          );
      }
      return this.statesCache$;
    }

    const params = new HttpParams().set('q', trimmed);
    return this.http
      .get<StateListResponse>(`${this.baseUrl}/api/v1/states`, { params })
      .pipe(catchError((err) => this.handleError(err)));
  }

  getStateDetail(state: string): Observable<StateInfo> {
    const code = encodeURIComponent(state.trim().toUpperCase());
    return this.http
      .get<StateInfo>(`${this.baseUrl}/api/v1/states/${code}`)
      .pipe(catchError((err) => this.handleError(err)));
  }

  getStateDaily(
    state: string,
    options: DailyQueryOptions = {}
  ): Observable<StateDailyResponse> {
    const code = encodeURIComponent(state.trim().toUpperCase());
    let params = new HttpParams();

    if (options.startDate) {
      params = params.set('start_date', options.startDate);
    }
    if (options.endDate) {
      params = params.set('end_date', options.endDate);
    }
    if (options.limit !== undefined) {
      params = params.set('limit', String(options.limit));
    }

    return this.http
      .get<StateDailyResponse>(`${this.baseUrl}/api/v1/states/${code}/daily`, { params })
      .pipe(catchError((err) => this.handleError(err)));
  }

  getStateSummary(
    state: string,
    options: SummaryQueryOptions = {}
  ): Observable<StateSummaryResponse> {
    const code = encodeURIComponent(state.trim().toUpperCase());
    let params = new HttpParams();

    if (options.startDate) {
      params = params.set('start_date', options.startDate);
    }
    if (options.endDate) {
      params = params.set('end_date', options.endDate);
    }
    if (!options.startDate && !options.endDate && options.days !== undefined) {
      params = params.set('days', String(options.days));
    }

    return this.http
      .get<StateSummaryResponse>(`${this.baseUrl}/api/v1/states/${code}/summary`, { params })
      .pipe(catchError((err) => this.handleError(err)));
  }

  clearStatesCache(): void {
    this.statesCache$ = null;
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    const parsed: ApiErrorInfo = this.extractApiError(error);
    return throwError(() => parsed);
  }

  private extractApiError(error: HttpErrorResponse): ApiErrorInfo {
    if (error.status === 0) {
      return {
        code: 'network_error',
        status: 0,
        message: `Cannot reach covid_api at ${this.baseUrl}. Make sure the FastAPI server is running.`,
      };
    }

    const body = error.error as Partial<ErrorResponse> | null;
    if (body?.error?.message) {
      return {
        code: body.error.code || 'api_error',
        status: error.status,
        message: body.error.message,
      };
    }

    return {
      code: 'http_error',
      status: error.status,
      message: error.message || `Unexpected API error (HTTP ${error.status}).`,
    };
  }
}

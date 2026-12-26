import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { ApiErrorInfo } from '../models/covid.models';
import { CovidApiService } from './covid-api.service';

describe('CovidApiService', () => {
  let service: CovidApiService;
  let httpMock: HttpTestingController;
  const baseUrl = environment.apiBaseUrl;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
    });
    service = TestBed.inject(CovidApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('fetches state summary with preset days', () => {
    service.getStateSummary('az', { days: 14 }).subscribe((res) => {
      expect(res.state).toBe('AZ');
      expect(res.metrics.positive_cases).toBe(500);
    });

    const req = httpMock.expectOne(`${baseUrl}/api/v1/states/AZ/summary?days=14`);
    expect(req.request.method).toBe('GET');
    req.flush({
      state: 'AZ',
      window: 'latest_available_days',
      start_date: '2021-02-22',
      end_date: '2021-03-07',
      days_count: 14,
      latest_available_date: '2021-03-07',
      is_archived: true,
      metrics: {
        positive_cases: 500,
        negative_cases: 1200,
        total_test_results_increase: 1700,
        deaths: 12,
        hospitalized_increase: 40,
        latest_hospitalized_currently: 120,
      },
    });
  });

  it('parses FastAPI error envelope', () => {
    let caughtError: ApiErrorInfo | undefined;
    service.getStateSummary('XX', { startDate: '2021-02-01', endDate: '2021-01-01' }).subscribe({
      error: (err: ApiErrorInfo) => {
        caughtError = err;
      },
    });

    const req = httpMock.expectOne(
      `${baseUrl}/api/v1/states/XX/summary?start_date=2021-02-01&end_date=2021-01-01`
    );
    req.flush(
      {
        error: {
          code: 'invalid_date_range',
          message: 'start_date must be on or before end_date.',
          details: null,
        },
      },
      { status: 400, statusText: 'Bad Request' }
    );

    expect(caughtError?.code).toBe('invalid_date_range');
    expect(caughtError?.message).toBe('start_date must be on or before end_date.');
    expect(caughtError?.status).toBe(400);
  });
});

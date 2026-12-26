import {
  computeMovingAverage,
  computePositivityRate,
  formatIsoDate,
  sortRecordsChronologically,
} from './covid.utils';
import { DailyRecord } from '../models/covid.models';

describe('covid.utils', () => {
  it('formats ISO date without timezone shifting', () => {
    expect(formatIsoDate('2021-03-07', 'medium')).toBe('Mar 7, 2021');
    expect(formatIsoDate('2021-01-01', 'short')).toBe('Jan 1');
  });

  it('computes trailing moving averages ignoring nulls', () => {
    const result = computeMovingAverage([10, null, 20, 30], 2);
    expect(result).toEqual([10, 10, 20, 25]);
  });

  it('computes positivity rate safely', () => {
    expect(computePositivityRate(10, 100)).toBe(10);
    expect(computePositivityRate(10, 0)).toBeNull();
    expect(computePositivityRate(-5, 100)).toBeNull();
  });

  it('sorts daily records chronologically without mutating input', () => {
    const records: DailyRecord[] = [
      {
        date: '2021-03-07',
        positive_total: null,
        positive_increase: 10,
        negative_increase: null,
        total_test_results_increase: null,
        death_total: null,
        death_increase: 1,
        hospitalized_currently: null,
        hospitalized_increase: null,
        data_quality_grade: 'A',
      },
      {
        date: '2021-03-05',
        positive_total: null,
        positive_increase: 5,
        negative_increase: null,
        total_test_results_increase: null,
        death_total: null,
        death_increase: 0,
        hospitalized_currently: null,
        hospitalized_increase: null,
        data_quality_grade: 'A',
      },
    ];
    const sorted = sortRecordsChronologically(records);
    expect(sorted[0].date).toBe('2021-03-05');
    expect(records[0].date).toBe('2021-03-07');
  });
});

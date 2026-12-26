import {
  Component,
  Input,
  OnChanges,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { ChartConfiguration, ChartType } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import {
  DailyRecord,
  METRIC_DEFINITIONS,
  MetricDefinition,
  MetricKey,
} from '../../../../core/models/covid.models';
import {
  computeMovingAverage,
  formatIsoDate,
  sortRecordsChronologically,
} from '../../../../core/utils/covid.utils';

@Component({
  selector: 'app-state-chart',
  templateUrl: './state-chart.component.html',
  styleUrls: ['./state-chart.component.css'],
})
export class StateChartComponent implements OnChanges {
  @Input() records: DailyRecord[] = [];
  @Input() stateCode = '';
  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;

  readonly metricKeys: MetricKey[] = [
    'positive_increase',
    'death_increase',
    'hospitalized_currently',
    'total_test_results_increase',
  ];
  readonly metrics = METRIC_DEFINITIONS;

  activeMetric: MetricKey = 'positive_increase';
  chartType: 'line' | 'bar' = 'line';
  showMovingAverage = true;

  chartData: ChartConfiguration['data'] = { labels: [], datasets: [] };
  chartOptions: ChartConfiguration['options'] = {};

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['records'] || changes['stateCode']) {
      this.rebuildChart();
    }
  }

  get currentDefinition(): MetricDefinition {
    return this.metrics[this.activeMetric];
  }

  selectMetric(metric: MetricKey): void {
    if (this.activeMetric === metric) {
      return;
    }
    this.activeMetric = metric;
    this.rebuildChart();
  }

  setChartType(type: 'line' | 'bar'): void {
    if (this.chartType === type) {
      return;
    }
    this.chartType = type;
    this.rebuildChart();
  }

  toggleMovingAverage(): void {
    this.showMovingAverage = !this.showMovingAverage;
    this.rebuildChart();
  }

  get resolvedChartType(): ChartType {
    return this.chartType;
  }

  get hasSeriesData(): boolean {
    return this.records.some((record) => record[this.activeMetric] !== null);
  }

  private rebuildChart(): void {
    const def = this.currentDefinition;
    const chronological = sortRecordsChronologically(this.records);
    const labels = chronological.map((record) => formatIsoDate(record.date, 'short'));
    const values = chronological.map((record) => record[this.activeMetric]);

    const datasets: ChartConfiguration['data']['datasets'] = [];

    if (this.chartType === 'bar') {
      datasets.push({
        type: 'bar',
        label: def.label,
        data: values,
        backgroundColor: def.color + 'cc',
        hoverBackgroundColor: def.color,
        borderRadius: 4,
        borderSkipped: false,
        maxBarThickness: 28,
      });
    } else {
      datasets.push({
        type: 'line',
        label: def.label,
        data: values,
        borderColor: def.color,
        backgroundColor: def.fillColor,
        borderWidth: 2,
        fill: 'origin',
        tension: 0.28,
        spanGaps: true,
        pointRadius: chronological.length > 60 ? 0 : 2.5,
        pointHoverRadius: 5,
        pointBackgroundColor: '#ffffff',
        pointBorderColor: def.color,
        pointBorderWidth: 2,
      });
    }

    if (this.showMovingAverage && chronological.length >= 4) {
      const avgValues = computeMovingAverage(values, 7);
      datasets.push({
        type: 'line',
        label: '7-day average',
        data: avgValues,
        borderColor: '#0f172a',
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderDash: [5, 4],
        fill: false,
        tension: 0.35,
        spanGaps: true,
        pointRadius: 0,
        pointHoverRadius: 4,
        pointBackgroundColor: '#0f172a',
      });
    }

    this.chartData = { labels, datasets };
    this.chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        legend: {
          display: datasets.length > 1,
          position: 'top',
          align: 'end',
          labels: {
            usePointStyle: true,
            boxWidth: 10,
            boxHeight: 6,
            color: '#475569',
            font: { size: 12, weight: '500' },
          },
        },
        tooltip: {
          backgroundColor: '#0f172a',
          titleColor: '#f8fafc',
          bodyColor: '#e2e8f0',
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            title: (items) => {
              const idx = items[0]?.dataIndex;
              if (idx === undefined || !chronological[idx]) {
                return '';
              }
              return formatIsoDate(chronological[idx].date, 'medium');
            },
            label: (ctx) => {
              const val = ctx.parsed.y;
              if (val === null || val === undefined) {
                return `${ctx.dataset.label}: N/A`;
              }
              return `${ctx.dataset.label}: ${Math.round(val).toLocaleString('en-US')}`;
            },
          },
        },
      },
      scales: {
        x: {
          grid: {
            display: false,
          },
          ticks: {
            color: '#64748b',
            font: { size: 11 },
            maxRotation: 0,
            autoSkip: true,
            maxTicksLimit: 10,
          },
        },
        y: {
          beginAtZero: true,
          border: {
            display: false,
          },
          grid: {
            color: '#eef2f6',
          },
          ticks: {
            color: '#64748b',
            font: { size: 11 },
            callback: (value) => {
              const numeric = Number(value);
              if (Number.isNaN(numeric)) {
                return String(value);
              }
              return new Intl.NumberFormat('en-US', {
                notation: 'compact',
                maximumFractionDigits: 1,
              }).format(numeric);
            },
          },
        },
      },
    };

    this.chart?.update();
  }
}

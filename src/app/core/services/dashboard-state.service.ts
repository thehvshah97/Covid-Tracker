import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { DateWindowSelection } from '../models/covid.models';

@Injectable({
  providedIn: 'root',
})
export class DashboardStateService {
  private readonly selectedStateSubject = new BehaviorSubject<string>('AZ');
  private readonly dateWindowSubject = new BehaviorSubject<DateWindowSelection>({
    mode: 'preset',
    days: 30,
    startDate: null,
    endDate: null,
  });

  readonly selectedState$ = this.selectedStateSubject.asObservable();
  readonly dateWindow$ = this.dateWindowSubject.asObservable();

  setSelectedState(state: string): void {
    const normalized = state.trim().toUpperCase();
    if (normalized && normalized !== this.selectedStateSubject.value) {
      this.selectedStateSubject.next(normalized);
    }
  }

  getSelectedState(): string {
    return this.selectedStateSubject.value;
  }

  setPresetDays(days: number): void {
    this.dateWindowSubject.next({
      mode: 'preset',
      days,
      startDate: null,
      endDate: null,
    });
  }

  setCustomDateRange(startDate: string, endDate: string): void {
    this.dateWindowSubject.next({
      mode: 'custom',
      days: this.dateWindowSubject.value.days,
      startDate,
      endDate,
    });
  }

  getDateWindow(): DateWindowSelection {
    return this.dateWindowSubject.value;
  }
}

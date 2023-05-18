import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DataSharingService {
  private selectedStateSubject = new BehaviorSubject<string>('az');
  private dates: number[] = [];
  private positive_cases: number[] = [];
  private deaths: number[] = []
  selectedState$ = this.selectedStateSubject.asObservable();

  setSelectedState(state: string) {
    this.selectedStateSubject.next(state);
  }

  getSelectedState() {
    return this.selectedStateSubject.value;
  }
}
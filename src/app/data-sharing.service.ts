import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DataSharingService {
 
  private selectedStateSubject = new BehaviorSubject<string>('az');

  selectedState$ = this.selectedStateSubject.asObservable();
  
  setSelectedState(state: string) {
    this.selectedStateSubject.next(state);
  }

  getSelectedState() {
    return this.selectedStateSubject.value;
  }
}
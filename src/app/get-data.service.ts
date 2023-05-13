import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})

export class GetDataService {
  private apiUrl = 'https://api.covidtracking.com/v1/states/';

  constructor(private http: HttpClient) { }

  getData(state: string): Observable<any[]> {
    const url = `${this.apiUrl}${state.toLowerCase()}/daily.json`;
    return this.http.get<any[]>(url);
  }
}

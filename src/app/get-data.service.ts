import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})

export class GetDataService {
  data: any[] = [];
  private apiUrl = 'https://api.covidtracking.com/v1/states/';
  private localhostUrl = 'http://127.0.0.1:8000/covid-data-post/'
  constructor(private http: HttpClient) { }

  getData(state: string): Observable<any[]> {
    const url = `${this.apiUrl}${state.toLowerCase()}/daily.json`;
    return this.http.get<any[]>(url);
  }

  getDataPercentage(state: string){
    this.getData(state).subscribe((response: any[]) => {
      this.data = response;
    });
    this.data = this.data.slice(0, 7)
    console.log(this.data)
    let percentageIncrease: string[] = [];
    for (let i = 0; i < 7; i++) {
      console.log ("Block statement execution no." + i);
    }
  }

  getCovidData(start_date: string, end_date: string, state_usa: string){
    return this.http.post<any>(this.localhostUrl, { state: state_usa, start_date: start_date, end_date: end_date })
  }
}

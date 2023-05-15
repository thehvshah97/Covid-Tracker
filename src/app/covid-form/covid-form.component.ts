import { Component, OnInit } from '@angular/core';
import { GetDataService } from '../get-data.service';

@Component({
  selector: 'app-covid-form',
  templateUrl: './covid-form.component.html',
  styleUrls: ['./covid-form.component.css']
})

export class CovidFormComponent implements OnInit {
  positive_cases: string = ''
  negative_cases: string = ''
  api_response: any[] = []
  constructor(private covidDataService: GetDataService){
    this.api_response = []
  }

  ngOnInit(){
  }

  onClickSubmit(data: any){
    var start_date = ''
    var end_date = ''
    var state_usa = ''
    start_date = data.start_date
    end_date = data.end_date
    state_usa = data.state_usa
    this.covidDataService.getCovidData(start_date, end_date, state_usa).subscribe(response => {
      this.api_response = response
      this.positive_cases = response['Positive']
      this.negative_cases = response['negative']
    });
    //data.positive_cases = this.api_response;
    //this.positive_cases = api_response['Positive']
    //this.negative_cases = api_response['negative']
    //data.positive_cases = this.positive_cases
  }
  
}

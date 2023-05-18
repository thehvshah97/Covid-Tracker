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
  isDivVisible: boolean = false;
  constructor(private covidDataService: GetDataService){ }

  ngOnInit(){ }

  onClickSubmit(data: any){
    var start_date = ''
    var end_date = ''
    var state_usa = ''
    start_date = data.start_date
    end_date = data.end_date
    state_usa = data.state_usa
    this.covidDataService.getCovidData(start_date, end_date, state_usa).subscribe(response => {
      console.log(response)
      this.positive_cases = response['positive_cases']
      this.negative_cases = response['negative_cases']
      this.isDivVisible = true
    });
  }
}

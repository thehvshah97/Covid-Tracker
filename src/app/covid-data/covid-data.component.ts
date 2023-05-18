import { Component, OnInit } from '@angular/core';
import { CovidChartComponent } from '../covid-chart/covid-chart.component';

import { GetDataService } from '../get-data.service';
import { DataSharingService } from '../data-sharing.service';

@Component({
  selector: 'app-covid-data',
  templateUrl: './covid-data.component.html',
  styleUrls: ['./covid-data.component.css']

})

export class CovidDataComponent implements OnInit {
  data: any[];
  states: string[] = ['AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'];
  selectedState = 'AZ';

  constructor(private covidDataService: GetDataService, private dataSharingService: DataSharingService) {
    this.data = []
  }

  ngOnInit() {
    this.getData(this.selectedState);
  }

  onStateChange() {
    this.getData(this.selectedState)
    this.dataSharingService.setSelectedState(this.selectedState);
  }

  getData(state: string) {
    this.covidDataService.getData(state).subscribe((response: any[]) => {
      this.data = response;
    });        
  }
}
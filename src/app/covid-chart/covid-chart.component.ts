import { Component, OnInit } from '@angular/core';
import { NgChartsModule } from 'ng2-charts';
import { Chart } from 'chart.js';

import { GetDataService } from '../get-data.service';

@Component({
  selector: 'app-covid-chart',
  templateUrl: './covid-chart.component.html',
  styleUrls: ['./covid-chart.component.css']
})

export class CovidChartComponent implements OnInit{
  data: any[] = []
  constructor(private covidDataService: GetDataService){
    this.data = []
  }

  ngOnInit(){

  }

  plotChart(){
    this.covidDataService.getData('az').subscribe(response => {
      this.data = response
    });
  }
}

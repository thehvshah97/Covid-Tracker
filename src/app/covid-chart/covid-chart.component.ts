import { Component, ViewChild, OnInit, OnDestroy } from '@angular/core';
import { Chart, ChartConfiguration, ChartEvent, ChartType } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { default as Annotation } from 'chartjs-plugin-annotation';

import { GetDataService } from '../get-data.service';
import { DataSharingService } from '../data-sharing.service';
import { Subscription } from 'rxjs';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-covid-chart',
  templateUrl: './covid-chart.component.html',
  styleUrls: [ './covid-chart.component.css' ]
})

export class CovidChartComponent implements OnInit {
  selectedState: string = 'az';
  private subscription: Subscription;
  data: number[] = [];
  dates: any[] = [];
  positive_cases: number[] = [];
  deaths: number[] = []
  public lineChartData: ChartConfiguration['data'] = {
    datasets: [
      {
        data: this.positive_cases,
        label: 'Positive Cases',
        backgroundColor: 'rgba(77,83,96,0.2)',
        borderColor: 'rgba(77,83,96,1)',
        pointBackgroundColor: 'rgba(77,83,96,1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(77,83,96,1)',
        fill: 'origin',
      },{
        data: this.deaths,
        label: 'Deaths',
        backgroundColor: 'rgba(255,0,0,0.3)',
        borderColor: 'red',
        pointBackgroundColor: 'rgba(148,159,177,1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(148,159,177,0.8)',
        fill: 'origin',
      }
    ],
    labels: this.dates
  };

  public lineChartOptions: ChartConfiguration['options'] = {
    elements: {
      line: {
        tension: 0.5
      }
    },
  };

  public lineChartType: ChartType = 'line';
  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;
  constructor(private covidDataService: GetDataService, private dataSharingService: DataSharingService) {
    Chart.register(Annotation)
    this.subscription = this.dataSharingService.selectedState$.subscribe(state => {
      this.selectedState = state;
      this.getData(state)
    });
  }

  ngOnInit(){ }

  getData(state: string) {
    this.covidDataService.getData(state).subscribe((response: any[]) => {
      response = response.slice(0, 7)
      response.forEach(item =>{
        const dateString = item.date.toString();
        const year = Number(dateString.slice(0, 4));
        const month = Number(dateString.slice(4, 6)) - 1; // Subtract 1 since months are zero-based
        const day = Number(dateString.slice(6, 8));
        const date = new Date(year, month, day);
        const formattedDate = date.toLocaleDateString();  
        this.dates.push(formattedDate)
        this.positive_cases.push(item.positive)
        this.deaths.push(item.death)
        console.log(item.date)
      })
      console.log(this.positive_cases)
      this.chart?.update(); 
    }); 
  }
}
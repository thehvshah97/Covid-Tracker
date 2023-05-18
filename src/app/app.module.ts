import { NgModule, importProvidersFrom } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { NgChartsModule } from 'ng2-charts';
import { FormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { CovidDataComponent } from './covid-data/covid-data.component';
import { CovidFormComponent } from './covid-form/covid-form.component';
import { CovidChartComponent } from './covid-chart/covid-chart.component';
import { DataSharingService } from './data-sharing.service';
import { GetDataService } from './get-data.service';

@NgModule({
  declarations: [
    AppComponent,
    CovidDataComponent,
    CovidFormComponent,
    CovidChartComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    NgChartsModule,
    FormsModule
  ],
  providers: [DataSharingService, GetDataService],
  bootstrap: [AppComponent]
})
export class AppModule { }

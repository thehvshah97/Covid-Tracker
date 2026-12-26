import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgChartsModule } from 'ng2-charts';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { ApiStatusComponent } from './shared/components/api-status/api-status.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { StateChartComponent } from './features/dashboard/components/state-chart/state-chart.component';
import { RangeExplorerComponent } from './features/range-explorer/range-explorer.component';
import { StatesDirectoryComponent } from './features/states-directory/states-directory.component';

@NgModule({
  declarations: [
    AppComponent,
    ApiStatusComponent,
    DashboardComponent,
    StateChartComponent,
    RangeExplorerComponent,
    StatesDirectoryComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    NgChartsModule,
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

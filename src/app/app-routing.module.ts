import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CovidFormComponent } from './covid-form/covid-form.component';
import { CovidDataComponent } from './covid-data/covid-data.component';
import { CovidChartComponent } from './covid-chart/covid-chart.component';

const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' }, // Default route
  { path: 'home', component: CovidDataComponent},
  { path: 'covid-form', component: CovidFormComponent},
  { path: 'covid-chart', component: CovidChartComponent}
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

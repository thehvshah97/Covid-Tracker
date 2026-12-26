import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { RangeExplorerComponent } from './features/range-explorer/range-explorer.component';
import { StatesDirectoryComponent } from './features/states-directory/states-directory.component';

const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'explorer', component: RangeExplorerComponent },
  { path: 'states', component: StatesDirectoryComponent },
  // Legacy route redirects
  { path: 'home', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'covid-chart', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'covid-form', redirectTo: '/explorer', pathMatch: 'full' },
  { path: '**', redirectTo: '/dashboard' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}

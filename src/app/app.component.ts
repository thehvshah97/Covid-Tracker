import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent {
  readonly title = 'COVID-19 Data Dashboard';
  archiveBannerDismissed = false;

  dismissBanner(): void {
    this.archiveBannerDismissed = true;
  }
}

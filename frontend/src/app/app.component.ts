import { Component } from '@angular/core';
import { DashboardComponent } from './features/dashboard/dashboard.component';

@Component({
  selector: 'wai-root',
  standalone: true,
  imports: [DashboardComponent],
  template: `<wai-dashboard />`,
})
export class AppComponent {}

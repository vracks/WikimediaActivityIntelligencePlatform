import { Component, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { WebSocketService } from '../../core/services/websocket.service';
import { LiveIndicatorComponent } from '../../shared/components/live-indicator/live-indicator.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { HeatmapComponent } from '../heatmap/heatmap.component';
import { EditRateComponent } from '../edit-rate/edit-rate.component';
import { EditorBreakdownComponent } from '../editor-breakdown/editor-breakdown.component';
import { TrendingComponent } from '../trending/trending.component';
import { BurstAlertsComponent } from '../burst-alerts/burst-alerts.component';
import { EditTimelineComponent } from '../edit-timeline/edit-timeline.component';

@Component({
  selector: 'wai-dashboard',
  standalone: true,
  imports: [
    LiveIndicatorComponent,
    StatCardComponent,
    HeatmapComponent,
    EditRateComponent,
    EditorBreakdownComponent,
    TrendingComponent,
    BurstAlertsComponent,
    EditTimelineComponent,
  ],
  template: `
    <div class="dashboard">
      <header class="header">
        <div class="header-left">
          <h1 class="header-title">Wikipedia Activity Intelligence</h1>
        </div>
        <div class="header-right">
          <div class="kpi-row">
            <wai-stat-card label="Events/min" [value]="totalRate" suffix="edits" format="1.0-0" />
            <wai-stat-card label="Total (1m)" [value]="totalEdits" />
          </div>
          <wai-live-indicator [connected]="isConnected" />
        </div>
      </header>

      <main class="grid">
        <section class="grid-map">
          <wai-heatmap />
        </section>
        <section class="grid-sidebar">
          <wai-edit-rate />
          <wai-editor-breakdown />
        </section>
        <section class="grid-trending">
          <wai-trending />
        </section>
        <section class="grid-bursts">
          <wai-burst-alerts />
        </section>
        <section class="grid-timeline">
          <wai-edit-timeline />
        </section>
      </main>
    </div>
  `,
  styles: [`
    .dashboard {
      min-height: 100vh;
      padding: 16px;
      max-width: 1600px;
      margin: 0 auto;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--border-color);
    }
    .header-title {
      font-size: 1.4rem;
      font-weight: 700;
      background: linear-gradient(90deg, var(--accent-blue), var(--accent-purple));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .header-right {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .kpi-row {
      display: flex;
      gap: 12px;
    }
    .grid {
      display: grid;
      grid-template-columns: 3fr 2fr;
      grid-template-rows: auto auto auto;
      gap: 16px;
      grid-template-areas:
        "map sidebar"
        "trending bursts"
        "timeline timeline";
    }
    .grid-map { grid-area: map; min-height: 420px; }
    .grid-sidebar {
      grid-area: sidebar;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .grid-trending { grid-area: trending; min-height: 300px; }
    .grid-bursts { grid-area: bursts; min-height: 300px; }
    .grid-timeline { grid-area: timeline; min-height: 200px; }

    @media (max-width: 1024px) {
      .grid {
        grid-template-columns: 1fr;
        grid-template-areas:
          "map"
          "sidebar"
          "trending"
          "bursts"
          "timeline";
      }
      .grid-sidebar {
        flex-direction: row;
      }
    }

    @media (max-width: 640px) {
      .header {
        flex-direction: column;
        gap: 12px;
        align-items: flex-start;
      }
      .grid-sidebar {
        flex-direction: column;
      }
    }
  `],
})
export class DashboardComponent implements OnDestroy {
  isConnected = false;
  totalRate = 0;
  totalEdits = 0;

  private subs: Subscription[] = [];

  constructor(private ws: WebSocketService) {
    this.subs.push(
      this.ws.isConnected().subscribe((c) => (this.isConnected = c)),
      this.ws.on<any>('metrics:update').subscribe((data) => {
        if (data?.editRate) {
          this.totalRate = data.editRate.totalRate || 0;
          this.totalEdits = data.editRate.totalEdits || 0;
        }
      }),
    );
  }

  ngOnDestroy(): void {
    this.subs.forEach((s) => s.unsubscribe());
  }
}

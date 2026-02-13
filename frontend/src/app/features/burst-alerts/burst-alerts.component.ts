import { Component, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { DecimalPipe, DatePipe } from '@angular/common';
import { WebSocketService } from '../../core/services/websocket.service';

interface BurstAlert {
  id: string;
  title: string;
  wiki: string;
  wikiLanguage: string;
  currentRate: number;
  baselineRate: number;
  multiplier: number;
  startedAt: number;
  editCount: number;
  url: string;
}

@Component({
  selector: 'wai-burst-alerts',
  standalone: true,
  imports: [DecimalPipe, DatePipe],
  template: `
    <div class="panel">
      <h3 class="panel-title">Burst Alerts</h3>
      <div class="alerts-container">
        @for (alert of alerts; track alert.id) {
          <div class="alert-card" [class.extreme]="alert.multiplier > 5">
            <div class="alert-header">
              <span class="alert-badge">{{ alert.multiplier | number:'1.1-1' }}x</span>
              <a [href]="alert.url" target="_blank" rel="noopener" class="alert-title">{{ alert.title }}</a>
            </div>
            <div class="alert-details">
              <span>{{ alert.currentRate | number:'1.0-0' }} edits/min</span>
              <span class="separator">|</span>
              <span>{{ alert.editCount }} edits</span>
              <span class="separator">|</span>
              <span>{{ alert.wikiLanguage }}</span>
            </div>
            <div class="alert-time">{{ alert.startedAt | date:'HH:mm:ss' }}</div>
          </div>
        } @empty {
          <div class="no-alerts">No active burst alerts</div>
        }
      </div>
    </div>
  `,
  styles: [`
    .panel {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 8px;
      padding: 16px;
      height: 100%;
      display: flex;
      flex-direction: column;
    }
    .panel-title {
      font-size: 0.85rem;
      color: var(--text-secondary);
      margin-bottom: 12px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .alerts-container {
      flex: 1;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .alert-card {
      background: rgba(210, 153, 34, 0.08);
      border: 1px solid rgba(210, 153, 34, 0.3);
      border-radius: 6px;
      padding: 10px 12px;
      animation: fadeIn 0.3s ease-out;
    }
    .alert-card.extreme {
      background: rgba(248, 81, 73, 0.08);
      border-color: rgba(248, 81, 73, 0.3);
    }
    .alert-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 4px;
    }
    .alert-badge {
      background: var(--accent-orange);
      color: #000;
      font-size: 0.7rem;
      font-weight: 700;
      padding: 2px 6px;
      border-radius: 4px;
      white-space: nowrap;
    }
    .extreme .alert-badge {
      background: var(--accent-red);
    }
    .alert-title {
      color: var(--text-primary);
      text-decoration: none;
      font-weight: 500;
      font-size: 0.85rem;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .alert-title:hover { text-decoration: underline; }
    .alert-details {
      font-size: 0.75rem;
      color: var(--text-secondary);
      display: flex;
      gap: 4px;
    }
    .separator { opacity: 0.4; }
    .alert-time {
      font-size: 0.7rem;
      color: var(--text-secondary);
      margin-top: 4px;
      opacity: 0.7;
    }
    .no-alerts {
      color: var(--text-secondary);
      text-align: center;
      padding: 32px;
      font-size: 0.85rem;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-4px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `],
})
export class BurstAlertsComponent implements OnDestroy {
  alerts: BurstAlert[] = [];
  private sub?: Subscription;

  constructor(private ws: WebSocketService) {
    this.sub = this.ws.on<any>('bursts:alert').subscribe((data) => {
      if (data?.alerts) {
        this.alerts = data.alerts;
      }
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}

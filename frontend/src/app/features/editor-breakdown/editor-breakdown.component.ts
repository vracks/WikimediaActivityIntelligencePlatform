import { Component, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { NgxEchartsDirective } from 'ngx-echarts';
import { WebSocketService } from '../../core/services/websocket.service';
import type { EChartsOption } from 'echarts';

@Component({
  selector: 'wai-editor-breakdown',
  standalone: true,
  imports: [NgxEchartsDirective],
  template: `
    <div class="panel">
      <h3 class="panel-title">Editor Types</h3>
      <div echarts [options]="chartOptions" [merge]="chartMerge" class="chart"></div>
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
    .chart {
      flex: 1;
      min-height: 200px;
    }
  `],
})
export class EditorBreakdownComponent implements OnDestroy {
  private sub?: Subscription;

  chartOptions: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)',
    },
    legend: {
      bottom: 0,
      textStyle: { color: '#8b949e', fontSize: 11 },
    },
    series: [{
      type: 'pie',
      radius: ['45%', '70%'],
      center: ['50%', '45%'],
      avoidLabelOverlap: true,
      itemStyle: { borderRadius: 6, borderColor: '#1c2128', borderWidth: 2 },
      label: { show: false },
      emphasis: {
        label: { show: true, fontSize: 14, fontWeight: 'bold', color: '#e6edf3' },
      },
      data: [],
      color: ['#58a6ff', '#3fb950', '#d29922'],
    }],
    backgroundColor: 'transparent',
  };

  chartMerge: EChartsOption = {};

  constructor(private ws: WebSocketService) {
    this.sub = this.ws.on<any>('metrics:update').subscribe((data) => {
      if (!data?.editorTypes) return;
      const et = data.editorTypes;
      this.chartMerge = {
        series: [{
          data: [
            { value: et.anonymous, name: 'Anonymous' },
            { value: et.registered, name: 'Registered' },
            { value: et.bot, name: 'Bot' },
          ],
        }],
      };
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}

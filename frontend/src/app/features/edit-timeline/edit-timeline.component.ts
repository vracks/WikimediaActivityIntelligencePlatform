import { Component, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { NgxEchartsDirective } from 'ngx-echarts';
import { WebSocketService } from '../../core/services/websocket.service';
import type { EChartsOption } from 'echarts';

@Component({
  selector: 'wai-edit-timeline',
  standalone: true,
  imports: [NgxEchartsDirective],
  template: `
    <div class="panel">
      <h3 class="panel-title">Edit Rate Timeline</h3>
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
      min-height: 160px;
    }
  `],
})
export class EditTimelineComponent implements OnDestroy {
  private sub?: Subscription;
  private timeData: string[] = [];
  private rateData: number[] = [];
  private maxPoints = 60;

  chartOptions: EChartsOption = {
    tooltip: { trigger: 'axis' },
    grid: { left: 50, right: 16, top: 8, bottom: 24 },
    xAxis: {
      type: 'category',
      data: [],
      axisLabel: { color: '#8b949e', fontSize: 10 },
      axisLine: { lineStyle: { color: '#30363d' } },
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#8b949e', fontSize: 10 },
      splitLine: { lineStyle: { color: '#30363d' } },
    },
    series: [{
      type: 'line',
      data: [],
      smooth: true,
      symbol: 'none',
      lineStyle: { width: 2, color: '#58a6ff' },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(88,166,255,0.3)' },
            { offset: 1, color: 'rgba(88,166,255,0.02)' },
          ],
        },
      },
    }],
    backgroundColor: 'transparent',
  };

  chartMerge: EChartsOption = {};

  constructor(private ws: WebSocketService) {
    this.sub = this.ws.on<any>('metrics:update').subscribe((data) => {
      if (!data?.editRate?.totalRate) return;

      const now = new Date();
      const timeLabel = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;

      this.timeData.push(timeLabel);
      this.rateData.push(Math.round(data.editRate.totalRate));

      if (this.timeData.length > this.maxPoints) {
        this.timeData.shift();
        this.rateData.shift();
      }

      this.chartMerge = {
        xAxis: { data: [...this.timeData] },
        series: [{ data: [...this.rateData] }],
      };
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}

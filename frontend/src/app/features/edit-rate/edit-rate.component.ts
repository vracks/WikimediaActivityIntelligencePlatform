import { Component, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { NgxEchartsDirective } from 'ngx-echarts';
import { WebSocketService } from '../../core/services/websocket.service';
import type { EChartsOption } from 'echarts';

@Component({
  selector: 'wai-edit-rate',
  standalone: true,
  imports: [NgxEchartsDirective],
  template: `
    <div class="panel">
      <h3 class="panel-title">Edit Rate by Country</h3>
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
export class EditRateComponent implements OnDestroy {
  private sub?: Subscription;

  chartOptions: EChartsOption = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 80, right: 16, top: 8, bottom: 24 },
    xAxis: {
      type: 'value',
      axisLabel: { color: '#8b949e', fontSize: 10 },
      splitLine: { lineStyle: { color: '#30363d' } },
    },
    yAxis: {
      type: 'category',
      data: [],
      axisLabel: { color: '#8b949e', fontSize: 10 },
      axisLine: { lineStyle: { color: '#30363d' } },
    },
    series: [{
      type: 'bar',
      data: [],
      itemStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 1, y2: 0,
          colorStops: [
            { offset: 0, color: '#58a6ff' },
            { offset: 1, color: '#bc8cff' },
          ],
        },
        borderRadius: [0, 4, 4, 0],
      },
      barWidth: '60%',
    }],
    backgroundColor: 'transparent',
  };

  chartMerge: EChartsOption = {};

  constructor(private ws: WebSocketService) {
    this.sub = this.ws.on<any>('metrics:update').subscribe((data) => {
      if (!data?.editRate?.byCountry) return;
      const countries = data.editRate.byCountry.slice(0, 10).reverse();
      this.chartMerge = {
        yAxis: { data: countries.map((c: any) => c.key) },
        series: [{ data: countries.map((c: any) => c.count) }],
      };
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}

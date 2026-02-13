import { Component, Input } from '@angular/core';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'wai-stat-card',
  standalone: true,
  imports: [DecimalPipe],
  template: `
    <div class="stat-card">
      <div class="stat-label">{{ label }}</div>
      <div class="stat-value">{{ value | number: format }}</div>
      @if (suffix) {
        <div class="stat-suffix">{{ suffix }}</div>
      }
    </div>
  `,
  styles: [`
    .stat-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 8px;
      padding: 16px;
      text-align: center;
    }
    .stat-label {
      font-size: 0.75rem;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 4px;
    }
    .stat-value {
      font-size: 1.75rem;
      font-weight: 700;
      color: var(--accent-blue);
    }
    .stat-suffix {
      font-size: 0.75rem;
      color: var(--text-secondary);
      margin-top: 2px;
    }
  `],
})
export class StatCardComponent {
  @Input() label = '';
  @Input() value: number = 0;
  @Input() suffix = '';
  @Input() format = '1.0-0';
}

import { Component, Input } from '@angular/core';

@Component({
  selector: 'wai-live-indicator',
  standalone: true,
  template: `
    <div class="live-indicator" [class.connected]="connected">
      <span class="dot"></span>
      <span class="text">{{ connected ? 'LIVE' : 'OFFLINE' }}</span>
    </div>
  `,
  styles: [`
    .live-indicator {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 12px;
      border-radius: 16px;
      background: rgba(248, 81, 73, 0.15);
      border: 1px solid rgba(248, 81, 73, 0.3);
    }
    .live-indicator.connected {
      background: rgba(63, 185, 80, 0.15);
      border-color: rgba(63, 185, 80, 0.3);
    }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--accent-red);
    }
    .connected .dot {
      background: var(--accent-green);
      animation: pulse 2s ease-in-out infinite;
    }
    .text {
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      color: var(--accent-red);
    }
    .connected .text {
      color: var(--accent-green);
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.4; }
    }
  `],
})
export class LiveIndicatorComponent {
  @Input() connected = false;
}

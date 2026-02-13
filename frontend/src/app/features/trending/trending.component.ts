import { Component, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { DecimalPipe } from '@angular/common';
import { WebSocketService } from '../../core/services/websocket.service';

interface TrendingArticle {
  title: string;
  wiki: string;
  wikiLanguage: string;
  edits1m: number;
  edits5m: number;
  score: number;
  url: string;
}

@Component({
  selector: 'wai-trending',
  standalone: true,
  imports: [DecimalPipe],
  template: `
    <div class="panel">
      <h3 class="panel-title">Trending Articles</h3>
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Article</th>
              <th>Lang</th>
              <th>1m</th>
              <th>5m</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            @for (article of articles; track article.title; let i = $index) {
              <tr>
                <td class="rank">{{ i + 1 }}</td>
                <td class="title">
                  <a [href]="article.url" target="_blank" rel="noopener">{{ article.title }}</a>
                </td>
                <td class="lang">{{ article.wikiLanguage }}</td>
                <td class="edits">{{ article.edits1m }}</td>
                <td class="edits">{{ article.edits5m }}</td>
                <td class="score" [class.hot]="article.score > 3">
                  {{ article.score | number:'1.1-1' }}
                </td>
              </tr>
            }
          </tbody>
        </table>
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
    .table-container {
      flex: 1;
      overflow-y: auto;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.8rem;
    }
    th {
      text-align: left;
      color: var(--text-secondary);
      font-weight: 600;
      padding: 6px 8px;
      border-bottom: 1px solid var(--border-color);
      position: sticky;
      top: 0;
      background: var(--bg-card);
    }
    td {
      padding: 6px 8px;
      border-bottom: 1px solid rgba(48, 54, 61, 0.5);
    }
    .rank {
      color: var(--text-secondary);
      width: 30px;
    }
    .title a {
      color: var(--accent-blue);
      text-decoration: none;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 200px;
      display: inline-block;
    }
    .title a:hover { text-decoration: underline; }
    .lang {
      color: var(--text-secondary);
      width: 40px;
    }
    .edits {
      width: 40px;
      text-align: right;
    }
    .score {
      width: 50px;
      text-align: right;
      font-weight: 600;
    }
    .score.hot {
      color: var(--accent-red);
    }
  `],
})
export class TrendingComponent implements OnDestroy {
  articles: TrendingArticle[] = [];
  private sub?: Subscription;

  constructor(private ws: WebSocketService) {
    this.sub = this.ws.on<any>('trending:update').subscribe((data) => {
      if (data?.articles) {
        this.articles = data.articles.slice(0, 20);
      }
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}

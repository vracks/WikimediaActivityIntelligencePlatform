import {
  Component,
  OnDestroy,
  ElementRef,
  ViewChild,
  AfterViewInit,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { WebSocketService } from '../../core/services/websocket.service';
import maplibregl from 'maplibre-gl';

@Component({
  selector: 'wai-heatmap',
  standalone: true,
  template: `
    <div class="heatmap-container">
      <div #mapContainer class="map"></div>
    </div>
  `,
  styles: [`
    .heatmap-container {
      width: 100%;
      height: 100%;
      min-height: 400px;
      border-radius: 8px;
      overflow: hidden;
      border: 1px solid var(--border-color);
    }
    .map {
      width: 100%;
      height: 100%;
    }
  `],
})
export class HeatmapComponent implements AfterViewInit, OnDestroy {
  @ViewChild('mapContainer', { static: true }) mapContainer!: ElementRef;
  private map!: maplibregl.Map;
  private sub?: Subscription;

  constructor(private ws: WebSocketService) {}

  ngAfterViewInit(): void {
    this.map = new maplibregl.Map({
      container: this.mapContainer.nativeElement,
      style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
      center: [10, 30],
      zoom: 1.5,
      attributionControl: false,
    });

    this.map.on('load', () => {
      this.map.addSource('edits', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });

      this.map.addLayer({
        id: 'edits-heat',
        type: 'heatmap',
        source: 'edits',
        paint: {
          'heatmap-weight': ['get', 'weight'],
          'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 0, 1, 9, 3],
          'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 0, 8, 9, 30],
          'heatmap-color': [
            'interpolate', ['linear'], ['heatmap-density'],
            0, 'rgba(0,0,0,0)',
            0.1, 'rgba(33,102,172,0.6)',
            0.3, 'rgb(103,169,207)',
            0.5, 'rgb(209,229,240)',
            0.7, 'rgb(253,219,199)',
            0.85, 'rgb(239,138,98)',
            1, 'rgb(178,24,43)',
          ],
          'heatmap-opacity': 0.8,
        },
      });

      this.subscribeToUpdates();
    });
  }

  private subscribeToUpdates(): void {
    this.sub = this.ws.on<any>('geo:update').subscribe((data) => {
      if (!data?.points) return;

      const features = data.points.map((p: any) => ({
        type: 'Feature' as const,
        geometry: {
          type: 'Point' as const,
          coordinates: [p.location.lng, p.location.lat],
        },
        properties: { weight: p.weight || 1 },
      }));

      const source = this.map.getSource('edits') as maplibregl.GeoJSONSource;
      if (source) {
        source.setData({ type: 'FeatureCollection', features });
      }
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    this.map?.remove();
  }
}

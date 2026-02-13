import { Injectable, OnDestroy } from '@angular/core';
import { Observable, Subject, shareReplay } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class WebSocketService implements OnDestroy {
  private socket: Socket;
  private connected$ = new Subject<boolean>();

  constructor() {
    this.socket = io(environment.backendUrl, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: Infinity,
    });

    this.socket.on('connect', () => {
      console.log('[WebSocket] Connected');
      this.connected$.next(true);
    });

    this.socket.on('disconnect', () => {
      console.log('[WebSocket] Disconnected');
      this.connected$.next(false);
    });
  }

  isConnected(): Observable<boolean> {
    return this.connected$.asObservable();
  }

  on<T>(event: string): Observable<T> {
    return new Observable<T>((subscriber) => {
      this.socket.on(event, (data: T) => {
        subscriber.next(data);
      });
      return () => {
        this.socket.off(event);
      };
    }).pipe(shareReplay(1));
  }

  ngOnDestroy(): void {
    this.socket.disconnect();
  }
}

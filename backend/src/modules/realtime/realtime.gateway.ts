import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: '/',
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private connectedClients = 0;

  handleConnection(client: Socket) {
    this.connectedClients++;
    console.log(`[WebSocket] Client connected (${this.connectedClients} total)`);
  }

  handleDisconnect(client: Socket) {
    this.connectedClients--;
    console.log(`[WebSocket] Client disconnected (${this.connectedClients} total)`);
  }

  emitMetrics(data: any) {
    this.server?.emit('metrics:update', data);
  }

  emitTrending(data: any) {
    this.server?.emit('trending:update', data);
  }

  emitGeo(data: any) {
    this.server?.emit('geo:update', data);
  }

  emitBurst(data: any) {
    this.server?.emit('bursts:alert', data);
  }

  getConnectedClients(): number {
    return this.connectedClients;
  }
}

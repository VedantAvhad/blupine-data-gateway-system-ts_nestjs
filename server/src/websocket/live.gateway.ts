import {
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class LiveGateway {
  @WebSocketServer()
  server!: Server;

  emitLiveData(payload: Record<string, unknown>): void {
    this.server.emit('live-data', payload);
  }

  emitAlarm(payload: Record<string, unknown>): void {
    this.server.emit('alarm', payload);
  }
}

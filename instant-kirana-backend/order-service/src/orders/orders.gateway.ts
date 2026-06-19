import {
  WebSocketGateway, WebSocketServer,
  OnGatewayConnection, OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';

@WebSocketGateway({ cors: { origin: '*' } })
export class OrdersGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;

  constructor(private jwtService: JwtService) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth.token || client.handshake.query.token as string;
      const payload = this.jwtService.verify(token);

      if (payload.role === 'delivery_boy') {
        // Delivery partners join their own room for assignment pushes
        client.data.deliveryBoyId = payload.sub;
        client.join(`db:${payload.sub}`);
        console.log(`Delivery boy ${payload.sub} connected`);
        return;
      }

      // Store owners: storeId from new tokens, query fallback for old ones
      const storeId = payload.storeId || (client.handshake.query.storeId as string);
      client.data.storeId = storeId;
      client.join(`store:${storeId}`);
      console.log(`Store ${storeId} connected`);
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    console.log(`Client ${client.id} disconnected`);
  }

  /**
   * Realtime is best-effort and must NEVER break an HTTP request. The socket
   * server can be momentarily undefined (cold start) or throw; if that bubbled
   * up into createOrder()/accept()/etc the order would be saved but the caller
   * would get a 500. Swallow any emit failure here.
   */
  private safeEmit(room: string, event: string, payload: any) {
    try {
      if (!this.server) return;
      this.server.to(room).emit(event, payload);
    } catch (e) {
      console.warn(`[gateway] emit ${event} → ${room} failed:`, (e as Error)?.message);
    }
  }

  emitNewOrder(storeId: string, order: any) {
    this.safeEmit(`store:${storeId}`, 'order:new', order);
  }

  emitOrderUpdate(storeId: string, orderId: string, status: string) {
    this.safeEmit(`store:${storeId}`, 'order:updated', { orderId, status });
  }

  /** Push a newly assigned order straight to the delivery boy's phone. */
  emitDeliveryAssigned(deliveryBoyId: string, order: any) {
    this.safeEmit(`db:${deliveryBoyId}`, 'delivery:assigned', order);
  }
}

import { 
  WebSocketGateway, 
  WebSocketServer, 
  OnGatewayConnection, 
  OnGatewayDisconnect,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket
} from '@nestjs/websockets';
import { Server } from 'ws';
import WebSocket from 'ws';
import * as admin from 'firebase-admin';

@WebSocketGateway()
export class StockGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;
  
  private polygonWs: WebSocket | null = null;
  private clients: Map<any, { userId: string; subscriptions: Set<string> }> = new Map();
  
  async handleConnection(client: any): Promise<void> {
    try {
      // Extract token from query params
      const url = new URL(client.url, `http://localhost`);
      const token = url.searchParams.get('token');
      
      if (!token) {
        client.close(1008, 'No token provided');
        return;
      }
      
      // Verify Firebase token
      const decodedToken = await admin.auth().verifyIdToken(token);
      
      // Store client info
      this.clients.set(client, {
        userId: decodedToken.uid,
        subscriptions: new Set()
      });
      
      console.log(`Client connected: ${decodedToken.uid}`);
      
      // Connect to Polygon WebSocket if not connected
      if (!this.polygonWs || this.polygonWs.readyState !== WebSocket.OPEN) {
        this.connectToPolygon();
      }
    } catch (error) {
      console.error('WebSocket connection error:', error);
      client.close(1008, 'Authentication failed');
    }
  }
  
  handleDisconnect(client: any): void {
    const clientInfo = this.clients.get(client);
    if (clientInfo) {
      console.log(`Client disconnected: ${clientInfo.userId}`);
      this.clients.delete(client);
      
      // If no more clients, close Polygon connection
      if (this.clients.size === 0 && this.polygonWs) {
        this.polygonWs.close();
        this.polygonWs = null;
      }
    }
  }
  
  @SubscribeMessage('subscribe')
  handleSubscribe(
    @MessageBody() data: { action: string; ticker: string },
    @ConnectedSocket() client: any
  ): void {
    const clientInfo = this.clients.get(client);
    if (!clientInfo) return;
    
    const ticker = data.ticker.toUpperCase();
    clientInfo.subscriptions.add(ticker);
    
    // Subscribe to ticker on Polygon
    if (this.polygonWs && this.polygonWs.readyState === WebSocket.OPEN) {
      this.polygonWs.send(JSON.stringify({
        action: 'subscribe',
        params: `T.${ticker}`
      }));
      
      console.log(`Subscribed to ticker: ${ticker}`);
    }
  }
  
  private connectToPolygon(): void {
    try {
      // Connect to Polygon WebSocket
      this.polygonWs = new WebSocket(
        `wss://socket.polygon.io/stocks?apikey=${process.env.POLYGON_API_KEY}`
      );
      
      this.polygonWs.on('open', () => {
        console.log('Connected to Polygon WebSocket');
        
        // Authenticate
        if (this.polygonWs) {
          this.polygonWs.send(JSON.stringify({
            action: 'auth',
            params: process.env.POLYGON_API_KEY
          }));
        }
      });
      
      this.polygonWs.on('message', (data: WebSocket.Data) => {
        try {
          const messages = JSON.parse(data.toString());
          
          // Handle array of messages
          if (Array.isArray(messages)) {
            messages.forEach(msg => this.handlePolygonMessage(msg));
          } else {
            this.handlePolygonMessage(messages);
          }
        } catch (error) {
          console.error('Polygon message parse error:', error);
        }
      });
      
      this.polygonWs.on('error', (error) => {
        console.error('Polygon WebSocket error:', error);
      });
      
      this.polygonWs.on('close', () => {
        console.log('Polygon WebSocket closed');
        this.polygonWs = null;
      });
    } catch (error) {
      console.error('Failed to connect to Polygon:', error);
    }
  }
  
  private handlePolygonMessage(message: any): void {
    // Handle different message types from Polygon
    if (message.ev === 'T') {
      // Trade message
      const ticker = message.sym;
      const price = message.p;
      const size = message.s;
      const timestamp = message.t;
      
      // Send to subscribed clients
      this.clients.forEach((clientInfo, client) => {
        if (clientInfo.subscriptions.has(ticker)) {
          const update = {
            type: 'price_update',
            ticker: ticker,
            price: price,
            volume: size,
            timestamp: new Date(timestamp).toISOString(),
            change: 0, // You'd calculate this based on previous price
          };
          
          client.send(JSON.stringify(update));
        }
      });
    } else if (message.status) {
      console.log('Polygon status:', message.status, message.message);
    }
  }
}
/**
 * WebSocket client wrapper for multiplayer rooms.
 */
import type { ClientMessage, ServerMessage } from './protocol';
import type { SimConfig, SimSnapshot } from '../simulation/config';

export type ConnectionState = 'disconnected' | 'connecting' | 'connected';

export class MultiplayerClient {
  private ws: WebSocket | null = null;
  private url: string;
  private listeners: Map<string, Set<(msg: ServerMessage) => void>> = new Map();
  state: ConnectionState = 'disconnected';
  isHost = false;
  roomId: string | null = null;

  constructor(url: string) {
    this.url = url;
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.state = 'connecting';
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        this.state = 'connected';
        resolve();
      };

      this.ws.onerror = () => {
        this.state = 'disconnected';
        reject(new Error('WebSocket connection failed'));
      };

      this.ws.onclose = () => {
        this.state = 'disconnected';
        this.emit({ type: 'ROOM_ERROR', message: 'Connection closed' });
      };

      this.ws.onmessage = (event) => {
        try {
          const msg: ServerMessage = JSON.parse(event.data);
          if (msg.type === 'ROOM_JOINED') {
            this.isHost = msg.isHost;
            this.roomId = msg.roomId;
          }
          this.emit(msg);
        } catch {
          // ignore malformed messages
        }
      };
    });
  }

  send(msg: ClientMessage): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg));
    }
  }

  createRoom(config: SimConfig): void {
    this.send({ type: 'CREATE_ROOM', config });
  }

  joinRoom(roomId: string): void {
    this.send({ type: 'JOIN_ROOM', roomId });
  }

  sendSnapshot(snapshot: SimSnapshot): void {
    this.send({ type: 'STATE_UPDATE', snapshot });
  }

  requestConfigChange(changes: Partial<SimConfig>): void {
    this.send({ type: 'CONFIG_REQUEST', changes });
  }

  on(type: string, cb: (msg: ServerMessage) => void): () => void {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, new Set());
    }
    this.listeners.get(type)!.add(cb);
    return () => this.listeners.get(type)?.delete(cb);
  }

  onAny(cb: (msg: ServerMessage) => void): () => void {
    return this.on('*', cb);
  }

  private emit(msg: ServerMessage): void {
    this.listeners.get(msg.type)?.forEach(cb => cb(msg));
    this.listeners.get('*')?.forEach(cb => cb(msg));
  }

  disconnect(): void {
    this.ws?.close();
    this.ws = null;
    this.state = 'disconnected';
    this.isHost = false;
    this.roomId = null;
  }
}

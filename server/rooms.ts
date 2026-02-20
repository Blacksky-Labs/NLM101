/**
 * Server-side room management for the WebSocket relay.
 */
import type { WebSocket } from 'ws';

interface Room {
  id: string;
  hostWs: WebSocket;
  hostId: string;
  viewers: Map<string, WebSocket>;
  config: any;
  lastActivity: number;
  createdAt: number;
}

export class RoomManager {
  private rooms = new Map<string, Room>();
  private wsToRoom = new Map<WebSocket, string>();
  private wsToId = new Map<WebSocket, string>();
  private idCounter = 0;

  private getClientId(ws: WebSocket): string {
    let id = this.wsToId.get(ws);
    if (!id) {
      id = `C-${++this.idCounter}`;
      this.wsToId.set(ws, id);
    }
    return id;
  }

  createRoom(ws: WebSocket, config: any): string {
    const roomId = this.generateRoomId();
    const clientId = this.getClientId(ws);

    const room: Room = {
      id: roomId,
      hostWs: ws,
      hostId: clientId,
      viewers: new Map(),
      config,
      lastActivity: Date.now(),
      createdAt: Date.now(),
    };

    this.rooms.set(roomId, room);
    this.wsToRoom.set(ws, roomId);

    this.sendTo(ws, {
      type: 'ROOM_CREATED',
      roomId,
    });
    this.sendTo(ws, {
      type: 'ROOM_JOINED',
      roomId,
      isHost: true,
      config,
    });

    return roomId;
  }

  joinRoom(ws: WebSocket, roomId: string): boolean {
    const room = this.rooms.get(roomId);
    if (!room) {
      this.sendTo(ws, { type: 'ROOM_ERROR', message: `Room ${roomId} not found` });
      return false;
    }

    const clientId = this.getClientId(ws);
    room.viewers.set(clientId, ws);
    this.wsToRoom.set(ws, roomId);
    room.lastActivity = Date.now();

    this.sendTo(ws, {
      type: 'ROOM_JOINED',
      roomId,
      isHost: false,
      config: room.config,
    });

    // Notify everyone
    const viewerCount = room.viewers.size;
    this.broadcastToRoom(room, {
      type: 'PEER_JOINED',
      peerId: clientId,
      viewers: viewerCount,
    });

    return true;
  }

  handleStateUpdate(ws: WebSocket, snapshot: any): void {
    const roomId = this.wsToRoom.get(ws);
    if (!roomId) return;

    const room = this.rooms.get(roomId);
    if (!room || room.hostWs !== ws) return;

    room.lastActivity = Date.now();

    // Relay to all viewers
    const msg = JSON.stringify({ type: 'STATE_UPDATE', snapshot });
    for (const viewerWs of room.viewers.values()) {
      if (viewerWs.readyState === 1) { // OPEN
        viewerWs.send(msg);
      }
    }
  }

  handleConfigRequest(ws: WebSocket, changes: any): void {
    const roomId = this.wsToRoom.get(ws);
    if (!roomId) return;

    const room = this.rooms.get(roomId);
    if (!room) return;

    const clientId = this.getClientId(ws);

    // Forward config request to host
    if (room.hostWs.readyState === 1) {
      this.sendTo(room.hostWs, {
        type: 'CONFIG_REQUEST',
        changes,
        from: clientId,
      });
    }
  }

  handleDisconnect(ws: WebSocket): void {
    const roomId = this.wsToRoom.get(ws);
    if (!roomId) return;

    const room = this.rooms.get(roomId);
    if (!room) return;

    const clientId = this.getClientId(ws);

    if (room.hostWs === ws) {
      // Host disconnected — close room
      for (const viewerWs of room.viewers.values()) {
        this.sendTo(viewerWs, { type: 'ROOM_ERROR', message: 'Host disconnected' });
        this.wsToRoom.delete(viewerWs);
      }
      this.rooms.delete(roomId);
    } else {
      // Viewer disconnected
      room.viewers.delete(clientId);
      this.broadcastToRoom(room, {
        type: 'PEER_LEFT',
        peerId: clientId,
        viewers: room.viewers.size,
      });
    }

    this.wsToRoom.delete(ws);
    this.wsToId.delete(ws);
  }

  cleanupStale(maxInactiveMs = 10 * 60 * 1000): void {
    const now = Date.now();
    for (const [id, room] of this.rooms) {
      if (now - room.lastActivity > maxInactiveMs) {
        for (const viewerWs of room.viewers.values()) {
          this.sendTo(viewerWs, { type: 'ROOM_ERROR', message: 'Room expired due to inactivity' });
          this.wsToRoom.delete(viewerWs);
        }
        this.wsToRoom.delete(room.hostWs);
        this.rooms.delete(id);
      }
    }
  }

  listRooms(): { id: string; viewers: number; createdAt: number }[] {
    return Array.from(this.rooms.values()).map(r => ({
      id: r.id,
      viewers: r.viewers.size,
      createdAt: r.createdAt,
    }));
  }

  private broadcastToRoom(room: Room, msg: any): void {
    const data = JSON.stringify(msg);
    if (room.hostWs.readyState === 1) room.hostWs.send(data);
    for (const ws of room.viewers.values()) {
      if (ws.readyState === 1) ws.send(data);
    }
  }

  private sendTo(ws: WebSocket, msg: any): void {
    if (ws.readyState === 1) {
      ws.send(JSON.stringify(msg));
    }
  }

  private generateRoomId(): string {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  }
}

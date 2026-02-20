/**
 * Lightweight WebSocket relay server for SlimeHive multiplayer.
 *
 * Run: npx tsx server/index.ts
 * Or:  npm run server
 */
import { WebSocketServer } from 'ws';
import { RoomManager } from './rooms';

const PORT = Number(process.env.PORT) || 8080;

const wss = new WebSocketServer({ port: PORT });
const rooms = new RoomManager();

console.log(`SlimeHive WebSocket relay server running on port ${PORT}`);

wss.on('connection', (ws) => {
  console.log('Client connected');

  ws.on('message', (raw) => {
    try {
      const msg = JSON.parse(raw.toString());

      switch (msg.type) {
        case 'CREATE_ROOM':
          rooms.createRoom(ws, msg.config);
          break;

        case 'JOIN_ROOM':
          rooms.joinRoom(ws, msg.roomId);
          break;

        case 'STATE_UPDATE':
          rooms.handleStateUpdate(ws, msg.snapshot);
          break;

        case 'CONFIG_REQUEST':
          rooms.handleConfigRequest(ws, msg.changes);
          break;

        case 'LEAVE_ROOM':
          rooms.handleDisconnect(ws);
          break;

        default:
          console.log('Unknown message type:', msg.type);
      }
    } catch (e) {
      console.error('Message parse error:', e);
    }
  });

  ws.on('close', () => {
    rooms.handleDisconnect(ws);
    console.log('Client disconnected');
  });

  ws.on('error', (err) => {
    console.error('WebSocket error:', err.message);
    rooms.handleDisconnect(ws);
  });
});

// Cleanup stale rooms every 5 minutes
setInterval(() => {
  rooms.cleanupStale();
}, 5 * 60 * 1000);

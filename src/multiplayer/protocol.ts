/**
 * WebSocket message protocol for multiplayer rooms.
 */
import type { SimConfig, SimSnapshot } from '../simulation/config';

// Client -> Server
export type ClientMessage =
  | { type: 'CREATE_ROOM'; config: SimConfig }
  | { type: 'JOIN_ROOM'; roomId: string }
  | { type: 'LEAVE_ROOM' }
  | { type: 'STATE_UPDATE'; snapshot: SimSnapshot }
  | { type: 'CONFIG_REQUEST'; changes: Partial<SimConfig> };

// Server -> Client
export type ServerMessage =
  | { type: 'ROOM_CREATED'; roomId: string }
  | { type: 'ROOM_JOINED'; roomId: string; isHost: boolean; config: SimConfig }
  | { type: 'ROOM_ERROR'; message: string }
  | { type: 'STATE_UPDATE'; snapshot: SimSnapshot }
  | { type: 'CONFIG_REQUEST'; changes: Partial<SimConfig>; from: string }
  | { type: 'CONFIG_APPLIED'; config: SimConfig }
  | { type: 'ROOM_INFO'; viewers: number; host: string }
  | { type: 'PEER_JOINED'; peerId: string; viewers: number }
  | { type: 'PEER_LEFT'; peerId: string; viewers: number };

/**
 * Room management helpers for the client side.
 */
import { MultiplayerClient } from './client';
import type { SimConfig, SimSnapshot } from '../simulation/config';

export interface RoomState {
  roomId: string;
  isHost: boolean;
  viewers: number;
  config: SimConfig;
  lastSnapshot: SimSnapshot | null;
}

export function createRoomManager(client: MultiplayerClient) {
  const state: RoomState = {
    roomId: '',
    isHost: false,
    viewers: 0,
    config: {} as SimConfig,
    lastSnapshot: null,
  };

  client.on('ROOM_JOINED', (msg: any) => {
    state.roomId = msg.roomId;
    state.isHost = msg.isHost;
    state.config = msg.config;
  });

  client.on('STATE_UPDATE', (msg: any) => {
    state.lastSnapshot = msg.snapshot;
  });

  client.on('ROOM_INFO', (msg: any) => {
    state.viewers = msg.viewers;
  });

  client.on('PEER_JOINED', (msg: any) => {
    state.viewers = msg.viewers;
  });

  client.on('PEER_LEFT', (msg: any) => {
    state.viewers = msg.viewers;
  });

  return state;
}

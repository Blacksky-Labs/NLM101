import type { SimConfig, SimSnapshot, Checkpoint } from '../simulation/config';

export interface SimulationMeta {
  id: string;
  name: string;
  timestamp: number;
  thumbnail: string;
  description?: string;
  tags?: string[];
  stats: {
    tick: number;
    droneCount: number;
    queenFood: number;
    tripsCompleted: number;
    gridSize: number;
    mode: string;
    deadDroneCount: number;
  };
  config: SimConfig;
  visibility: 'public' | 'private';
}

export interface SavedSimulation extends SimulationMeta {
  snapshot: SimSnapshot;
  checkpoints?: Checkpoint[];
  checkpointCount?: number;
}

const DB_NAME = 'slimehive-gallery';
const DB_VERSION = 2;
const STORE_NAME = 'simulations';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      let store: IDBObjectStore;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      } else {
        store = req.transaction!.objectStore(STORE_NAME);
      }
      if (!store.indexNames.contains('tags')) {
        store.createIndex('tags', 'tags', { multiEntry: true });
      }
      if (!store.indexNames.contains('timestamp')) {
        store.createIndex('timestamp', 'timestamp');
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDB().then(db => new Promise<T>((resolve, reject) => {
    const store = db.transaction(STORE_NAME, mode).objectStore(STORE_NAME);
    const req = fn(store);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }));
}

export async function saveSim(data: SavedSimulation): Promise<string> {
  await tx('readwrite', store => store.put(data));
  return data.id;
}

export async function listSims(): Promise<SimulationMeta[]> {
  const all = await tx<SavedSimulation[]>('readonly', store => store.getAll());
  return all
    .map(({ snapshot: _, checkpoints: _c, ...meta }) => meta)
    .sort((a, b) => b.timestamp - a.timestamp);
}

export async function getSim(id: string): Promise<SavedSimulation | undefined> {
  return tx('readonly', store => store.get(id));
}

export async function deleteSim(id: string): Promise<void> {
  await tx('readwrite', store => store.delete(id));
}

export type SimUpdateFields = Partial<Pick<SimulationMeta, 'name' | 'description' | 'tags' | 'thumbnail' | 'visibility'>>;

export interface SimOverwriteFields {
  snapshot: SimSnapshot;
  config: SimConfig;
  checkpoints?: Checkpoint[];
  thumbnail: string;
}

export async function overwriteSim(id: string, fields: SimOverwriteFields & SimUpdateFields): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const txn = db.transaction(STORE_NAME, 'readwrite');
    const store = txn.objectStore(STORE_NAME);
    const getReq = store.get(id);
    getReq.onsuccess = () => {
      const existing = getReq.result as SavedSimulation | undefined;
      if (!existing) {
        reject(new Error(`Simulation ${id} not found`));
        return;
      }
      const snap = fields.snapshot;
      const updated: SavedSimulation = {
        ...existing,
        ...fields,
        timestamp: Date.now(),
        checkpointCount: fields.checkpoints?.length ?? 0,
        stats: {
          tick: snap.tick,
          droneCount: Object.keys(snap.drones).length,
          queenFood: snap.queenFood,
          tripsCompleted: snap.tripsCompleted,
          gridSize: snap.gridSize,
          mode: snap.mode,
          deadDroneCount: Object.keys(snap.deadDrones).length,
        },
      };
      store.put(updated);
    };
    getReq.onerror = () => reject(getReq.error);
    txn.oncomplete = () => resolve();
    txn.onerror = () => reject(txn.error);
  });
}

export async function updateSim(id: string, updates: SimUpdateFields): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const txn = db.transaction(STORE_NAME, 'readwrite');
    const store = txn.objectStore(STORE_NAME);
    const getReq = store.get(id);
    getReq.onsuccess = () => {
      const existing = getReq.result;
      if (!existing) {
        reject(new Error(`Simulation ${id} not found`));
        return;
      }
      const updated = { ...existing, ...updates };
      store.put(updated);
    };
    getReq.onerror = () => reject(getReq.error);
    txn.oncomplete = () => resolve();
    txn.onerror = () => reject(txn.error);
  });
}

export function captureThumbnail(canvas: HTMLCanvasElement, size = 200): string {
  const tmp = document.createElement('canvas');
  tmp.width = size;
  tmp.height = size;
  const ctx = tmp.getContext('2d')!;
  ctx.drawImage(canvas, 0, 0, canvas.width, canvas.height, 0, 0, size, size);
  return tmp.toDataURL('image/webp', 0.7);
}

import { Preferences } from '@capacitor/preferences';
import { Network } from '@capacitor/network';

// --- Network Status ---
let _isOnline = true;

export async function initNetworkListener() {
  const status = await Network.getStatus();
  _isOnline = status.connected;

  Network.addListener('networkStatusChange', (s) => {
    _isOnline = s.connected;
    window.dispatchEvent(new CustomEvent('network-change', { detail: { connected: s.connected } }));
  });
}

export function isOnline(): boolean {
  return _isOnline;
}

// --- Offline Queue (for mutations while offline) ---
export interface QueuedAction {
  id: string;
  table: string;
  type: 'insert' | 'update' | 'delete';
  payload: Record<string, unknown>;
  createdAt: string;
}

const QUEUE_KEY = 'offline_queue';

export async function getQueue(): Promise<QueuedAction[]> {
  const { value } = await Preferences.get({ key: QUEUE_KEY });
  return value ? JSON.parse(value) : [];
}

export async function addToQueue(action: Omit<QueuedAction, 'id' | 'createdAt'>): Promise<void> {
  const queue = await getQueue();
  queue.push({
    ...action,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  });
  await Preferences.set({ key: QUEUE_KEY, value: JSON.stringify(queue) });
}

export async function clearQueue(): Promise<void> {
  await Preferences.set({ key: QUEUE_KEY, value: JSON.stringify([]) });
}

export async function removeFromQueue(id: string): Promise<void> {
  const queue = await getQueue();
  const filtered = queue.filter((a) => a.id !== id);
  await Preferences.set({ key: QUEUE_KEY, value: JSON.stringify(filtered) });
}

// --- Offline Data Cache ---
export async function cacheData(key: string, data: unknown): Promise<void> {
  await Preferences.set({ key: `cache_${key}`, value: JSON.stringify({ data, cachedAt: Date.now() }) });
}

export async function getCachedData<T>(key: string): Promise<{ data: T; cachedAt: number } | null> {
  const { value } = await Preferences.get({ key: `cache_${key}` });
  return value ? JSON.parse(value) : null;
}

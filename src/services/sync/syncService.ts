import { idb } from '../storage/idb';
import { SyncQueueItem, SyncEntityType, SyncAction, NetworkStatus } from '../../types/sync';

class SyncService {
  private networkStatus: NetworkStatus = 'online';
  private simulatedOffline: boolean = false;
  private listeners: Array<(status: NetworkStatus, pendingCount: number) => void> = [];
  private isDraining: boolean = false;

  constructor() {
    if (typeof window !== 'undefined') {
      this.networkStatus = navigator.onLine ? 'online' : 'offline';

      window.addEventListener('online', () => {
        if (!this.simulatedOffline) {
          this.setStatus('online');
          this.drainQueue();
        }
      });

      window.addEventListener('offline', () => {
        this.setStatus('offline');
      });
    }
  }

  public getStatus(): NetworkStatus {
    return this.simulatedOffline ? 'offline' : this.networkStatus;
  }

  public isSimulatedOffline(): boolean {
    return this.simulatedOffline;
  }

  public setSimulatedOffline(offline: boolean): void {
    this.simulatedOffline = offline;
    this.setStatus(offline ? 'offline' : (navigator.onLine ? 'online' : 'offline'));
    if (!offline && navigator.onLine) {
      this.drainQueue();
    }
  }

  public toggleSimulatedOffline(): boolean {
    this.setSimulatedOffline(!this.simulatedOffline);
    return this.simulatedOffline;
  }

  public subscribe(listener: (status: NetworkStatus, pendingCount: number) => void): () => void {
    this.listeners.push(listener);
    this.getPendingCount().then(count => listener(this.getStatus(), count));
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private setStatus(status: NetworkStatus): void {
    this.networkStatus = status;
    this.notify();
  }

  private async notify(): Promise<void> {
    const count = await this.getPendingCount();
    const current = this.getStatus();
    this.listeners.forEach(l => l(current, count));
  }

  public async getPendingCount(): Promise<number> {
    try {
      const items = await idb.getAll<SyncQueueItem>('sync_queue');
      return items.length;
    } catch {
      return 0;
    }
  }

  public async enqueue(entityType: SyncEntityType, action: SyncAction, payload: any): Promise<void> {
    const item: SyncQueueItem = {
      id: `sync-${entityType}-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      entityType,
      action,
      payload,
      createdAt: new Date().toISOString(),
      retryCount: 0,
    };

    await idb.put<SyncQueueItem>('sync_queue', item);
    await this.notify();

    // If online, trigger drain
    if (this.getStatus() === 'online') {
      this.drainQueue();
    }
  }

  public async drainQueue(): Promise<void> {
    if (this.isDraining || this.getStatus() === 'offline') return;

    this.isDraining = true;
    this.setStatus('syncing');

    try {
      const queue = await idb.getAll<SyncQueueItem>('sync_queue');
      
      // Process items sequentially
      for (const item of queue) {
        try {
          // In a full cloud setup, this sends to Firestore.
          // In our offline-first architecture, we simulate the network transaction:
          await new Promise(resolve => setTimeout(resolve, 150));
          
          // Remove from local sync queue on success
          await idb.delete('sync_queue', item.id);
        } catch (err: any) {
          console.warn('[SyncService] Failed item sync:', item.id, err);
          item.retryCount++;
          item.error = err?.message || 'Sync error';
          await idb.put('sync_queue', item);
        }
      }

      this.setStatus('online');
    } catch (e) {
      console.warn('[SyncService] Queue drain error:', e);
      this.setStatus('online');
    } finally {
      this.isDraining = false;
      await this.notify();
    }
  }
}

export const syncService = new SyncService();

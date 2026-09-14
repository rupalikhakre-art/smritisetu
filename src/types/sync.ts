export type SyncAction = 'CREATE' | 'UPDATE' | 'DELETE';
export type SyncEntityType = 'patient' | 'routine_completion' | 'game_session' | 'alert';

export interface SyncQueueItem {
  id: string;
  entityType: SyncEntityType;
  action: SyncAction;
  payload: any;
  createdAt: string;
  retryCount: number;
  lastAttempt?: string;
  error?: string;
}

export type NetworkStatus = 'online' | 'offline' | 'syncing';

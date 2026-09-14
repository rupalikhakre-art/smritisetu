import React, { useEffect, useState } from 'react';
import { syncService } from '../../services/sync/syncService';
import { NetworkStatus } from '../../types/sync';
import { Wifi, WifiOff, RefreshCw, Radio } from 'lucide-react';

export const OnlineStatusBadge: React.FC = () => {
  const [status, setStatus] = useState<NetworkStatus>(syncService.getStatus());
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [isSimulated, setIsSimulated] = useState<boolean>(syncService.isSimulatedOffline());

  useEffect(() => {
    const unsubscribe = syncService.subscribe((newStatus, count) => {
      setStatus(newStatus);
      setPendingCount(count);
      setIsSimulated(syncService.isSimulatedOffline());
    });
    return unsubscribe;
  }, []);

  const handleToggleOffline = () => {
    const newState = syncService.toggleSimulatedOffline();
    setIsSimulated(newState);
  };

  return (
    <div className="flex items-center gap-2">
      {/* Visual Status Pill */}
      {status === 'online' && (
        <div 
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-900 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700"
          title="Connected to Cloud Firestore"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-pulse" />
          <Wifi className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
          <span>Cloud Synced</span>
        </div>
      )}

      {status === 'syncing' && (
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
          <RefreshCw className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 animate-spin" />
          <span>Syncing ({pendingCount} pending)...</span>
        </div>
      )}

      {status === 'offline' && (
        <div 
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-stone-200 dark:bg-stone-800 text-stone-800 dark:text-stone-300 border border-stone-300 dark:border-stone-700"
          title="Operating completely offline. Data stored locally in IndexedDB."
        >
          <WifiOff className="w-3.5 h-3.5 text-stone-700 dark:text-stone-400" />
          <span>Offline Mode {pendingCount > 0 ? `(${pendingCount} queued)` : '(Local IDB)'}</span>
        </div>
      )}

      {/* Demo Network Mode Toggle for 3-minute presentation */}
      <button
        onClick={handleToggleOffline}
        type="button"
        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors border ${
          isSimulated
            ? 'bg-amber-600 text-white border-amber-700 hover:bg-amber-700'
            : 'bg-warm-surface dark:bg-stone-800 text-stone-600 dark:text-stone-400 border-warm-border dark:border-stone-700 hover:bg-warm-card dark:hover:bg-stone-700'
        }`}
        title="Simulate losing connectivity for live demonstration"
      >
        <Radio className="w-3 h-3" />
        <span>{isSimulated ? 'Simulating Offline' : 'Demo Offline Switch'}</span>
      </button>
    </div>
  );
};

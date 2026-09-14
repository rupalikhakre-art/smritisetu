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
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-900 border border-emerald-300"
          title="Connected to Cloud Firestore"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
          <Wifi className="w-3.5 h-3.5 text-emerald-700" />
          <span>Cloud Synced</span>
        </div>
      )}

      {status === 'syncing' && (
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-300">
          <RefreshCw className="w-3.5 h-3.5 text-amber-700 animate-spin" />
          <span>Syncing ({pendingCount} pending)...</span>
        </div>
      )}

      {status === 'offline' && (
        <div 
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-stone-200 text-stone-800 border border-stone-300"
          title="Operating completely offline. Data stored locally in IndexedDB."
        >
          <WifiOff className="w-3.5 h-3.5 text-stone-700" />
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
            : 'bg-warm-surface text-stone-600 border-warm-border hover:bg-warm-card'
        }`}
        title="Simulate losing connectivity for live demonstration"
      >
        <Radio className="w-3 h-3" />
        <span>{isSimulated ? 'Simulating Offline' : 'Demo Offline Switch'}</span>
      </button>
    </div>
  );
};

import { useEffect, useCallback } from 'react';
import { syncOfflineQueue } from '@/lib/syncService';
import { useNetworkStatus } from './useNetworkStatus';
import { toast } from '@/hooks/use-toast';

export function useOfflineSync() {
  const online = useNetworkStatus();

  const sync = useCallback(async () => {
    const { synced, failed } = await syncOfflineQueue();
    if (synced > 0) {
      toast({
        title: "Dados sincronizados",
        description: `${synced} registro(s) sincronizado(s) com sucesso.${failed > 0 ? ` ${failed} falharam.` : ''}`,
      });
    }
  }, []);

  useEffect(() => {
    if (online) {
      sync();
    }
  }, [online, sync]);

  return { online, sync };
}

import { supabase } from '@/integrations/supabase/client';
import { getQueue, removeFromQueue, isOnline } from './offline';
import type { QueuedAction } from './offline';

export async function syncOfflineQueue(): Promise<{ synced: number; failed: number }> {
  if (!isOnline()) return { synced: 0, failed: 0 };

  const queue = await getQueue();
  if (queue.length === 0) return { synced: 0, failed: 0 };

  let synced = 0;
  let failed = 0;

  for (const action of queue) {
    try {
      await processAction(action);
      await removeFromQueue(action.id);
      synced++;
    } catch (err) {
      console.error(`[Sync] Failed to sync action ${action.id}:`, err);
      failed++;
    }
  }

  return { synced, failed };
}

async function processAction(action: QueuedAction): Promise<void> {
  const { table, type, payload } = action;

  // Type-safe table access using validated table names
  const validTables = [
    'coletas', 'arvores_matrizes', 'especies', 'monitoramentos_matrizes',
    'propriedades', 'despesas', 'tarefas_projeto', 'atividades_projeto',
    'plantios_projeto', 'contratos_projeto', 'notas_fiscais_projeto',
    'financiadores', 'fornecedores', 'equipe_membros', 'rotulos_sementes',
    'projetos_restauracao', 'bugs_reportados'
  ] as const;

  if (!validTables.includes(table as any)) {
    throw new Error(`Invalid table: ${table}`);
  }

  switch (type) {
    case 'insert': {
      const { error } = await (supabase.from(table as any) as any).insert(payload);
      if (error) throw error;
      break;
    }
    case 'update': {
      const { id, ...rest } = payload;
      const { error } = await (supabase.from(table as any) as any).update(rest).eq('id', id);
      if (error) throw error;
      break;
    }
    case 'delete': {
      const { error } = await (supabase.from(table as any) as any).delete().eq('id', payload.id);
      if (error) throw error;
      break;
    }
  }
}

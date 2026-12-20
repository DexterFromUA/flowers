import 'server-only';
import { createSessionClient } from '@/shared/lib/supabase/server';

export async function getLanguagePackEditor() {
  const client = await createSessionClient();
  if (!client) return { status: 'local' } as const;

  const { data, error } = await client.auth.getUser();
  const role = data.user?.app_metadata.role;

  if (error || !data.user || (role !== 'owner' && role !== 'admin')) {
    return { status: 'unauthorized' } as const;
  }

  return { status: 'authorized', client } as const;
}

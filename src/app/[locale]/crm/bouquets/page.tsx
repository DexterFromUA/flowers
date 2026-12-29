import { BouquetsPage } from '@/crm/bouquets/BouquetsPage';
import { connection } from 'next/server';
import { getSupabaseConfig } from '@/shared/config/env';

export default async function Page() {
  await connection();
  return <BouquetsPage config={getSupabaseConfig()} />;
}

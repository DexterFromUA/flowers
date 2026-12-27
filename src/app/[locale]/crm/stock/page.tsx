import { connection } from 'next/server';
import { StockPage } from '@/crm/stock/StockPage';
import { getSupabaseConfig } from '@/shared/config/env';

export default async function Page() {
  await connection();
  return <StockPage config={getSupabaseConfig()} />;
}

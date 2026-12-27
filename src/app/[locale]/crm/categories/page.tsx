import { CategoriesContent } from '@/crm/categories/CategoriesContent';
import { getSupabaseConfig } from '@/shared/config/env';
import { connection } from 'next/server';

export default async function CategoriesRoute() {
  await connection();
  return <CategoriesContent config={getSupabaseConfig()} />;
}

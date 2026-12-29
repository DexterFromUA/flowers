import { connection } from 'next/server';
import { getSupabaseConfig } from '@/shared/config/env';
import { isImageStorageReady } from '@/shared/storage/r2';
import { CompositionEditorContent } from '@/crm/bouquets/CompositionEditorContent';

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ duplicate?: string }>;
}) {
  await connection();
  const { id } = await params;
  const { duplicate } = await searchParams;
  return (
    <CompositionEditorContent
      key={id + (duplicate ?? '')}
      config={getSupabaseConfig()}
      id={id}
      duplicate={duplicate}
      mediaEnabled={isImageStorageReady()}
    />
  );
}

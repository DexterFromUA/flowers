import 'server-only';
import { AwsClient } from 'aws4fetch';
import { getStorageConfig } from '@/shared/config/env';
import type { readImageUpload } from './image-upload';

type StorageConfig = NonNullable<ReturnType<typeof getStorageConfig>>;
export function isImageStorageReady() {
  try {
    return Boolean(getStorageConfig());
  } catch {
    return false;
  }
}

export async function uploadCompositionImage(
  config: StorageConfig,
  compositionId: string,
  imageId: string,
  image: Awaited<ReturnType<typeof readImageUpload>>,
  signal?: AbortSignal,
) {
  const key = `compositions/${compositionId}/${imageId}.${image.extension}`;
  const client = new AwsClient({
    accessKeyId: config.accessKeyId,
    secretAccessKey: config.secretAccessKey,
    service: 's3',
    region: 'auto',
    retries: 0,
  });
  const endpoint = `https://${config.accountId}.r2.cloudflarestorage.com/${encodeURIComponent(config.bucketName)}/${key}`;
  const response = await client.fetch(endpoint, {
    method: 'PUT',
    body: image.bytes,
    headers: {
      'Content-Type': image.mime,
      'Content-Length': String(image.bytes.byteLength),
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
    signal: signal
      ? AbortSignal.any([signal, AbortSignal.timeout(20000)])
      : AbortSignal.timeout(20000),
  });

  await response.body?.cancel();
  if (!response.ok) throw new Error('r2_upload_failed');
  return { url: config.publicBaseUrl.replace(/\/$/, '') + '/' + key };
}

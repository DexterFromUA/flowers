import { z } from 'zod';
import { getStorageConfig } from '@/shared/config/env';
import { ImageUploadError, readImageUpload } from '@/shared/storage/image-upload';
import { uploadCompositionImage } from '@/shared/storage/r2';

const reply = (code: string, status: number) =>
  Response.json({ code }, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  // Shares the CRM's current unauthenticated access model. Add its auth gate here with the RPCs.
  if (request.headers.get('origin') !== new URL(request.url).origin) return reply('forbidden', 403);
  const { id } = await params;
  const imageId = request.headers.get('x-upload-id');
  if (!z.uuid().safeParse(id).success || !z.uuid().safeParse(imageId).success)
    return reply('imageInvalid', 400);
  let config;
  try {
    config = getStorageConfig();
  } catch {
    return reply('storageUnavailable', 503);
  }
  if (!config) return reply('storageUnavailable', 503);
  try {
    const image = await readImageUpload(request);
    const data = await uploadCompositionImage(config, id, imageId!, image, request.signal);
    return Response.json(data, { status: 201, headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (error instanceof ImageUploadError)
      return reply(error.code, error.code === 'imageTooLarge' ? 413 : 415);

    return reply('uploadFailed', 502);
  }
}

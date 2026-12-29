export const maxImageBytes = 5 * 1024 * 1024;
export const maxCompositionPhotos = 12;
export const imageMimeTypes = ['image/jpeg', 'image/png', 'image/webp'] as const;
export type ImageMimeType = (typeof imageMimeTypes)[number];

export class ImageUploadError extends Error {
  constructor(public readonly code: 'imageInvalid' | 'imageTooLarge') {
    super(code);
  }
}

export function imageExtension(bytes: Uint8Array, mime: string) {
  if (bytes.length < 16) return null;
  if (mime === 'image/jpeg' && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255)
    return 'jpg';
  if (mime === 'image/png' && [137, 80, 78, 71, 13, 10, 26, 10].every((b, i) => bytes[i] === b))
    return 'png';
  if (
    mime === 'image/webp' &&
    String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
    String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
  )
    return 'webp';
  return null;
}

export async function readImageUpload(request: Request) {
  const mime = request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() ?? '';
  if (!imageMimeTypes.some((type) => type === mime)) throw new ImageUploadError('imageInvalid');
  const declaredLength = request.headers.get('content-length');
  if (declaredLength !== null) {
    const length = Number(declaredLength);
    if (!Number.isSafeInteger(length) || length <= 0) throw new ImageUploadError('imageInvalid');
    if (length > maxImageBytes) throw new ImageUploadError('imageTooLarge');
  }
  const reader = request.body?.getReader();
  if (!reader) throw new ImageUploadError('imageInvalid');
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxImageBytes) {
        await reader.cancel();
        throw new ImageUploadError('imageTooLarge');
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const extension = imageExtension(bytes, mime);
  if (!extension) throw new ImageUploadError('imageInvalid');
  return { bytes, mime: mime as ImageMimeType, extension };
}

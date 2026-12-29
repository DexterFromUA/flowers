import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('server-only', () => ({}));
vi.mock('@/shared/config/env', () => ({ getStorageConfig: () => null }));
import { uploadCompositionImage } from './r2';

const config = {
  accountId: 'a'.repeat(32),
  bucketName: 'oasis-media',
  accessKeyId: 'fake-access-key',
  secretAccessKey: 'fake-secret-key',
  publicBaseUrl: 'https://media.oasis.example/',
};
const compositionId = 'd0773d02-6911-4ff6-a401-f5d710ac988e';
const imageId = 'd0773d02-6911-4ff6-a401-f5d710ac988f';
const image = {
  bytes: new Uint8Array([137, 80, 78, 71]),
  mime: 'image/png' as const,
  extension: 'png',
};
const fetchMock = vi.fn<(request: Request) => Promise<Response>>();

describe('R2 image transport', () => {
  beforeEach(() => {
    fetchMock.mockReset().mockResolvedValue(new Response(null, { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());
  it('uses the R2 S3 endpoint with server-side signing and returns a stable public URL', async () => {
    const uploaded = await uploadCompositionImage(config, compositionId, imageId, image);
    const signed = fetchMock.mock.calls[0]![0];
    expect(signed.url).toBe(
      `https://${config.accountId}.r2.cloudflarestorage.com/oasis-media/compositions/${compositionId}/${imageId}.png`,
    );
    expect(signed.method).toBe('PUT');
    expect(signed.headers.get('authorization')).toContain(
      'AWS4-HMAC-SHA256 Credential=fake-access-key/',
    );
    expect(signed.headers.get('authorization')).toContain('/auto/s3/aws4_request');
    expect(signed.headers.get('content-type')).toBe('image/png');
    expect(signed.headers.get('content-length')).toBe(String(image.bytes.byteLength));
    expect(new Uint8Array(await signed.arrayBuffer())).toEqual(image.bytes);
    expect(uploaded).toEqual({
      url: `https://media.oasis.example/compositions/${compositionId}/${imageId}.png`,
    });
  });
  it('does not retry provider writes and does not return provider response details', async () => {
    fetchMock.mockResolvedValue(
      new Response('provider details and fake-secret-key', { status: 403 }),
    );
    await expect(uploadCompositionImage(config, compositionId, imageId, image)).rejects.toThrow(
      'r2_upload_failed',
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

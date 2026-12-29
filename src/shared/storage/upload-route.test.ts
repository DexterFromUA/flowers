import { beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('server-only', () => ({}));
vi.mock('@/shared/config/env', () => ({ getStorageConfig: vi.fn() }));
vi.mock('@/shared/storage/r2', () => ({ uploadCompositionImage: vi.fn() }));
import { getStorageConfig } from '@/shared/config/env';
import { uploadCompositionImage } from './r2';
import { POST } from '@/app/api/crm/compositions/[id]/images/route';

const id = 'd0773d02-6911-4ff6-a401-f5d710ac988e';
const imageId = 'd0773d02-6911-4ff6-a401-f5d710ac988f';
const config = {
  accountId: 'a'.repeat(32),
  bucketName: 'oasis-media',
  accessKeyId: 'access-key',
  secretAccessKey: 'secret-key',
  publicBaseUrl: 'https://media.oasis.example',
};
const png = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, ...new Array<number>(16).fill(0)]);
const request = (headers = {}, body: BodyInit = png) =>
  new Request(`https://oasis.example/api/crm/compositions/${id}/images`, {
    method: 'POST',
    body,
    headers: {
      origin: 'https://oasis.example',
      'Content-Type': 'image/png',
      'X-Upload-Id': imageId,
      ...headers,
    },
  });

describe('composition image endpoint', () => {
  beforeEach(() => {
    vi.mocked(getStorageConfig).mockReturnValue(config);
    vi.mocked(uploadCompositionImage).mockReset();
  });
  it('stores verified images and returns only the public URL', async () => {
    const url = config.publicBaseUrl + '/compositions/' + id + '/' + imageId + '.png';
    vi.mocked(uploadCompositionImage).mockResolvedValue({ url });
    const response = await POST(request(), { params: Promise.resolve({ id }) });
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ url });
    expect(vi.mocked(uploadCompositionImage).mock.calls[0]?.slice(1, 3)).toEqual([id, imageId]);
  });
  it('blocks cross-origin requests and invalid destination IDs without storing anything', async () => {
    expect(
      (
        await POST(request({ origin: 'https://elsewhere.example' }), {
          params: Promise.resolve({ id }),
        })
      ).status,
    ).toBe(403);
    expect(
      (await POST(request(), { params: Promise.resolve({ id: '../another-path' }) })).status,
    ).toBe(400);
    expect(vi.mocked(uploadCompositionImage)).not.toHaveBeenCalled();
  });
  it('shows an explicit unavailable response for absent or incomplete configuration', async () => {
    vi.mocked(getStorageConfig).mockReturnValue(null);
    expect((await POST(request(), { params: Promise.resolve({ id }) })).status).toBe(503);
    vi.mocked(getStorageConfig).mockImplementation(() => {
      throw new Error('bad configuration');
    });
    expect(await (await POST(request(), { params: Promise.resolve({ id }) })).json()).toEqual({
      code: 'storageUnavailable',
    });
  });
  it('rejects disguised uploads and hides upstream errors and credentials', async () => {
    expect(
      (await POST(request({}, '<script>not a photo</script>'), { params: Promise.resolve({ id }) }))
        .status,
    ).toBe(415);
    vi.mocked(uploadCompositionImage).mockRejectedValue(new Error('provider detail secret-key'));
    const response = await POST(request(), { params: Promise.resolve({ id }) });
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ code: 'uploadFailed' });
  });
});

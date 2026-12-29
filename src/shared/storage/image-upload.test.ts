import { describe, expect, it } from 'vitest';
import { imageExtension, maxImageBytes, readImageUpload } from './image-upload';

const png = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, ...new Array<number>(16).fill(0)]);
describe('image upload validation', () => {
  it('accepts supported signatures only with their matching content type', () => {
    expect(imageExtension(png, 'image/png')).toBe('png');
    expect(imageExtension(png, 'image/jpeg')).toBeNull();
    expect(
      imageExtension(
        new Uint8Array([255, 216, 255, ...new Array<number>(20).fill(0)]),
        'image/jpeg',
      ),
    ).toBe('jpg');
    const webp = new TextEncoder().encode('RIFF0000WEBPabcdefgh');
    expect(imageExtension(webp, 'image/webp')).toBe('webp');
    expect(imageExtension(new Uint8Array([137]), 'image/png')).toBeNull();
    expect(
      imageExtension(new TextEncoder().encode('<svg onload="alert(1)"/>'), 'image/svg+xml'),
    ).toBeNull();
  });
  it('handles streamed uploads without a Content-Length header', async () => {
    const request = new Request('https://oasis.example/upload', {
      method: 'POST',
      body: png,
      headers: { 'Content-Type': 'image/png' },
    });
    const result = await readImageUpload(request);
    expect(result.bytes).toEqual(png);
    expect(result.extension).toBe('png');
  });
  it('rejects unsupported types and declared oversized uploads before reading', async () => {
    await expect(
      readImageUpload(
        new Request('https://oasis.example/upload', {
          method: 'POST',
          body: '<svg/>',
          headers: { 'Content-Type': 'image/svg+xml' },
        }),
      ),
    ).rejects.toMatchObject({ code: 'imageInvalid' });
    await expect(
      readImageUpload(
        new Request('https://oasis.example/upload', {
          method: 'POST',
          body: png,
          headers: { 'Content-Type': 'image/png', 'Content-Length': String(maxImageBytes + 1) },
        }),
      ),
    ).rejects.toMatchObject({ code: 'imageTooLarge' });
  });
  it('enforces actual streamed size even when Content-Length is absent or false', async () => {
    for (const length of [null, '20']) {
      const headers = new Headers({ 'Content-Type': 'image/png' });
      if (length !== null) headers.set('Content-Length', length);
      const request = new Request('https://oasis.example/upload', {
        method: 'POST',
        body: new Uint8Array(maxImageBytes + 1),
        headers,
      });
      await expect(readImageUpload(request)).rejects.toMatchObject({ code: 'imageTooLarge' });
    }
  });
  it('rejects empty data and files pretending to be an image', async () => {
    for (const body of ['', '<html><script>alert(1)</script></html>']) {
      await expect(
        readImageUpload(
          new Request('https://oasis.example/upload', {
            method: 'POST',
            body,
            headers: { 'Content-Type': 'image/png' },
          }),
        ),
      ).rejects.toMatchObject({ code: 'imageInvalid' });
    }
  });
});

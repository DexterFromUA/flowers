'use client';

import Image from 'next/image';
import { ImagePlus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import type { CompositionFields } from '@/domains/compositions/forms';
import { Input } from '@/shared/ui/Input';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import styles from './Compositions.module.css';
import { imageMimeTypes, maxImageBytes, maxCompositionPhotos } from '@/shared/storage/image-upload';
import { imageSchema } from '@/domains/compositions/compositions';

type PendingPhoto = { file: File; id: string };
export function CompositionPhotos({
  compositionId,
  enabled,
  disabled,
  onBusy,
}: {
  compositionId: string;
  enabled: boolean;
  disabled: boolean;
  onBusy: (value: boolean) => void;
}) {
  const t = useTranslations('crm.compositions');
  const { register, control, getValues } = useFormContext<CompositionFields>();
  const { fields, append, remove, move } = useFieldArray({
    control,
    name: 'images',
    keyName: '_key',
  });
  const photos = useWatch({ control, name: 'images' });
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [error, setError] = useState('');
  const [pending, setPending] = useState<PendingPhoto[]>([]);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  async function upload(queue: PendingPhoto[]) {
    if (controller.current || disabled || !enabled) return;
    setError('');
    setPending([]);
    if (getValues('images').length + queue.length > maxCompositionPhotos) {
      setError(t('photoLimit'));
      return;
    }
    if (queue.some(({ file }) => file.size === 0 || file.size > maxImageBytes)) {
      setError(t('imageTooLarge'));
      return;
    }
    if (queue.some(({ file }) => !imageMimeTypes.some((type) => type === file.type))) {
      setError(t('imageInvalid'));
      return;
    }
    const aborter = new AbortController();
    controller.current = aborter;
    let completed = 0;
    setUploading(true);
    onBusy(true);
    setProgress({ done: 0, total: queue.length });
    try {
      for (let i = 0; i < queue.length; i++) {
        const photo = queue[i]!;
        const response = await fetch('/api/crm/compositions/' + compositionId + '/images', {
          method: 'POST',
          headers: { 'Content-Type': photo.file.type, 'X-Upload-Id': photo.id },
          body: photo.file,
          signal: AbortSignal.any([aborter.signal, AbortSignal.timeout(30000)]),
        });
        const data = await response.json();
        if (!response.ok) {
          const code = ['storageUnavailable', 'imageInvalid', 'imageTooLarge'].includes(data.code)
            ? (data.code as 'storageUnavailable' | 'imageInvalid' | 'imageTooLarge')
            : 'uploadFailed';
          setError(t(code));
          if (code === 'uploadFailed') setPending(queue.slice(i));
          return;
        }
        const url = imageSchema.shape.url.safeParse(data.url);
        if (!url.success) throw new Error('invalid_upload_response');
        append({ url: url.data, alt_uk: '', alt_en: '' });
        completed = i + 1;
        setProgress({ done: i + 1, total: queue.length });
      }
    } catch {
      if (!aborter.signal.aborted) {
        setError(t('uploadFailed'));
        setPending(queue.slice(completed));
      }
    } finally {
      controller.current = null;
      setUploading(false);
      onBusy(false);
    }
  }
  return (
    <section className={styles.stack} aria-label={t('photos')}>
      <h2 className={styles.title}>{t('photos')}</h2>
      <p className={styles.muted}>{t('photoHint')}</p>
      {!enabled && (
        <p role="status" className={styles.muted}>
          {t('storageUnavailable')}
        </p>
      )}
      {photos[0] && (
        <Image
          src={photos[0].url}
          alt={photos[0].alt_uk}
          width={600}
          height={600}
          unoptimized
          className={styles.studioImage}
        />
      )}
      <div
        className={styles.uploadFrame}
        data-has-photos={fields.length > 0 || undefined}
        data-disabled={!enabled || disabled || uploading || undefined}
      >
        <ImagePlus aria-hidden="true" />
        <Input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          label={t('uploadPhoto')}
          disabled={!enabled || disabled || uploading || fields.length >= maxCompositionPhotos}
          multiple
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            event.target.value = '';
            if (files.length) void upload(files.map((file) => ({ file, id: crypto.randomUUID() })));
          }}
        />
      </div>
      {uploading && (
        <p role="status" className={styles.muted}>
          {t('uploadProgress', { count: progress.done, total: progress.total })}
        </p>
      )}
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      {pending.length > 0 && (
        <Button
          variant="outline"
          disabled={disabled || uploading}
          onClick={() => void upload(pending)}
        >
          {t('retryUpload')}
        </Button>
      )}
      {fields.map((photo, i) => (
        <div key={photo._key} className={styles.photo}>
          <Image src={photo.url} width={160} height={160} unoptimized alt={photo.alt_uk} />
          <div className={styles.stack}>
            {i === 0 && <Badge>{t('mainPhoto')}</Badge>}
            <div className={styles.fields}>
              <Input
                label={t('altUk')}
                {...register(`images.${i}.alt_uk`)}
                maxLength={200}
                disabled={disabled || uploading}
              />
              <Input
                label={t('altEn')}
                {...register(`images.${i}.alt_en`)}
                maxLength={200}
                disabled={disabled || uploading}
              />
            </div>
            <div className={styles.actions}>
              {i > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={disabled || uploading}
                  onClick={() => move(i, 0)}
                >
                  {t('makeMain')}
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                disabled={disabled || uploading}
                onClick={() => remove(i)}
              >
                {t('removePhoto')}
              </Button>
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}

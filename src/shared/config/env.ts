import 'server-only';
import { z } from 'zod';

const optionalString = z.preprocess(
  (value) => (value === '' ? undefined : value),
  z.string().min(1).optional(),
);
const optionalUrl = optionalString.pipe(z.url({ protocol: /^https?$/ }).optional());

const publicEnvSchema = z.object({
  SITE_URL: optionalUrl,
  NEXT_PUBLIC_SUPABASE_URL: optionalUrl,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: optionalString,
});

const storageEnvSchema = z.object({
  R2_ACCOUNT_ID: optionalString,
  R2_BUCKET_NAME: optionalString,
  R2_ACCESS_KEY_ID: optionalString,
  R2_SECRET_ACCESS_KEY: optionalString,
  R2_PUBLIC_BASE_URL: optionalUrl,
});

export function getPublicEnv() {
  return publicEnvSchema.parse(process.env);
}

export function getSupabaseConfig() {
  const env = getPublicEnv();
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url && !publishableKey) return null;
  if (!url || !publishableKey) {
    throw new Error('Supabase URL and publishable key must be configured together.');
  }

  return { url, publishableKey };
}

export function getStorageConfig() {
  const env = storageEnvSchema.parse(process.env);
  const {
    R2_ACCOUNT_ID: accountId,
    R2_BUCKET_NAME: bucketName,
    R2_ACCESS_KEY_ID: accessKeyId,
    R2_SECRET_ACCESS_KEY: secretAccessKey,
    R2_PUBLIC_BASE_URL: publicBaseUrl,
  } = env;

  if (Object.values(env).every((value) => value === undefined)) return null;
  if (!accountId || !bucketName || !accessKeyId || !secretAccessKey || !publicBaseUrl) {
    throw new Error('Complete the Cloudflare R2 environment configuration.');
  }

  return z
    .object({
      accountId: z.string().regex(/^[a-f0-9]{32}$/),
      bucketName: z.string().regex(/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/),
      accessKeyId: z.string().min(1),
      secretAccessKey: z.string().min(1),
      publicBaseUrl: z.url({ protocol: /^https$/ }).refine((value) => {
        const url = new URL(value);
        return !url.username && !url.password && !url.search && !url.hash;
      }),
    })
    .parse({ accountId, bucketName, accessKeyId, secretAccessKey, publicBaseUrl });
}

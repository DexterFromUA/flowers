'use server';

import { updateTag } from 'next/cache';
import { AppError, actionFailure, type ActionResult } from '@/shared/errors/appError';
import { parseLanguagePack } from '@/shared/i18n/dictionaries';
import { languagePackTag } from '@/shared/i18n/messages.server';
import { languagePackSchema } from '@/shared/validation/languagePack';
import { getLanguagePackEditor } from './access';

export async function saveLanguagePack(input: unknown): Promise<ActionResult> {
  try {
    const parsed = languagePackSchema.safeParse(input);
    if (!parsed.success) throw new AppError('validation');

    const { locale, messages } = parsed.data;
    const pack = parseLanguagePack(messages);
    if (!pack) throw new AppError('validation');

    const editor = await getLanguagePackEditor();
    if (editor.status === 'local') throw new AppError('configuration');
    if (editor.status === 'unauthorized') throw new AppError('forbidden');

    const { error } = await editor.client
      .from('language_packs')
      .upsert(
        { locale, messages: pack, updated_at: new Date().toISOString() },
        { onConflict: 'locale' },
      );

    if (error) throw error;
    updateTag(languagePackTag(locale));

    return { ok: true, data: undefined };
  } catch (error) {
    return actionFailure(error);
  }
}

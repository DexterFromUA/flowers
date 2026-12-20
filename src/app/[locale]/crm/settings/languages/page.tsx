import { LanguageSettings } from '@/crm/settings/languages/LanguageSettings';
import { getLanguagePackEditor } from '@/crm/settings/languages/access';
import { getLocalizedMessages } from '@/shared/i18n/messages.server';

export default async function LanguageSettingsPage() {
  const [uk, en, editor] = await Promise.all([
    getLocalizedMessages('uk'),
    getLocalizedMessages('en'),
    getLanguagePackEditor(),
  ]);

  return <LanguageSettings status={editor.status} dictionaries={{ uk, en }} />;
}

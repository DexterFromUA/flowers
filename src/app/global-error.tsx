'use client';

import Link from 'next/link';
import { Button } from '@/shared/ui/Button';
import { ErrorState } from '@/shared/ui/ErrorState/ErrorState';
import uk from '@/shared/i18n/messages/uk.json';
import '@/shared/styles/globals.css';

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="uk">
      <body>
        <ErrorState title={uk.errors.title} description={uk.errors.description}>
          <Button onClick={reset}>{uk.common.retry}</Button>
          <Link href="/uk">{uk.common.home}</Link>
        </ErrorState>
      </body>
    </html>
  );
}

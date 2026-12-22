import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Playbook } from '@/shared/playbook/Playbook';

export const metadata: Metadata = {
  title: 'Flowers — Design Playbook',
  robots: { index: false, follow: false },
};

export default function PlaybookPage() {
  if (process.env.NODE_ENV !== 'development') notFound();

  return <Playbook />;
}

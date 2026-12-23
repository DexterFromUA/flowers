import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Container } from '@/shared/ui/Container';
import { Button } from '@/shared/ui/Button';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { BrandMark } from '../BrandMark';
import styles from './ContextHeader.module.css';

interface ContextHeaderProps {
  back: { label: string; href: string } | { label: string; onClick: () => void };
  indicator: { label: string; icon: ReactNode };
  sticky?: boolean;
}

export function ContextHeader({ back, indicator, sticky = true }: ContextHeaderProps) {
  const backContent = (
    <>
      <ArrowLeft className={styles.icon} aria-hidden="true" />
      <span>{back.label}</span>
    </>
  );

  return (
    <header className={styles.header} data-sticky={sticky || undefined}>
      <Container className={styles.inner}>
        {'href' in back ? (
          <ButtonLink
            href={back.href}
            variant="ghost"
            size="sm"
            className={styles.back}
            aria-label={back.label}
          >
            {backContent}
          </ButtonLink>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            className={styles.back}
            onClick={back.onClick}
            aria-label={back.label}
          >
            {backContent}
          </Button>
        )}
        <BrandMark />
        <div className={styles.indicator}>
          <span className={styles.icon} aria-hidden="true">
            {indicator.icon}
          </span>
          <span className={styles.indicatorLabel}>{indicator.label}</span>
        </div>
      </Container>
    </header>
  );
}

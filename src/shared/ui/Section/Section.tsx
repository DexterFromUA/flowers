import type { ComponentPropsWithRef } from 'react';
import { Container, type ContainerProps } from '../Container';
import styles from './Section.module.css';

export type SectionProps = ComponentPropsWithRef<'section'> & {
  tone?: 'base' | 'muted' | 'highlight';
  divided?: boolean;
  width?: ContainerProps['width'];
  containerClassName?: string;
};

export function Section({
  tone = 'base',
  divided = false,
  width,
  containerClassName,
  className,
  children,
  ...props
}: SectionProps) {
  return (
    <section
      {...props}
      data-tone={tone}
      data-divided={divided || undefined}
      className={[styles.section, className].filter(Boolean).join(' ')}
    >
      <Container width={width} className={containerClassName}>
        {children}
      </Container>
    </section>
  );
}

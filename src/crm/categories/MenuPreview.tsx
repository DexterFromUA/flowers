import Image from 'next/image';
import { ChevronUp, Eye } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { shopBrand } from '@/shared/config/brand';
import { Card } from '@/shared/ui/Card';
import hero from '../../../design/stitch/images/hero_floral_bouquet.jpg';
import styles from './CategoriesPage.module.css';

export function MenuPreview({ title, items }: { title: string; items: string[] }) {
  const t = useTranslations('crm.categories');
  return (
    <Card className={styles.preview}>
      <h2 className={styles.title}>
        <Eye aria-hidden="true" className={styles.icon} />
        {t('preview')}
      </h2>
      <div className={styles.store}>
        <div className={styles.header}>
          <Image
            src={shopBrand.logo}
            alt={shopBrand.name}
            width={3140}
            height={752}
            unoptimized
            className={styles.logo}
          />
          <span>
            {title}
            {items.length > 1 && <ChevronUp className={styles.icon} aria-hidden="true" />}
          </span>
        </div>
        <div className={styles.scene}>
          <Image src={hero} fill unoptimized alt="" className={styles.hero} />
          {items.length > 1 && (
            <ul className={styles.dropdown}>
              {items.map((label, i) => (
                <li key={i}>{label}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Card>
  );
}

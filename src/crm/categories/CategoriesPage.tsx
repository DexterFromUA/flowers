'use client';

import Image, { type StaticImageData } from 'next/image';
import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  ArrowDown,
  ArrowUp,
  CalendarHeart,
  Check,
  Eye,
  EyeOff,
  Flower2,
  Gift,
  LockKeyhole,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Container } from '@/shared/ui/Container';
import { DataTable, type DataColumn } from '@/shared/ui/DataTable';
import { Dialog } from '@/shared/ui/Dialog';
import { IconButton } from '@/shared/ui/IconButton';
import { SplitLayout } from '@/shared/ui/SplitLayout';
import { useToast } from '@/shared/ui/Toast';
import { previewBouquets } from '@/shop/catalog/previewBouquets';
import {
  saveSection,
  sections,
  type MenuEntry,
  type MenuData,
  type MenuSection,
} from '@/domains/menu/menu';
import { MenuItemEditor } from './MenuItemEditor';
import { MenuPreview } from './MenuPreview';
import styles from './CategoriesPage.module.css';

const groupIcons = { compositions: Flower2, gifts: Gift, occasions: CalendarHeart };
const photos: Record<string, StaticImageData> = {
  signature: previewBouquets.blush.image,
  mono: previewBouquets.ivory.image,
  vases: previewBouquets.sage.image,
  dried: previewBouquets.dried.image,
};
type Editor = { mode: 'edit'; entry?: MenuEntry } | { mode: 'remove'; entry: MenuEntry };
export function CategoriesPage({
  initialMenu,
  client,
}: {
  initialMenu: MenuData;
  client: SupabaseClient;
}) {
  const t = useTranslations('crm.categories'),
    nav = useTranslations('shop.layout.navigation'),
    common = useTranslations('common');
  const locale = useLocale(),
    toast = useToast();
  const [data, setData] = useState(initialMenu);
  const [selected, setSelected] = useState<MenuSection>('compositions');
  const [saving, setSaving] = useState(false);
  const [editor, setEditor] = useState<Editor | null>(null);
  const entries = data[selected];
  const visible = entries.filter((entry) => entry.visible);
  const label = (entry: MenuEntry) => (locale === 'uk' ? entry.uk : entry.en);
  async function update(next: MenuEntry[]) {
    if (saving) return;
    setSaving(true);
    try {
      setData(await saveSection(client, selected, entries, next));
      setEditor(null);
      toast({ variant: 'success', message: t('saved') });
    } catch (error) {
      const message =
        error && typeof error === 'object' && 'message' in error ? String(error.message) : '';
      toast({
        variant: 'error',
        message:
          message === 'menu_slug_taken'
            ? t('slugTaken')
            : message === 'menu_conflict'
              ? t('conflict')
              : message === 'menu_default_protected'
                ? t('defaultProtected')
                : t('saveFailed'),
      });
    } finally {
      setSaving(false);
    }
  }
  function apply(entry: MenuEntry) {
    void update(
      entries.some((item) => item.id === entry.id)
        ? entries.map((item) => (item.id === entry.id ? entry : item))
        : [...entries, entry],
    );
  }
  function move(entry: MenuEntry, offset: number) {
    const from = entries.indexOf(entry),
      to = from + offset;
    const target = entries[to];
    if (entry.isDefault || !target || target.isDefault) return;
    const next = [...entries];
    next[from] = target;
    next[to] = entry;
    void update(next);
  }
  const columns: DataColumn<MenuEntry>[] = [
    {
      id: 'name',
      rowHeader: true,
      label: t('item'),
      render: (entry) => {
        const image = photos[entry.slug ?? ''];
        const Icon = entry.isDefault ? LockKeyhole : groupIcons[selected];
        return (
          <div className={styles.name}>
            {image ? (
              <Image
                width={48}
                height={48}
                src={image}
                alt=""
                unoptimized
                className={styles.thumbnail}
              />
            ) : (
              <span className={styles.placeholder}>
                <Icon aria-hidden="true" />
              </span>
            )}
            <div className={styles.copy}>
              <span>{label(entry)}</span>
              <span className={styles.muted} lang={locale === 'uk' ? 'en' : 'uk'}>
                {locale === 'uk' ? entry.en : entry.uk}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      id: 'visibility',
      label: t('visibility'),
      render: (entry) => (
        <Badge variant={entry.visible ? 'botanical' : 'neutral'}>
          {entry.visible ? t('shown') : t('hidden')}
        </Badge>
      ),
    },
    {
      id: 'order',
      label: t('order'),
      render: (entry) =>
        entry.isDefault ? (
          <span className={styles.muted}>{t('fixedFirst')}</span>
        ) : (
          <div className={styles.tools}>
            <IconButton
              size="sm"
              variant="ghost"
              aria-label={t('up', { name: label(entry) })}
              disabled={entry === entries[1]}
              onClick={() => move(entry, -1)}
            >
              <ArrowUp aria-hidden="true" />
            </IconButton>
            <IconButton
              size="sm"
              variant="ghost"
              aria-label={t('down', { name: label(entry) })}
              disabled={entry === entries.at(-1)}
              onClick={() => move(entry, 1)}
            >
              <ArrowDown aria-hidden="true" />
            </IconButton>
          </div>
        ),
    },
    {
      id: 'actions',
      label: t('actions'),
      render: (entry) => {
        if (entry.isDefault) return <Badge>{t('standard')}</Badge>;
        const VisibilityIcon = entry.visible ? Eye : EyeOff;
        const visibilityLabel = entry.visible
          ? t('hide', { name: label(entry) })
          : t('show', { name: label(entry) });
        return (
          <div className={styles.actions}>
            <IconButton
              size="sm"
              variant="ghost"
              aria-label={visibilityLabel}
              title={visibilityLabel}
              onClick={() => apply({ ...entry, visible: !entry.visible })}
            >
              <VisibilityIcon aria-hidden="true" />
            </IconButton>
            <IconButton
              size="sm"
              variant="ghost"
              aria-label={t('edit', { name: label(entry) })}
              title={t('edit', { name: label(entry) })}
              onClick={() => setEditor({ mode: 'edit', entry })}
            >
              <Pencil aria-hidden="true" />
            </IconButton>
            <IconButton
              size="sm"
              variant="ghost"
              aria-label={t('remove', { name: label(entry) })}
              title={t('remove', { name: label(entry) })}
              onClick={() => setEditor({ mode: 'remove', entry })}
            >
              <Trash2 aria-hidden="true" />
            </IconButton>
          </div>
        );
      },
    },
  ];
  return (
    <main>
      <Container width="crm" className={styles.page} inert={saving} aria-busy={saving}>
        <div className={styles.groups} role="group" aria-label={t('groups')}>
          {sections.map((id) => {
            const Icon = groupIcons[id];
            return (
              <Button
                key={id}
                variant="outline"
                className={styles.group}
                aria-pressed={id === selected}
                onClick={() => setSelected(id)}
              >
                <span className={styles.groupIcon}>
                  <Icon strokeWidth={1.5} aria-hidden="true" />
                </span>
                <span className={styles.copy}>
                  <span className={styles.title}>{nav(id)}</span>
                  <span className={styles.muted}>
                    {t('counts', { items: data[id].filter((entry) => entry.visible).length })}
                  </span>
                </span>
                {id === selected && <Check className={styles.check} aria-hidden="true" />}
              </Button>
            );
          })}
        </div>
        <SplitLayout
          ratio="primary-wide"
          className={styles.workspace}
          primary={
            <Card className={styles.tableCard}>
              <div className={styles.toolbar}>
                <h2 className={styles.title}>{t('menu')}</h2>
                <Button size="sm" onClick={() => setEditor({ mode: 'edit' })}>
                  <Plus aria-hidden="true" className={styles.icon} />
                  {t('newItem')}
                </Button>
              </div>
              <DataTable
                label={t('menu')}
                rows={entries}
                rowKey={(entry) => entry.id}
                columns={columns}
              />
            </Card>
          }
          secondary={<MenuPreview title={nav(selected)} items={visible.map(label)} />}
        />
        <p className={styles.muted}>{t('standardHint')}</p>
      </Container>
      {editor?.mode === 'remove' && (
        <Dialog
          open
          title={t('removeItem')}
          onOpenChange={(open) => {
            if (!open && !saving) setEditor(null);
          }}
          footer={
            <>
              <Button variant="outline" disabled={saving} onClick={() => setEditor(null)}>
                {common('cancel')}
              </Button>
              <Button
                variant="danger"
                loading={saving}
                onClick={() => void update(entries.filter((entry) => entry.id !== editor.entry.id))}
              >
                {t('delete')}
              </Button>
            </>
          }
        >
          {t('confirm', { name: label(editor.entry) })}
        </Dialog>
      )}
      {editor?.mode === 'edit' && (
        <MenuItemEditor
          saving={saving}
          group={nav(selected)}
          entry={editor.entry}
          onApply={apply}
          onClose={() => {
            if (!saving) setEditor(null);
          }}
        />
      )}
    </main>
  );
}

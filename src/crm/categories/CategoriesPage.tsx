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
  Link2,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Container } from '@/shared/ui/Container';
import { DataTable, type DataColumn } from '@/shared/ui/DataTable';
import { Dialog } from '@/shared/ui/Dialog';
import { EmptyState } from '@/shared/ui/EmptyState';
import { FilterGroup } from '@/shared/ui/FilterGroup';
import { IconButton } from '@/shared/ui/IconButton';
import { SplitLayout } from '@/shared/ui/SplitLayout';
import { previewBouquets } from '@/shop/catalog/previewBouquets';
import { CategoryEditor } from './CategoryEditor';
import { useToast } from '@/shared/ui/Toast';
import {
  saveSection,
  sections,
  type MenuEntry,
  type MenuData,
  type MenuSection,
} from '@/domains/menu/menu';
import type { SupabaseClient } from '@supabase/supabase-js';
import { MenuPreview } from './MenuPreview';
import styles from './CategoriesPage.module.css';

const groupIcons = { compositions: Flower2, gifts: Gift, occasions: CalendarHeart };
const photos: Record<string, StaticImageData> = {
  signature: previewBouquets.blush.image,
  mono: previewBouquets.ivory.image,
  vases: previewBouquets.sage.image,
  dried: previewBouquets.dried.image,
};
type Panel = 'categories' | 'menu';
type Editor =
  { mode: 'category' | 'link'; entry?: MenuEntry } | { mode: 'remove'; entry: MenuEntry };

export function CategoriesPage({
  initialMenu,
  client,
}: {
  initialMenu: MenuData;
  client: SupabaseClient;
}) {
  const t = useTranslations('crm.categories');
  const nav = useTranslations('shop.layout.navigation');
  const common = useTranslations('common');
  const locale = useLocale();
  const toast = useToast();
  const [data, setData] = useState(initialMenu);
  const [saving, setSaving] = useState(false);
  const groups = sections.map((id) => ({ id, label: id, entries: data[id] }));
  const [selected, setSelected] = useState<MenuSection>('compositions');
  const [panel, setPanel] = useState<Panel>('categories');
  const [editor, setEditor] = useState<Editor | null>(null);
  const group = groups.find(({ id }) => id === selected)!;
  const categories = group.entries.filter((entry) => !entry.href);
  const menu = group.entries.filter((entry) => entry.visible);
  const rows = panel === 'categories' ? categories : menu;
  const groupTitle = nav(group.label);
  const label = (entry: MenuEntry) => (locale === 'uk' ? entry.uk : entry.en);
  const add = () => setEditor({ mode: panel === 'categories' ? 'category' : 'link' });

  async function update(entries: MenuEntry[]) {
    if (saving) return;
    setSaving(true);
    try {
      setData(await saveSection(client, selected, group.entries, entries));
      setEditor(null);
      toast({ variant: 'success', message: t('saved') });
    } catch (error) {
      const conflict =
        error && typeof error === 'object' && 'code' in error && error.code === 'PT409';
      toast({ variant: 'error', message: conflict ? t('conflict') : t('saveFailed') });
    } finally {
      setSaving(false);
    }
  }

  function apply(entry: MenuEntry) {
    update(
      group.entries.some((item) => item.id === entry.id)
        ? group.entries.map((item) => (item.id === entry.id ? entry : item))
        : [...group.entries, entry],
    );
  }

  function move(entry: MenuEntry, offset: number) {
    const next = [...group.entries];
    const target = menu[menu.indexOf(entry) + offset];
    if (!target) return;
    const from = next.indexOf(entry);
    const to = next.indexOf(target);
    next[from] = target;
    next[to] = entry;
    update(next);
  }

  const nameColumn: DataColumn<MenuEntry> = {
    id: 'name',
    rowHeader: true,
    label: panel === 'categories' ? t('category') : t('item'),
    render: (entry) => {
      const image = photos[entry.slug ?? ''];
      const Icon = entry.href ? Link2 : groupIcons[selected];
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
  };

  const middleColumn: DataColumn<MenuEntry> =
    panel === 'categories'
      ? {
          id: 'visibility',
          label: t('visibility'),
          render: (entry) => (
            <Badge variant={entry.visible ? 'botanical' : 'neutral'}>
              {entry.visible ? t('shown') : t('hidden')}
            </Badge>
          ),
        }
      : {
          id: 'order',
          label: t('order'),
          render: (entry) => (
            <div className={styles.tools}>
              <IconButton
                variant="ghost"
                size="sm"
                aria-label={t('up', { name: label(entry) })}
                disabled={entry === menu[0]}
                onClick={() => move(entry, -1)}
              >
                <ArrowUp aria-hidden="true" />
              </IconButton>
              <IconButton
                variant="ghost"
                size="sm"
                aria-label={t('down', { name: label(entry) })}
                disabled={entry === menu.at(-1)}
                onClick={() => move(entry, 1)}
              >
                <ArrowDown aria-hidden="true" />
              </IconButton>
            </div>
          ),
        };

  const actionsColumn: DataColumn<MenuEntry> = {
    id: 'actions',
    label: t('actions'),
    render: (entry) => {
      const visibilityLabel = entry.visible
        ? t('hide', { name: label(entry) })
        : t('show', { name: label(entry) });
      const VisibilityIcon = entry.visible ? Eye : EyeOff;
      return (
        <div className={styles.actions}>
          {!entry.href && (
            <IconButton
              size="sm"
              variant="ghost"
              aria-label={visibilityLabel}
              title={visibilityLabel}
              onClick={() => apply({ ...entry, visible: !entry.visible })}
            >
              <VisibilityIcon aria-hidden="true" />
            </IconButton>
          )}
          <IconButton
            size="sm"
            variant="ghost"
            aria-label={t('edit', { name: label(entry) })}
            title={t('edit', { name: label(entry) })}
            onClick={() => setEditor({ mode: entry.href ? 'link' : 'category', entry })}
          >
            <Pencil aria-hidden="true" />
          </IconButton>
          {(panel === 'categories' || entry.href) && (
            <IconButton
              size="sm"
              variant="ghost"
              aria-label={t('remove', { name: label(entry) })}
              title={t('remove', { name: label(entry) })}
              onClick={() => setEditor({ mode: 'remove', entry })}
            >
              <Trash2 aria-hidden="true" />
            </IconButton>
          )}
        </div>
      );
    },
  };

  return (
    <main>
      <Container width="crm" className={styles.page} inert={saving} aria-busy={saving}>
        <div className={styles.groups} role="group" aria-label={t('groups')}>
          {groups.map(({ id, label, entries }) => {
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
                  <span className={styles.title}>{nav(label)}</span>
                  <span className={styles.muted}>
                    {t('counts', {
                      categories: entries.filter((entry) => !entry.href).length,
                      items: entries.filter((entry) => entry.visible).length,
                    })}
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
                <FilterGroup
                  label={t('panel')}
                  value={panel}
                  options={[
                    { value: 'categories', label: t('categories') },
                    { value: 'menu', label: t('menu') },
                  ]}
                  onChange={setPanel}
                />
                <Button size="sm" onClick={add}>
                  <Plus aria-hidden="true" className={styles.icon} />
                  {panel === 'categories' ? t('newCategory') : t('newLink')}
                </Button>
              </div>
              {rows.length ? (
                <DataTable
                  label={t(panel)}
                  rows={rows}
                  rowKey={({ id }) => id}
                  columns={[nameColumn, middleColumn, actionsColumn]}
                />
              ) : (
                <div className={styles.empty}>
                  <EmptyState
                    title={t('emptyTitle')}
                    description={t('emptyDescription')}
                    icon={<Flower2 aria-hidden="true" />}
                  />
                </div>
              )}
            </Card>
          }
          secondary={<MenuPreview title={groupTitle} items={menu.map(label)} />}
        />
      </Container>
      {editor &&
        (editor.mode === 'remove' ? (
          <Dialog
            open
            onOpenChange={(open) => {
              if (!open && !saving) setEditor(null);
            }}
            title={editor.entry.href ? t('removeLink') : t('removeCategory')}
            footer={
              <>
                <Button variant="outline" onClick={() => setEditor(null)}>
                  {common('cancel')}
                </Button>
                <Button
                  disabled={saving}
                  variant="danger"
                  onClick={() => update(group.entries.filter(({ id }) => id !== editor.entry.id))}
                >
                  {t('delete')}
                </Button>
              </>
            }
          >
            {t('confirm', { name: label(editor.entry) })}
          </Dialog>
        ) : (
          <CategoryEditor
            saving={saving}
            group={groupTitle}
            link={editor.mode === 'link'}
            entry={editor.entry}
            onApply={apply}
            onClose={() => {
              if (!saving) setEditor(null);
            }}
          />
        ))}
    </main>
  );
}

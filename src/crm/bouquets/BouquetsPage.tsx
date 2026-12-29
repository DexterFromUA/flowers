'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { useLocale, useTranslations } from 'next-intl';
import { Flower2, Plus, RefreshCw, Pencil } from 'lucide-react';
import { readMenu, type MenuData } from '@/domains/menu/menu';
import {
  compositionError,
  compositionInput,
  listCompositions,
  readComposition,
  saveComposition,
  type Composition,
  type CompositionList,
} from '@/domains/compositions/compositions';
import { CrmPageActions } from '@/crm/layout/CrmPageActions';
import { FilterGroup } from '@/shared/ui/FilterGroup';
import { Card } from '@/shared/ui/Card';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { ButtonLink } from '@/shared/ui/ButtonLink';
import { Select } from '@/shared/ui/Select';
import { DataTable } from '@/shared/ui/DataTable';
import { Dialog } from '@/shared/ui/Dialog';
import { Drawer } from '@/shared/ui/Drawer';
import { EmptyState } from '@/shared/ui/EmptyState';
import { useToast } from '@/shared/ui/Toast';
import { formatMoney, formatNumber } from '@/shared/lib/formatters';
import { CrmWorkspace, CrmSearch } from '@/crm/workspace/CrmWorkspace';
import type { CompositionConfig } from './CompositionEditorContent';
import { EstimatePanel } from './RecipeEditor';
import { CompositionHistory } from './CompositionHistory';
import styles from './Compositions.module.css';
import workspace from '@/crm/workspace/Workspace.module.css';

export function BouquetsPage({ config }: { config: CompositionConfig }) {
  const t = useTranslations('crm.compositions');
  const locale = useLocale();
  const toast = useToast();
  const [client] = useState(() =>
    config
      ? createClient(config.url, config.publishableKey, {
          auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
        })
      : null,
  );
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [menuFilter, setMenuFilter] = useState('');
  const [availability, setAvailability] = useState('all');
  const [page, setPage] = useState(0);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<(CompositionList & { key: string }) | null>(null);
  const [menu, setMenu] = useState<MenuData | null>(null);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [details, setDetails] = useState<Composition | null>(null);
  const [detailFailed, setDetailFailed] = useState(false);
  const [archiveDialog, setArchiveDialog] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState('');
  const requestKey = JSON.stringify([search, status, menuFilter, availability, page, revision]);
  const stale = result?.key !== requestKey;
  useEffect(() => {
    if (!client) return;
    let active = true;
    const timer = setTimeout(() => {
      setFailed(false);
      Promise.all([
        listCompositions(client, { search, status, menu: menuFilter, availability, page }),
        readMenu(client, 'read_crm_menu'),
      ]).then(
        ([data, navigation]) => {
          if (!active) return;
          if (data.total > 0 && page * 25 >= data.total) {
            setPage(Math.ceil(data.total / 25) - 1);
            return;
          }
          setResult({ ...data, key: requestKey });
          setMenu(navigation);
        },
        () => {
          if (active) setFailed(true);
        },
      );
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [client, search, status, menuFilter, availability, page, revision, requestKey]);
  useEffect(() => {
    if (!client || !selected) return;
    let active = true;
    readComposition(client, selected).then(
      (entry) => {
        if (active) {
          setDetails(entry);
          setDetailFailed(!entry);
        }
      },
      () => {
        if (active) setDetailFailed(true);
      },
    );
    return () => {
      active = false;
    };
  }, [client, selected, revision]);
  function open(id: string) {
    setSelected(id);
    setDetails(null);
    setDetailFailed(false);
    setActionError('');
  }
  async function archive() {
    if (!client || !details || saving) return;
    setSaving(true);
    setActionError('');
    try {
      const entry = await saveComposition(
        client,
        details.id,
        details.version,
        {
          ...compositionInput(details),
          status: details.status === 'archived' ? 'draft' : 'archived',
        },
        crypto.randomUUID(),
      );
      setDetails(entry);
      setArchiveDialog(false);
      setRevision((v) => v + 1);
      toast({ variant: 'success', message: t('saved') });
    } catch (error) {
      setActionError(t(compositionError(error)));
    } finally {
      setSaving(false);
    }
  }
  const menus = menu ? [...menu.compositions, ...menu.occasions].filter((m) => !m.isDefault) : [];
  return (
    <CrmWorkspace preview={false} className={styles.compositionWorkspace}>
      {!client ? (
        <Card>
          <p role="alert">{t('notConfigured')}</p>
        </Card>
      ) : (
        <>
          <CrmPageActions>
            {' '}
            <div className={styles.actions}>
              <ButtonLink href="/crm/bouquets/new">
                <Plus />
                {t('create')}
              </ButtonLink>
              <Button variant="outline" onClick={() => setRevision((v) => v + 1)}>
                <RefreshCw />
                {t('refresh')}
              </Button>
            </div>
          </CrmPageActions>
          <Card layout="flush" aria-busy={stale && !failed}>
            <div className={[workspace.toolbar, styles.listToolbar].join(' ')}>
              <CrmSearch
                hideLabel
                value={search}
                label={t('search')}
                onChange={(value) => {
                  setSearch(value);
                  setPage(0);
                }}
              />
              <FilterGroup
                label={t('status')}
                size="md"
                value={status}
                onChange={(value) => {
                  setStatus(value);
                  setPage(0);
                }}
                options={(['all', 'published', 'draft', 'archived'] as const).map((value) => ({
                  value,
                  label: value === 'all' ? t('allStatuses') : t(`statuses.${value}`),
                }))}
              />
              <div className={styles.filters}>
                <Select
                  aria-label={t('availability')}
                  value={availability}
                  onChange={(e) => {
                    setAvailability(e.target.value);
                    setPage(0);
                  }}
                >
                  <option value="all">{t('anyAvailability')}</option>
                  <option value="available">{t('available')}</option>
                  <option value="blocked">{t('blocked')}</option>
                </Select>
                {menus.length > 0 && (
                  <Select
                    aria-label={t('menu')}
                    value={menuFilter}
                    onChange={(e) => {
                      setMenuFilter(e.target.value);
                      setPage(0);
                    }}
                  >
                    <option value="">{t('allMenus')}</option>
                    {menus.map((m) => (
                      <option key={m.id} value={m.id}>
                        {locale === 'uk' ? m.uk : m.en}
                      </option>
                    ))}
                  </Select>
                )}
              </div>
            </div>
            {failed ? (
              <div className={workspace.empty}>
                <p role="alert">{t('loadFailed')}</p>
                <Button variant="outline" onClick={() => setRevision((v) => v + 1)}>
                  {t('refresh')}
                </Button>
              </div>
            ) : stale ? (
              <div className={workspace.empty}>
                <p role="status">{t('loading')}</p>
              </div>
            ) : result?.items.length ? (
              <DataTable
                label={t('title')}
                rows={result.items}
                rowKey={(r) => r.id}
                onRowClick={(r) => open(r.id)}
                columns={[
                  {
                    id: 'name',
                    label: t('composition'),
                    rowHeader: true,
                    render: (entry) => (
                      <div className={styles.catalogProduct}>
                        {entry.images[0] ? (
                          <Image
                            src={entry.images[0].url}
                            width={48}
                            height={48}
                            unoptimized
                            alt=""
                            className={styles.catalogThumbnail}
                          />
                        ) : (
                          <span className={styles.placeholder}>
                            <Flower2 aria-hidden="true" />
                          </span>
                        )}
                        <div className={styles.productCopy}>
                          <span>{locale === 'uk' ? entry.name_uk : entry.name_en}</span>
                          {(locale === 'uk' ? entry.description_uk : entry.description_en) && (
                            <small>
                              {locale === 'uk' ? entry.description_uk : entry.description_en}
                            </small>
                          )}
                        </div>
                      </div>
                    ),
                  },
                  {
                    id: 'type',
                    label: t('productType'),
                    render: (entry) => (
                      <span className={styles.muted}>
                        {t(`productTypes.${entry.product_type}`)}
                      </span>
                    ),
                  },
                  {
                    id: 'price',
                    label: t('price'),
                    render: (entry) => (
                      <span className={styles.catalogPrice}>
                        {entry.min_price === null
                          ? '—'
                          : entry.min_price === entry.max_price
                            ? formatMoney(entry.min_price, locale)
                            : formatMoney(entry.min_price, locale) +
                              ' – ' +
                              formatMoney(entry.max_price!, locale)}
                      </span>
                    ),
                  },
                  {
                    id: 'availability',
                    label: t('canMake'),
                    className: styles.catalogQuantity,
                    render: (entry) => formatNumber(entry.available, locale),
                  },
                  {
                    id: 'status',
                    label: t('status'),
                    render: (entry) => (
                      <Badge variant={entry.status === 'published' ? 'botanical' : 'neutral'}>
                        {t(`statuses.${entry.status}`)}
                      </Badge>
                    ),
                  },
                  {
                    id: 'actions',
                    label: t('actions'),
                    render: (entry) => (
                      <ButtonLink
                        href={'/crm/bouquets/' + entry.id}
                        variant="outline"
                        size="sm"
                        aria-label={
                          t('edit') + ' ' + (locale === 'uk' ? entry.name_uk : entry.name_en)
                        }
                      >
                        <Pencil aria-hidden="true" />
                        {t('edit')}
                      </ButtonLink>
                    ),
                  },
                ]}
              />
            ) : (
              <div className={workspace.empty}>
                <EmptyState
                  title={t('emptyTitle')}
                  description={t('emptyDescription')}
                  action={<ButtonLink href="/crm/bouquets/new">{t('create')}</ButtonLink>}
                />
              </div>
            )}
            {result && !stale && (
              <div className={styles.pagination}>
                <p className={styles.muted}>{t('results', { count: result.total })}</p>
                <div className={styles.actions}>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === 0}
                    onClick={() => setPage((v) => v - 1)}
                  >
                    {t('previous')}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={(page + 1) * 25 >= result.total}
                    onClick={() => setPage((v) => v + 1)}
                  >
                    {t('next')}
                  </Button>
                </div>
              </div>
            )}
          </Card>
          <Drawer
            open={Boolean(selected) && !archiveDialog}
            title={details ? (locale === 'uk' ? details.name_uk : details.name_en) : t('details')}
            onOpenChange={(value) => {
              if (!value) setSelected(null);
            }}
            footer={
              details && (
                <div className={styles.actions}>
                  <ButtonLink href={'/crm/bouquets/' + details.id}>{t('edit')}</ButtonLink>
                  <ButtonLink href={'/crm/bouquets/new?duplicate=' + details.id} variant="outline">
                    {t('duplicate')}
                  </ButtonLink>
                  <Button variant="ghost" onClick={() => setArchiveDialog(true)}>
                    {details.status === 'archived' ? t('restore') : t('archive')}
                  </Button>
                </div>
              )
            }
          >
            {detailFailed ? (
              <div role="alert">
                <p>{t('loadFailed')}</p>
                <Button variant="outline" onClick={() => setRevision((v) => v + 1)}>
                  {t('refresh')}
                </Button>
              </div>
            ) : !details ? (
              <p role="status">{t('loading')}</p>
            ) : (
              <div className={styles.stack}>
                {details.images[0] && (
                  <Image
                    src={details.images[0].url}
                    width={640}
                    height={480}
                    unoptimized
                    alt={locale === 'uk' ? details.name_uk : details.name_en}
                    className={workspace.hero}
                  />
                )}
                <Badge>{t(`statuses.${details.status}`)}</Badge>
                <p className={styles.copy}>
                  {locale === 'uk' ? details.description_uk : details.description_en}
                </p>
                {details.status === 'published' && (
                  <ButtonLink variant="outline" href={'/bouquets/' + details.slug}>
                    {t('viewShop')}
                  </ButtonLink>
                )}
                <p className={styles.muted}>{t('sharedStockHint')}</p>
                {details.variants.map((v) => (
                  <Card key={v.id}>
                    <h3>
                      {locale === 'uk' ? v.name_uk : v.name_en} · {formatMoney(v.price, locale)}
                    </h3>
                    <EstimatePanel estimate={v.estimate} price={v.price} />
                  </Card>
                ))}
                <CompositionHistory client={client} id={details.id} revision={details.version} />
              </div>
            )}
          </Drawer>
          <Dialog
            open={archiveDialog}
            title={details?.status === 'archived' ? t('restore') : t('archive')}
            onOpenChange={(value) => {
              if (!saving) setArchiveDialog(value);
            }}
            footer={
              <div className={styles.actions}>
                <Button variant="outline" disabled={saving} onClick={() => setArchiveDialog(false)}>
                  {t('cancel')}
                </Button>
                <Button loading={saving} onClick={() => void archive()}>
                  {t('confirm')}
                </Button>
              </div>
            }
          >
            <p>{t('archiveHint')}</p>
            {actionError && (
              <p role="alert" className={styles.error}>
                {actionError}
              </p>
            )}
          </Dialog>
        </>
      )}
    </CrmWorkspace>
  );
}

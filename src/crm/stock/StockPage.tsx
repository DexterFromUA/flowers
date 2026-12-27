'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { createClient } from '@supabase/supabase-js';
import { Plus, RefreshCw } from 'lucide-react';
import { Card } from '@/shared/ui/Card';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { DataTable } from '@/shared/ui/DataTable';
import { Dialog } from '@/shared/ui/Dialog';
import { Select } from '@/shared/ui/Select';
import { EmptyState } from '@/shared/ui/EmptyState';
import { MetricCard } from '@/shared/ui/MetricCard';
import { FilterGroup } from '@/shared/ui/FilterGroup';
import { useToast } from '@/shared/ui/Toast';
import { formatMoney, formatNumber } from '@/shared/lib/formatters';
import {
  archiveFlower,
  flowerKinds,
  listFlowers,
  stockError,
  stockPageSize,
  type Flower,
  type StockBatch,
  type MovementKind,
} from '@/domains/stock/stock';
import { CrmWorkspace, CrmSearch, CrmEmptyResults } from '@/crm/workspace/CrmWorkspace';
import { FlowerForm } from './FlowerForm';
import { MovementForm } from './MovementForm';
import { BatchCostForm } from './BatchCostForm';
import { FlowerDetails } from './FlowerDetails';
import styles from './Stock.module.css';
import workspace from '@/crm/workspace/Workspace.module.css';

type Editor =
  | { mode: 'create' }
  | { mode: 'batch_cost'; flower: Flower; batch: StockBatch }
  | { mode: 'details' | 'edit' | 'archive' | MovementKind; flower: Flower };
type StockResult = Awaited<ReturnType<typeof listFlowers>>;

export function StockPage({ config }: { config: { url: string; publishableKey: string } | null }) {
  const t = useTranslations('crm.stock');
  const common = useTranslations('common');
  const locale = useLocale();
  const toast = useToast();
  const [client] = useState(
    () =>
      config &&
      createClient(config.url, config.publishableKey, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      }),
  );
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<'all' | Flower['kind']>('all');
  const [status, setStatus] = useState<'active' | 'low' | 'archived'>('active');
  const [page, setPage] = useState(0);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<(StockResult & { key: string }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [archiving, setArchiving] = useState(false);
  const [archiveError, setArchiveError] = useState(false);

  const requestKey = JSON.stringify([query, kind, status, page, revision]);
  const stale = result?.key !== requestKey;

  useEffect(() => {
    if (!client) return;
    let active = true;
    const timer = setTimeout(() => {
      setLoading(true);
      setFailed(false);
      listFlowers(client, { query, kind, status, page })
        .then((data) => {
          if (!active) return;
          if (data.total > 0 && page * stockPageSize >= data.total) {
            setPage(Math.ceil(data.total / stockPageSize) - 1);
            return;
          }
          setResult({ ...data, key: requestKey });
          setLoading(false);
        })
        .catch(() => {
          if (active) {
            setFailed(true);
            setLoading(false);
          }
        });
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [client, query, kind, status, page, revision, requestKey]);

  function saved(flower: Flower) {
    setEditor({ mode: 'details', flower });
    setRevision((value) => value + 1);
    toast({ variant: 'success', message: t('saved') });
  }
  function reset() {
    setQuery('');
    setKind('all');
    setStatus('active');
    setPage(0);
  }
  async function archive() {
    if (!client || !editor || editor.mode !== 'archive' || archiving) return;
    setArchiving(true);
    setArchiveError(false);
    try {
      saved(await archiveFlower(client, editor.flower, !editor.flower.archived));
    } catch (error) {
      setArchiveError(true);
      toast({ variant: 'error', message: t(stockError(error)) });
    } finally {
      setArchiving(false);
    }
  }
  const summary = result?.summary;
  return (
    <CrmWorkspace description={t('description')} preview={false}>
      {!client ? (
        <Card>
          <p role="alert">{t('notConfigured')}</p>
        </Card>
      ) : (
        <>
          <div className={workspace.metrics}>
            <MetricCard
              label={t('total')}
              value={summary ? formatNumber(summary.quantity, locale) : '—'}
            />
            <MetricCard
              label={t('reserved')}
              value={summary ? formatNumber(summary.reserved, locale) : '—'}
            />
            <MetricCard
              label={t('needsRestock')}
              value={summary ? formatNumber(summary.low, locale) : '—'}
            />
          </div>
          <div className={workspace.intro}>
            <Button onClick={() => setEditor({ mode: 'create' })}>
              <Plus aria-hidden="true" className={styles.icon} />
              {t('newFlower')}
            </Button>
            <Button
              variant="outline"
              disabled={loading || stale}
              onClick={() => setRevision((value) => value + 1)}
            >
              <RefreshCw aria-hidden="true" className={styles.icon} />
              {t('refresh')}
            </Button>
          </div>
          <Card className={workspace.tableCard} aria-busy={loading || stale}>
            <div className={workspace.toolbar}>
              <CrmSearch
                value={query}
                onChange={(value) => {
                  setQuery(value);
                  setPage(0);
                }}
                label={t('search')}
              />
              <div className={styles.filters}>
                <Select
                  label={t('type')}
                  value={kind}
                  onChange={(event) => {
                    setKind(event.target.value as typeof kind);
                    setPage(0);
                  }}
                >
                  <option value="all">{t('allTypes')}</option>
                  {flowerKinds.map((value) => (
                    <option value={value} key={value}>
                      {t(`types.${value}`)}
                    </option>
                  ))}
                </Select>
                <FilterGroup
                  size="md"
                  label={t('filter')}
                  value={status}
                  onChange={(value) => {
                    setStatus(value);
                    setPage(0);
                  }}
                  options={[
                    { value: 'active', label: t('active') },
                    { value: 'low', label: t('low') },
                    { value: 'archived', label: t('archived') },
                  ]}
                />
              </div>
            </div>
            {failed ? (
              <div className={workspace.empty}>
                <p role="alert" className={styles.error}>
                  {t('loadFailed')}
                </p>
                <Button variant="outline" onClick={() => setRevision((value) => value + 1)}>
                  {common('retry')}
                </Button>
              </div>
            ) : !result || stale ? (
              <div className={workspace.empty}>
                <p role="status">{common('loading')}</p>
              </div>
            ) : result.items.length ? (
              <DataTable
                label={t('title')}
                rows={result.items}
                onRowClick={(flower) => setEditor({ mode: 'details', flower })}
                rowKey={(flower) => flower.id}
                columns={[
                  {
                    id: 'flower',
                    label: t('flower'),
                    rowHeader: true,
                    render: (flower) => (
                      <>
                        <span>{locale === 'uk' ? flower.name_uk : flower.name_en}</span>
                        {(flower.variety || flower.color) && (
                          <span className={styles.itemMeta}>
                            {[flower.variety, flower.color].filter(Boolean).join(' · ')}
                          </span>
                        )}
                      </>
                    ),
                  },
                  { id: 'type', label: t('type'), render: (flower) => t(`types.${flower.kind}`) },
                  {
                    id: 'price',
                    label: t('salePrice'),
                    className: workspace.nowrap,
                    render: (flower) => formatMoney(flower.sale_price, locale),
                  },
                  {
                    id: 'quantity',
                    label: t('quantity'),
                    render: (flower) => formatNumber(flower.quantity, locale),
                  },
                  {
                    id: 'reserved',
                    label: t('reserved'),
                    render: (flower) => formatNumber(flower.reserved, locale),
                  },
                  {
                    id: 'available',
                    label: t('available'),
                    render: (flower) => <strong>{formatNumber(flower.available, locale)}</strong>,
                  },
                  {
                    id: 'minimum',
                    label: t('minimum'),
                    render: (flower) => formatNumber(flower.minimum, locale),
                  },
                  {
                    id: 'status',
                    label: t('status'),
                    render: (flower) => (
                      <Badge
                        variant={
                          flower.archived ? 'neutral' : flower.needs_restock ? 'brand' : 'botanical'
                        }
                      >
                        {flower.archived
                          ? t('archived')
                          : flower.needs_restock
                            ? t('low')
                            : t('enough')}
                      </Badge>
                    ),
                  },
                ]}
              />
            ) : query || kind !== 'all' || status !== 'active' ? (
              <CrmEmptyResults onReset={reset} />
            ) : (
              <div className={workspace.empty}>
                <EmptyState
                  title={t('emptyTitle')}
                  description={t('emptyDescription')}
                  action={
                    <Button onClick={() => setEditor({ mode: 'create' })}>{t('newFlower')}</Button>
                  }
                />
              </div>
            )}
            {result && !stale && !failed && (
              <div className={styles.pagination}>
                <span className={workspace.muted}>
                  {t('results', { count: result.total })}
                  {loading && ' · ' + common('loading')}
                </span>
                <div className={styles.actions}>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={loading || page === 0}
                    onClick={() => setPage((value) => value - 1)}
                  >
                    {t('previous')}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={loading || (page + 1) * stockPageSize >= result.total}
                    onClick={() => setPage((value) => value + 1)}
                  >
                    {t('next')}
                  </Button>
                </div>
              </div>
            )}
          </Card>
          {editor?.mode === 'create' && (
            <FlowerForm client={client} onSaved={saved} onClose={() => setEditor(null)} />
          )}
          {editor?.mode === 'edit' && (
            <FlowerForm
              client={client}
              flower={editor.flower}
              onSaved={saved}
              onClose={() => setEditor({ mode: 'details', flower: editor.flower })}
            />
          )}
          {editor?.mode === 'details' && (
            <FlowerDetails
              client={client}
              flower={editor.flower}
              onClose={() => setEditor(null)}
              onEdit={() => setEditor({ mode: 'edit', flower: editor.flower })}
              onMove={(mode) => setEditor({ mode, flower: editor.flower })}
              onConfirmCost={(batch) =>
                setEditor({ mode: 'batch_cost', flower: editor.flower, batch })
              }
              onArchive={() => {
                setArchiveError(false);
                setEditor({ mode: 'archive', flower: editor.flower });
              }}
            />
          )}
          {editor &&
            (editor.mode === 'receipt' ||
              editor.mode === 'write_off' ||
              editor.mode === 'recount') && (
              <MovementForm
                key={editor.mode}
                client={client}
                flower={editor.flower}
                kind={editor.mode}
                onSaved={saved}
                onClose={() => setEditor({ mode: 'details', flower: editor.flower })}
              />
            )}
          {editor?.mode === 'batch_cost' && (
            <BatchCostForm
              client={client}
              flower={editor.flower}
              batch={editor.batch}
              onSaved={saved}
              onClose={() => setEditor({ mode: 'details', flower: editor.flower })}
            />
          )}
          {editor?.mode === 'archive' && (
            <Dialog
              open
              title={editor.flower.archived ? t('restoreTitle') : t('archiveTitle')}
              onOpenChange={(open) => {
                if (!open && !archiving) setEditor({ mode: 'details', flower: editor.flower });
              }}
              footer={
                <div className={styles.actions}>
                  <Button
                    variant="outline"
                    disabled={archiving}
                    onClick={() => setEditor({ mode: 'details', flower: editor.flower })}
                  >
                    {common('cancel')}
                  </Button>
                  <Button loading={archiving} onClick={archive}>
                    {editor.flower.archived ? t('restore') : t('archive')}
                  </Button>
                </div>
              }
            >
              <p>{t('archiveDescription')}</p>
              {archiveError && (
                <p role="alert" className={styles.error}>
                  {t('saveFailed')}
                </p>
              )}
            </Dialog>
          )}
        </>
      )}
    </CrmWorkspace>
  );
}

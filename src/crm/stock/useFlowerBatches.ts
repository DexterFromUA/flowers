'use client';

import { useEffect, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { flowerBatches, type StockBatch } from '@/domains/stock/stock';

export function useFlowerBatches(
  client: SupabaseClient,
  flowerId: string,
  { includeEmpty, enabled = true }: { includeEmpty: boolean; enabled?: boolean },
) {
  const [batches, setBatches] = useState<StockBatch[]>([]);
  const [loading, setLoading] = useState(enabled);
  const [failed, setFailed] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    flowerBatches(client, flowerId, includeEmpty)
      .then((result) => {
        if (active) {
          setBatches(result.items);
          setHasMore(result.hasMore);
          setFailed(false);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setFailed(true);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [client, flowerId, includeEmpty, enabled, revision]);
  async function loadMore() {
    if (loading) return;
    setLoading(true);
    setFailed(false);
    try {
      const result = await flowerBatches(client, flowerId, includeEmpty, batches.at(-1));
      setBatches((previous) => [...previous, ...result.items]);
      setHasMore(result.hasMore);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }
  function retry() {
    if (batches.length) {
      void loadMore();
      return;
    }
    setFailed(false);
    setLoading(true);
    setRevision((value) => value + 1);
  }
  return { batches, loading, failed, hasMore, loadMore, retry };
}

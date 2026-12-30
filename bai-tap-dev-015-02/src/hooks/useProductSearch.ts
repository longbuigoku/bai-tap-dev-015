import { useEffect, useState } from 'react';
import { Product, ProductFetcher, searchProducts } from '../data/products';

export interface UseProductSearchResult {
  results: Product[];
  resolvedQuery: string;
  loading: boolean;
  error: string | null;
  ignoredStaleCount: number;
}

/**
 * BUGGY INITIAL IMPLEMENTATION:
 * - Does not cancel superseded requests with AbortController.
 * - Does not verify that the resolving response corresponds to the latest query.
 * - A slow earlier request (e.g. "pro") resolving after a fast later request
 *   (e.g. "pro 16") overwrites state with stale data.
 */
export function useProductSearch(
  query: string,
  fetcher: ProductFetcher = searchProducts,
): UseProductSearchResult {
  const [results, setResults] = useState<Product[]>([]);
  const [resolvedQuery, setResolvedQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [ignoredStaleCount] = useState<number>(0);

  useEffect(() => {
    setLoading(true);
    setError(null);

    fetcher(query)
      .then((items) => {
        setResults(items);
        setResolvedQuery(query);
        setLoading(false);
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : 'Search failed';
        setError(message);
        setLoading(false);
      });
  }, [query, fetcher]);

  return { results, resolvedQuery, loading, error, ignoredStaleCount };
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  sku: string;
}

export interface SearchOptions {
  signal?: AbortSignal;
  delayMs?: number;
}

export type ProductFetcher = (
  query: string,
  options?: SearchOptions,
) => Promise<Product[]>;

export const PRODUCTS: readonly Product[] = [
  { id: 'p-01', name: 'MacBook Pro 14', category: 'Laptop', price: 1999, sku: 'APL-MBP14' },
  { id: 'p-02', name: 'MacBook Pro 16', category: 'Laptop', price: 2499, sku: 'APL-MBP16' },
  { id: 'p-03', name: 'MacBook Air M4', category: 'Laptop', price: 1199, sku: 'APL-MBA-M4' },
  { id: 'p-04', name: 'iPad Pro 13', category: 'Tablet', price: 1299, sku: 'APL-IPP13' },
  { id: 'p-05', name: 'AirPods Pro 2', category: 'Audio', price: 249, sku: 'APL-APP2' },
  { id: 'p-06', name: 'Pro Display XDR', category: 'Monitor', price: 4999, sku: 'APL-PDXDR' },
  { id: 'p-07', name: 'Studio Display', category: 'Monitor', price: 1599, sku: 'APL-STD27' },
  { id: 'p-08', name: 'Mechanical Keyboard Pro', category: 'Accessory', price: 189, sku: 'KEY-MKP' },
  { id: 'p-09', name: 'USB-C Hub 10-in-1', category: 'Accessory', price: 79, sku: 'ACC-HUB10' },
  { id: 'p-10', name: 'Ergonomic Mouse', category: 'Accessory', price: 99, sku: 'ACC-EM01' },
  { id: 'p-11', name: 'NVMe SSD 2TB', category: 'Storage', price: 169, sku: 'STR-NVME2' },
  { id: 'p-12', name: 'Thunderbolt 4 Dock', category: 'Accessory', price: 299, sku: 'ACC-TB4D' },
];

/**
 * Mirrors real full-text search latency: broader/shorter queries scan more rows
 * and therefore finish slower than more specific/longer queries.
 */
export function computeSimulatedDelay(query: string): number {
  const normalized = query.trim();
  if (normalized.length === 0) return 150;
  if (normalized.length <= 3) return 550;
  return 120;
}

function createAbortError(): DOMException {
  return new DOMException('The operation was aborted.', 'AbortError');
}

export function filterProducts(query: string): Product[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return [...PRODUCTS];
  }
  return PRODUCTS.filter(
    (product) =>
      product.name.toLowerCase().includes(normalized) ||
      product.category.toLowerCase().includes(normalized) ||
      product.sku.toLowerCase().includes(normalized),
  );
}

export function searchProducts(
  query: string,
  options: SearchOptions = {},
): Promise<Product[]> {
  const { signal, delayMs = computeSimulatedDelay(query) } = options;

  if (signal?.aborted) {
    return Promise.reject(createAbortError());
  }

  return new Promise<Product[]>((resolve, reject) => {
    const timer = setTimeout(() => {
      cleanup();
      resolve(filterProducts(query));
    }, delayMs);

    const onAbort = () => {
      clearTimeout(timer);
      cleanup();
      reject(createAbortError());
    };

    const cleanup = () => {
      signal?.removeEventListener('abort', onAbort);
    };

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

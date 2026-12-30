import { useState } from 'react';
import { ProductFetcher, searchProducts } from './data/products';
import { useProductSearch } from './hooks/useProductSearch';

export interface AppProps {
  fetcher?: ProductFetcher;
}

export function App({ fetcher = searchProducts }: AppProps) {
  const [query, setQuery] = useState<string>('');
  const { results, resolvedQuery, loading, error, ignoredStaleCount } =
    useProductSearch(query, fetcher);

  const isStale = !loading && query.trim() !== resolvedQuery.trim();

  const handleSimulateRace = () => {
    setQuery('pro');
    window.setTimeout(() => {
      setQuery('pro 16');
    }, 60);
  };

  return (
    <main className="container">
      <header className="hero">
        <p className="eyebrow">bai-tap-dev-015-02 · Bugfix & Guard</p>
        <h1>Product Catalog Search</h1>
        <p className="subtitle">
          Truy vấn ngắn (<code>pro</code>) mất 550ms, truy vấn cụ thể (
          <code>pro 16</code>) mất 120ms — mô phỏng chính xác race condition bất
          đồng bộ thường gặp trong production.
        </p>
      </header>

      <section className="controls">
        <label htmlFor="search-input" className="label">
          Tìm kiếm sản phẩm
        </label>
        <div className="input-row">
          <input
            id="search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ví dụ: pro, pro 16, macbook, ssd..."
          />
          <button
            type="button"
            className="btn-primary"
            onClick={handleSimulateRace}
          >
            Simulate Race (&apos;pro&apos; → &apos;pro 16&apos;)
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setQuery('')}
          >
            Xóa
          </button>
        </div>

        <div className="status-bar" role="status" aria-live="polite">
          <span className="badge">
            Query đang nhập: <strong>{query || '(rỗng)'}</strong>
          </span>
          <span className={`badge ${isStale ? 'badge-danger' : 'badge-ok'}`}>
            Kết quả của query: <strong>{resolvedQuery || '(rỗng)'}</strong>
          </span>
          <span className="badge badge-info">
            Phản hồi cũ bị chặn: <strong data-testid="stale-count">{ignoredStaleCount}</strong>
          </span>
          {loading && <span className="loading-dot">Đang tìm kiếm...</span>}
        </div>

        {isStale && (
          <p className="alert-danger" role="alert">
            Phát hiện lệch dữ liệu! UI đang hiện kết quả cho &ldquo;
            {resolvedQuery}&rdquo; dù query hiện tại là &ldquo;{query}&rdquo;.
          </p>
        )}

        {error && (
          <p className="alert-danger" role="alert">
            Lỗi tìm kiếm: {error}
          </p>
        )}
      </section>

      <section aria-label="Danh sách sản phẩm">
        <p className="result-count">
          Hiển thị <strong>{results.length}</strong> sản phẩm
        </p>

        {results.length === 0 && !loading ? (
          <div className="empty-state">Không tìm thấy sản phẩm phù hợp.</div>
        ) : (
          <ul className="grid">
            {results.map((product) => (
              <li key={product.id} className="card">
                <div className="card-head">
                  <span className="category">{product.category}</span>
                  <span className="sku">{product.sku}</span>
                </div>
                <h2>{product.name}</h2>
                <p className="price">${product.price.toLocaleString('en-US')}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

export default App;

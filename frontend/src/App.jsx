import { useEffect, useMemo, useState } from 'react';
import { getCategories, getProducts } from './api';

const INITIAL_PAGE_SIZE = 20;

export default function App() {
  const [categories, setCategories] = useState(['All']);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [products, setProducts] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [snapshot, setSnapshot] = useState('');

  const title = useMemo(() => {
    return selectedCategory === 'All'
      ? 'All Products'
      : `${selectedCategory} Products`;
  }, [selectedCategory]);

  useEffect(() => {
    async function loadCategories() {
      try {
        const data = await getCategories();
        setCategories(['All', ...data.categories]);
      } catch (err) {
        setError(err.message);
      }
    }

    loadCategories();
  }, []);

  useEffect(() => {
    async function loadFirstPage() {
      setLoading(true);
      setError('');
      try {
        const data = await getProducts({ category: selectedCategory, limit: INITIAL_PAGE_SIZE });
        setProducts(data.products);
        setNextCursor(data.nextCursor);
        setSnapshot(data.snapshot || '');
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadFirstPage();
  }, [selectedCategory]);

  async function loadMore() {
    if (!nextCursor) return;
    setLoadingMore(true);
    setError('');

    try {
      const data = await getProducts({
        category: selectedCategory,
        cursor: nextCursor,
        limit: INITIAL_PAGE_SIZE
      });

      setProducts((prev) => [...prev, ...data.products]);
      setNextCursor(data.nextCursor);
      setSnapshot(data.snapshot || snapshot);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingMore(false);
    }
  }

  function onCategoryChange(event) {
    setSelectedCategory(event.target.value);
    setProducts([]);
    setNextCursor(null);
    setError('');
  }

  return (
    <div className="page">
      <div className="shell">
        <header className="hero">
          <div>
            <p className="eyebrow">Simple product browser</p>
            <h1>{title}</h1>
            <p className="subtitle">
              Browse products with category filter and fast cursor pagination.
            </p>
          </div>

          <div className="metaCard">
            <span className="metaLabel">Shown</span>
            <strong>{products.length}</strong>
            <span className="metaHint">
              {snapshot ? `Snapshot: ${new Date(snapshot).toLocaleString()}` : 'Live data'}
            </span>
          </div>
        </header>

        <section className="toolbar">
          <label className="filter">
            <span>Category</span>
            <select value={selectedCategory} onChange={onCategoryChange}>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <button className="ghostButton" onClick={() => window.location.reload()}>
            Refresh
          </button>
        </section>

        {error ? <div className="errorBox">{error}</div> : null}

        {loading ? (
          <div className="stateCard">Loading products...</div>
        ) : products.length === 0 ? (
          <div className="stateCard">No products found.</div>
        ) : (
          <div className="grid">
            {products.map((product) => (
              <article className="card" key={product.id}>
                <div className="cardTop">
                  <div>
                    <h2>{product.name}</h2>
                    <p>{product.category}</p>
                  </div>
                  <span className="price">₹{Number(product.price).toLocaleString('en-IN')}</span>
                </div>

                <div className="cardBottom">
                  <span>ID: {product.id}</span>
                  <span>{new Date(product.updated_at).toLocaleString()}</span>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="footerArea">
          {nextCursor ? (
            <button className="loadMore" onClick={loadMore} disabled={loadingMore}>
              {loadingMore ? 'Loading...' : 'Load More'}
            </button>
          ) : (
            <p className="endText">No more products.</p>
          )}
        </div>
      </div>
    </div>
  );
}

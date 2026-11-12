import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { categories, products } from '../data/products.js'
import { money } from '../utils/format.js'
import Breadcrumbs from '../components/Breadcrumbs.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Icon from '../components/Icons.jsx'
import ProductCard from '../components/ProductCard.jsx'
import Stars from '../components/Stars.jsx'

const MAX_PRICE = 1300

const sortOptions = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest first' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'discount', label: 'Biggest discount' },
]

const ratingOptions = [
  { value: 0, label: 'Any rating' },
  { value: 4.5, label: '4.5 & up' },
  { value: 4, label: '4.0 & up' },
  { value: 3.5, label: '3.5 & up' },
]

function Filters({
  selectedCats,
  toggleCategory,
  maxPrice,
  setMaxPrice,
  minRating,
  setRating,
  inStockOnly,
  setInStockOnly,
  clearAll,
  activeCount,
}) {
  return (
    <aside className="filters-panel">
      <div className="filters-head">
        <h2>
          Filters
          {activeCount > 0 && <span className="filters-count">{activeCount}</span>}
        </h2>
        <button type="button" className="text-btn" onClick={clearAll}>
          Clear all
        </button>
      </div>

      <div className="filter-group">
        <h3>Category</h3>
        <ul className="check-list">
          {categories.map((category) => {
            const count = products.filter((p) => p.category === category.id).length
            return (
              <li key={category.id}>
                <label className="check-row">
                  <input
                    type="checkbox"
                    checked={selectedCats.includes(category.id)}
                    onChange={() => toggleCategory(category.id)}
                  />
                  <span className="check-box">
                    <Icon name="check" size={12} strokeWidth={3} />
                  </span>
                  <span className="check-label">{category.name}</span>
                  <span className="check-count">{count}</span>
                </label>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="filter-group">
        <h3>Price</h3>
        <div className="price-head">
          <span>Up to</span>
          <strong>{maxPrice >= MAX_PRICE ? `${money(MAX_PRICE)}+` : money(maxPrice)}</strong>
        </div>
        <input
          className="range"
          type="range"
          min="0"
          max={MAX_PRICE}
          step="20"
          value={maxPrice}
          onChange={(event) => setMaxPrice(Number(event.target.value))}
          aria-label="Maximum price"
        />
        <div className="range-labels">
          <span>$0</span>
          <span>{money(MAX_PRICE)}</span>
        </div>
      </div>

      <div className="filter-group">
        <h3>Rating</h3>
        <ul className="radio-list">
          {ratingOptions.map((option) => (
            <li key={option.value}>
              <label className="radio-row">
                <input
                  type="radio"
                  name="rating"
                  checked={minRating === option.value}
                  onChange={() => setRating(option.value)}
                />
                <span className="radio-dot" />
                {option.value === 0 ? (
                  <span>{option.label}</span>
                ) : (
                  <span className="rating-option">
                    <Stars value={option.value} size={12} />
                    {option.label}
                  </span>
                )}
              </label>
            </li>
          ))}
        </ul>
      </div>

      <div className="filter-group">
        <h3>Availability</h3>
        <label className="switch-row">
          <span>In stock only</span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(event) => setInStockOnly(event.target.checked)}
          />
          <span className="switch" aria-hidden="true" />
        </label>
      </div>

      <div className="filters-help">
        <Icon name="truck" size={18} />
        <p>
          <strong>Free shipping</strong> on all orders over $100.
        </p>
      </div>
    </aside>
  )
}

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const q = searchParams.get('q') || ''
  const selectedCats = (searchParams.get('category') || '').split(',').filter(Boolean)
  const sort = searchParams.get('sort') || 'featured'
  const minRating = Number(searchParams.get('rating')) || 0
  const inStockOnly = searchParams.get('stock') === 'in'
  const maxPrice = Math.min(MAX_PRICE, Number(searchParams.get('max')) || MAX_PRICE)

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [drawerOpen])

  const patchParams = (updates) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === '' || value === undefined) next.delete(key)
      else next.set(key, String(value))
    })
    setSearchParams(next, { replace: true })
  }

  const toggleCategory = (id) => {
    const set = new Set(selectedCats)
    if (set.has(id)) set.delete(id)
    else set.add(id)
    patchParams({ category: set.size ? [...set].join(',') : null })
  }

  const clearAll = () => {
    setSearchParams({}, { replace: true })
    setDrawerOpen(false)
  }

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase()
    const list = products.filter((product) => {
      if (query) {
        const haystack = `${product.name} ${product.brand} ${product.category} ${product.description} ${product.features.join(' ')}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }
      if (selectedCats.length && !selectedCats.includes(product.category)) return false
      if (product.price > maxPrice) return false
      if (minRating && product.rating < minRating) return false
      if (inStockOnly && product.stock <= 0) return false
      return true
    })

    const sorted = [...list]
    switch (sort) {
      case 'newest':
        sorted.sort((a, b) => new Date(b.added) - new Date(a.added))
        break
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price)
        break
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews)
        break
      case 'discount':
        sorted.sort((a, b) => {
          const da = a.compareAt ? (a.compareAt - a.price) / a.compareAt : 0
          const db = b.compareAt ? (b.compareAt - b.price) / b.compareAt : 0
          return db - da
        })
        break
      default:
        sorted.sort((a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating)
    }
    return sorted
  }, [q, selectedCats.join(','), maxPrice, minRating, inStockOnly, sort])

  const activeCount =
    selectedCats.length +
    (minRating ? 1 : 0) +
    (maxPrice < MAX_PRICE ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (q ? 1 : 0)

  const categoryNames = selectedCats
    .map((id) => categories.find((category) => category.id === id)?.name)
    .filter(Boolean)

  const heading = q
    ? 'Search results'
    : selectedCats.length === 1
      ? categories.find((category) => category.id === selectedCats[0])?.name || 'All products'
      : sort === 'discount'
        ? 'Deals & offers'
        : 'All products'

  const filterProps = {
    selectedCats,
    toggleCategory,
    maxPrice,
    setMaxPrice: (value) => patchParams({ max: value >= MAX_PRICE ? null : value }),
    minRating,
    setRating: (value) => patchParams({ rating: value || null }),
    inStockOnly,
    setInStockOnly: (value) => patchParams({ stock: value ? 'in' : null }),
    clearAll,
    activeCount,
  }

  return (
    <div className="container page">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Shop', to: '/products' },
          ...(selectedCats.length === 1 ? [{ label: categoryNames[0] }] : []),
        ]}
      />

      <div className="page-head">
        <div>
          <span className="eyebrow">
            {sort === 'discount' && !q ? 'Limited time' : 'The collection'}
          </span>
          <h1>{heading}</h1>
          <p className="page-sub">
            {q ? (
              <>
                Showing results for <strong>“{q}”</strong> — {filtered.length} products
              </>
            ) : (
              <>
                {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
                {categoryNames.length ? ` in ${categoryNames.join(', ')}` : ' · free shipping over $100'}
              </>
            )}
          </p>
        </div>
        <div className="page-tools">
          <button
            type="button"
            className="btn btn-light filter-toggle"
            onClick={() => setDrawerOpen(true)}
          >
            <Icon name="filter" size={16} />
            Filters
            {activeCount > 0 && <span className="btn-badge">{activeCount}</span>}
          </button>
          <label className="sort-control">
            <span>Sort by</span>
            <select value={sort} onChange={(event) => patchParams({ sort: event.target.value })}>
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <Icon name="chevron-down" size={14} />
          </label>
        </div>
      </div>

      <div className="shop-layout">
        <div className="filters-desktop">
          <Filters {...filterProps} />
        </div>

        <div className="shop-main">
          {activeCount > 0 && (
            <div className="active-filters">
              {q && (
                <button
                  type="button"
                  className="filter-chip"
                  onClick={() => patchParams({ q: null })}
                >
                  “{q}” <Icon name="x" size={13} />
                </button>
              )}
              {selectedCats.map((id) => (
                <button
                  key={id}
                  type="button"
                  className="filter-chip"
                  onClick={() => toggleCategory(id)}
                >
                  {categories.find((category) => category.id === id)?.name}
                  <Icon name="x" size={13} />
                </button>
              ))}
              {minRating > 0 && (
                <button
                  type="button"
                  className="filter-chip"
                  onClick={() => patchParams({ rating: null })}
                >
                  {minRating}+ stars <Icon name="x" size={13} />
                </button>
              )}
              {maxPrice < MAX_PRICE && (
                <button
                  type="button"
                  className="filter-chip"
                  onClick={() => patchParams({ max: null })}
                >
                  Under {money(maxPrice)} <Icon name="x" size={13} />
                </button>
              )}
              {inStockOnly && (
                <button
                  type="button"
                  className="filter-chip"
                  onClick={() => patchParams({ stock: null })}
                >
                  In stock <Icon name="x" size={13} />
                </button>
              )}
              <button type="button" className="text-btn clear-inline" onClick={clearAll}>
                Clear all
              </button>
            </div>
          )}

          {filtered.length > 0 ? (
            <div className="product-grid product-grid-3">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon="search"
              title="No products match those filters"
              text="Try removing a filter or searching for something else — there is plenty more to see."
              actionLabel="Clear all filters"
              actionTo="/products"
            />
          )}
        </div>
      </div>

      {drawerOpen && (
        <div className="drawer-layer" role="dialog" aria-modal="true" aria-label="Filters">
          <button
            type="button"
            className="drawer-backdrop"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close filters"
          />
          <div className="filter-drawer">
            <div className="drawer-head">
              <span>Refine</span>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filters"
              >
                <Icon name="x" size={20} />
              </button>
            </div>
            <div className="drawer-body">
              <Filters {...filterProps} />
            </div>
            <div className="drawer-foot">
              <button
                type="button"
                className="btn btn-dark btn-block"
                onClick={() => setDrawerOpen(false)}
              >
                Show {filtered.length} results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

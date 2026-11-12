import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  getCategory,
  getProduct,
  products,
  sampleReviews,
} from '../data/products.js'
import { useStore } from '../context/StoreContext.jsx'
import { money } from '../utils/format.js'
import Breadcrumbs from '../components/Breadcrumbs.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Icon from '../components/Icons.jsx'
import ProductCard from '../components/ProductCard.jsx'
import Stars from '../components/Stars.jsx'

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'specs', label: 'Specifications' },
  { id: 'reviews', label: 'Reviews' },
]

export default function ProductDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useStore()
  const product = getProduct(slug)
  const [qty, setQty] = useState(1)
  const [tab, setTab] = useState('overview')

  useEffect(() => {
    setQty(1)
    setTab('overview')
  }, [slug])

  const related = useMemo(() => {
    if (!product) return []
    return products
      .filter((item) => item.id !== product.id && item.category === product.category)
      .concat(products.filter((item) => item.id !== product.id && item.category !== product.category))
      .slice(0, 4)
  }, [product])

  if (!product) {
    return (
      <div className="container page">
        <EmptyState
          icon="search"
          title="Product not found"
          text="This product may have sold out or moved. Browse the shop for something similar."
          actionLabel="Back to shop"
          actionTo="/products"
        />
      </div>
    )
  }

  const category = getCategory(product.category)
  const discount = product.compareAt
    ? Math.round(((product.compareAt - product.price) / product.compareAt) * 100)
    : 0
  const estimated = new Date()
  estimated.setDate(estimated.getDate() + 5)
  const estimatedLabel = estimated.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
  const lowStock = product.stock <= 20

  const features = product.features
  const specs = product.specs || {
    Brand: product.brand,
    Category: category?.name || product.category,
    Model: product.name,
    SKU: `QM-${product.id.slice(0, 6).toUpperCase()}`,
    Availability: product.stock > 0 ? `In stock (${product.stock} units)` : 'Out of stock',
    Warranty: '2-year limited warranty',
    'Ships from': 'Portland, OR',
  }

  const reviewCount = product.reviews
  const distribution = [
    { stars: 5, pct: 78 },
    { stars: 4, pct: 14 },
    { stars: 3, pct: 5 },
    { stars: 2, pct: 2 },
    { stars: 1, pct: 1 },
  ]

  const buyNow = () => {
    addToCart(product.id, qty, { silent: true })
    navigate('/checkout')
  }

  return (
    <div className="container page">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Shop', to: '/products' },
          { label: category?.name || 'Products', to: `/products?category=${product.category}` },
          { label: product.name },
        ]}
      />

      <div className="pd-layout">
        <div className="pd-media">
          <div className="pd-image">
            <img src={product.image} alt={product.name} />
            <div className="pd-badges">
              {discount > 0 && <span className="badge badge-sale">Save {discount}%</span>}
              {product.isNew && <span className="badge badge-new">New arrival</span>}
            </div>
            <span className="pd-zoom-hint">
              <Icon name="search" size={14} /> Hover to zoom
            </span>
          </div>
          <div className="pd-media-notes">
            <span>
              <Icon name="truck" size={17} /> Free tracked shipping
            </span>
            <span>
              <Icon name="refresh" size={17} /> 30-day returns
            </span>
            <span>
              <Icon name="shield" size={17} /> 2-year warranty
            </span>
          </div>
        </div>

        <div className="pd-info">
          <div className="pd-brand-row">
            <span className="pd-brand">{product.brand}</span>
            <span className={`stock-pill ${lowStock ? 'low' : ''}`}>
              <span className="stock-dot" />
              {lowStock ? `Only ${product.stock} left` : 'In stock'}
            </span>
          </div>

          <h1>{product.name}</h1>

          <div className="pd-rating">
            <Stars value={product.rating} size={16} showValue />
            <a href="#reviews" onClick={() => setTab('reviews')}>
              {reviewCount.toLocaleString()} reviews
            </a>
            <span className="pd-rating-divider" />
            <span className="pd-cat-link">
              {category?.name}
            </span>
          </div>

          <div className="pd-price">
            <span className="pd-price-now">{money(product.price)}</span>
            {product.compareAt && (
              <>
                <span className="pd-price-was">{money(product.compareAt)}</span>
                <span className="save-pill">You save {money(product.compareAt - product.price)}</span>
              </>
            )}
          </div>

          <p className="pd-desc">{product.description}</p>

          <ul className="pd-features">
            {features.slice(0, 4).map((feature) => (
              <li key={feature}>
                <Icon name="check" size={15} strokeWidth={2.4} />
                {feature}
              </li>
            ))}
          </ul>

          <div className="pd-buy">
            <div className="qty-stepper" aria-label="Quantity">
              <button
                type="button"
                onClick={() => setQty((value) => Math.max(1, value - 1))}
                disabled={qty <= 1}
                aria-label="Decrease quantity"
              >
                <Icon name="minus" size={15} />
              </button>
              <span aria-live="polite">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((value) => Math.min(product.stock, value + 1))}
                disabled={qty >= product.stock}
                aria-label="Increase quantity"
              >
                <Icon name="plus" size={15} />
              </button>
            </div>
            <button
              type="button"
              className="btn btn-dark btn-lg pd-add"
              onClick={() => addToCart(product.id, qty)}
            >
              <Icon name="cart" size={18} />
              Add to cart
            </button>
          </div>

          <button type="button" className="btn btn-accent btn-lg btn-block" onClick={buyNow}>
            Buy it now
            <Icon name="arrow-right" size={17} />
          </button>

          <div className="pd-perks">
            <div className="pd-perk">
              <span className="pd-perk-icon">
                <Icon name="truck" size={19} />
              </span>
              <div>
                <strong>Free delivery by {estimatedLabel}</strong>
                <p>Order in the next 5 hours for standard dispatch.</p>
              </div>
            </div>
            <div className="pd-perk">
              <span className="pd-perk-icon">
                <Icon name="refresh" size={19} />
              </span>
              <div>
                <strong>30-day returns</strong>
                <p>Free returns within 30 days of delivery.</p>
              </div>
            </div>
            <div className="pd-perk">
              <span className="pd-perk-icon">
                <Icon name="lock" size={19} />
              </span>
              <div>
                <strong>Secure checkout</strong>
                <p>Encrypted payments · Visa, Mastercard, Amex.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="pd-tabs">
        <div className="pd-tab-bar" role="tablist" aria-label="Product information">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              id={`tab-${item.id}`}
              className={`pd-tab ${tab === item.id ? 'active' : ''}`}
              onClick={() => setTab(item.id)}
            >
              {item.label}
              {item.id === 'reviews' && <span className="pd-tab-count">{reviewCount}</span>}
            </button>
          ))}
        </div>

        <div className="pd-tab-panel">
          {tab === 'overview' && (
            <div className="pd-overview">
              <div>
                <h2>Designed for the everyday</h2>
                <p>{product.description}</p>
                <p>
                  Every Quickmart product is selected for build quality, materials and how it holds
                  up over time. This one ships in plastic-free packaging with a 2-year warranty
                  and free 30-day returns.
                </p>
              </div>
              <ul className="pd-overview-list">
                {features.map((feature) => (
                  <li key={feature}>
                    <Icon name="check" size={15} strokeWidth={2.4} />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {tab === 'specs' && (
            <div className="spec-table-wrap">
              <table className="spec-table">
                <tbody>
                  {Object.entries(specs).map(([label, value]) => (
                    <tr key={label}>
                      <th scope="row">{label}</th>
                      <td>{value}</td>
                    </tr>
                  ))}
                  <tr>
                    <th scope="row">In the box</th>
                    <td>{product.name}, quick-start guide, cable, recycled packaging</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {tab === 'reviews' && (
            <div id="reviews" className="pd-reviews">
              <div className="review-summary">
                <div className="review-score">
                  <strong>{product.rating.toFixed(1)}</strong>
                  <Stars value={product.rating} size={18} />
                  <span>Based on {reviewCount.toLocaleString()} reviews</span>
                </div>
                <div className="review-bars">
                  {distribution.map((row) => (
                    <div className="review-bar-row" key={row.stars}>
                      <span>{row.stars} star</span>
                      <div className="review-bar">
                        <span style={{ width: `${row.pct}%` }} />
                      </div>
                      <span className="review-pct">{row.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="review-list">
                {sampleReviews.map((review) => (
                  <article className="review" key={review.name}>
                    <div className="review-top">
                      <span className="review-avatar">{review.name.charAt(0)}</span>
                      <div>
                        <strong>{review.name}</strong>
                        {review.verified && (
                          <span className="verified-pill">
                            <Icon name="check" size={11} strokeWidth={3} /> Verified buyer
                          </span>
                        )}
                      </div>
                      <span className="review-date">{review.date}</span>
                    </div>
                    <Stars value={review.rating} size={13} />
                    <h3>{review.title}</h3>
                    <p>{review.body}</p>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="section related-section">
        <div className="section-head">
          <div>
            <span className="eyebrow">Keep exploring</span>
            <h2>You might also like</h2>
          </div>
          <Link to={`/products?category=${product.category}`} className="link-arrow">
            More in {category?.name} <Icon name="arrow-right" size={16} />
          </Link>
        </div>
        <div className="product-grid">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </div>
  )
}

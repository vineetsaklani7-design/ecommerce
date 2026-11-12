import { useState } from 'react'
import { Link } from 'react-router-dom'
import { featuredProducts } from '../data/products.js'
import {
  FREE_SHIPPING_THRESHOLD,
  useStore,
} from '../context/StoreContext.jsx'
import { money } from '../utils/format.js'
import Breadcrumbs from '../components/Breadcrumbs.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Icon from '../components/Icons.jsx'
import ProductCard from '../components/ProductCard.jsx'

export default function Cart() {
  const {
    cartDetailed,
    cartCount,
    getTotals,
    updateQty,
    removeFromCart,
    promo,
    applyPromo,
    removePromo,
    clearCart,
  } = useStore()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  const totals = getTotals('standard')
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - totals.subtotal)
  const progress = Math.min(100, (totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100)

  const submitPromo = (event) => {
    event.preventDefault()
    const result = applyPromo(code)
    if (!result.ok) setError(result.message)
    else {
      setError('')
      setCode('')
    }
  }

  const recommendations = featuredProducts
    .filter((product) => !cartDetailed.some((item) => item.id === product.id))
    .slice(0, 4)

  return (
    <div className="container page">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Cart' }]} />

      <div className="page-head cart-head">
        <div>
          <span className="eyebrow">Almost yours</span>
          <h1>
            Your cart{' '}
            <span className="head-count">
              ({cartCount} {cartCount === 1 ? 'item' : 'items'})
            </span>
          </h1>
        </div>
        {cartDetailed.length > 0 && (
          <Link to="/products" className="link-arrow">
            <Icon name="arrow-left" size={16} /> Continue shopping
          </Link>
        )}
      </div>

      {cartDetailed.length === 0 ? (
        <EmptyState
          icon="cart"
          title="Your cart is empty"
          text="Once you add something you love, it will show up here — ready when you are."
          actionLabel="Start shopping"
          actionTo="/products"
        />
      ) : (
        <>
          <div className="shipping-meter">
            <div className="shipping-meter-text">
              <Icon name="truck" size={18} />
              {remaining > 0 ? (
                <span>
                  You are <strong>{money(remaining)}</strong> away from free shipping.
                </span>
              ) : (
                <span>
                  Nice — you have unlocked <strong>free shipping</strong>.
                </span>
              )}
            </div>
            <div className="shipping-meter-track">
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="cart-layout">
            <div className="cart-main">
              <div className="cart-list-head">
                <span>Product</span>
                <span>Quantity</span>
                <span>Total</span>
              </div>

              {cartDetailed.map((item) => (
                <article className="cart-item" key={item.id}>
                  <Link to={`/products/${item.id}`} className="cart-thumb">
                    <img src={item.image} alt={item.name} />
                  </Link>
                  <div className="cart-item-info">
                    <span className="cart-item-brand">{item.brand}</span>
                    <h3>
                      <Link to={`/products/${item.id}`}>{item.name}</Link>
                    </h3>
                    <span className="cart-item-meta">
                      {item.category} · {money(item.price)} each
                    </span>
                    {item.stock <= 20 && (
                      <span className="cart-stock">Only {item.stock} left in stock</span>
                    )}
                    <button
                      type="button"
                      className="cart-remove"
                      onClick={() => removeFromCart(item.id)}
                    >
                      <Icon name="trash" size={14} /> Remove
                    </button>
                  </div>
                  <div className="cart-qty">
                    <div className="qty-stepper">
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, item.qty - 1)}
                        disabled={item.qty <= 1}
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        <Icon name="minus" size={14} />
                      </button>
                      <span aria-live="polite">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, item.qty + 1)}
                        disabled={item.qty >= item.stock}
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        <Icon name="plus" size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="cart-line-total">{money(item.price * item.qty)}</div>
                  <button
                    type="button"
                    className="icon-btn cart-remove-icon"
                    onClick={() => removeFromCart(item.id)}
                    aria-label={`Remove ${item.name}`}
                  >
                    <Icon name="x" size={16} />
                  </button>
                </article>
              ))}

              <div className="cart-list-foot">
                <button type="button" className="text-btn" onClick={clearCart}>
                  <Icon name="trash" size={14} /> Clear cart
                </button>
                <span>Prices include VAT where applicable.</span>
              </div>
            </div>

            <aside className="summary">
              <h2>Order summary</h2>

              <div className="summary-lines">
                <div>
                  <span>Subtotal</span>
                  <span>{money(totals.subtotal)}</span>
                </div>
                {totals.discount > 0 && (
                  <div className="is-discount">
                    <span>
                      Discount ({promo})
                      <button
                        type="button"
                        className="promo-remove"
                        onClick={removePromo}
                        aria-label="Remove promo code"
                      >
                        <Icon name="x" size={12} />
                      </button>
                    </span>
                    <span>-{money(totals.discount)}</span>
                  </div>
                )}
                <div>
                  <span>Shipping (standard)</span>
                  <span>{totals.shipping === 0 ? 'Free' : money(totals.shipping)}</span>
                </div>
                <div>
                  <span>Estimated tax (8%)</span>
                  <span>{money(totals.tax)}</span>
                </div>
              </div>

              <div className="summary-total">
                <span>Total</span>
                <strong>{money(totals.total)}</strong>
              </div>
              <p className="summary-note">Shipping and taxes are confirmed at checkout.</p>

              {!promo ? (
                <form className="promo-form" onSubmit={submitPromo}>
                  <label htmlFor="promo">Promo code</label>
                  <div className="promo-input">
                    <input
                      id="promo"
                      type="text"
                      placeholder="Try SAVE10"
                      value={code}
                      onChange={(event) => {
                        setCode(event.target.value)
                        setError('')
                      }}
                    />
                    <button type="submit" className="btn btn-light">
                      Apply
                    </button>
                  </div>
                  {error && <p className="form-error">{error}</p>}
                </form>
              ) : (
                <div className="promo-applied">
                  <Icon name="check-circle" size={17} />
                  <span>
                    Code <strong>{promo}</strong> applied
                  </span>
                  <button type="button" onClick={removePromo}>
                    Remove
                  </button>
                </div>
              )}

              <Link to="/checkout" className="btn btn-dark btn-lg btn-block">
                Proceed to checkout
                <Icon name="arrow-right" size={17} />
              </Link>

              <div className="summary-secure">
                <Icon name="lock" size={14} />
                Secure checkout · Free returns within 30 days
              </div>

              <div className="payment-row" aria-label="Accepted payment methods">
                <span>VISA</span>
                <span>MC</span>
                <span>AMEX</span>
                <span>Apple Pay</span>
              </div>
            </aside>
          </div>

          {recommendations.length > 0 && (
            <section className="section">
              <div className="section-head">
                <div>
                  <span className="eyebrow">One more thing</span>
                  <h2>You might also like</h2>
                </div>
                <Link to="/products" className="link-arrow">
                  View all <Icon name="arrow-right" size={16} />
                </Link>
              </div>
              <div className="product-grid">
                {recommendations.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}

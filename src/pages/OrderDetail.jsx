import { Link, useLocation, useParams } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { deliveryLabel, formatDate, money } from '../utils/format.js'
import { ORDER_STEPS, statusClass, statusIndex } from '../utils/order.js'
import Breadcrumbs from '../components/Breadcrumbs.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Icon from '../components/Icons.jsx'

const addDays = (iso, days) => {
  const date = new Date(iso)
  date.setDate(date.getDate() + days)
  return date.toISOString()
}

export default function OrderDetail() {
  const { id } = useParams()
  const location = useLocation()
  const { orders, addToCart, notify } = useStore()
  const order = orders.find((item) => item.id === id)
  const justPlaced = Boolean(location.state?.justPlaced)

  if (!order) {
    return (
      <div className="container page">
        <EmptyState
          icon="package"
          title="Order not found"
          text="We could not find an order with that number. Check your order history for the full list."
          actionLabel="View all orders"
          actionTo="/orders"
        />
      </div>
    )
  }

  const current = statusIndex(order.status)
  const itemCount = order.items.reduce((sum, item) => sum + item.qty, 0)
  const address = order.address || {}
  const stepDates = {
    Processing: order.createdAt,
    Packed: addDays(order.createdAt, 1),
    Shipped: addDays(order.createdAt, 2),
    Delivered: order.estimatedDelivery,
  }

  const buyAgain = () => {
    order.items.forEach((item) => addToCart(item.id, item.qty, { silent: true }))
    notify(`${itemCount} item${itemCount === 1 ? '' : 's'} added to your cart`)
  }

  return (
    <div className="container page">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Orders', to: '/orders' },
          { label: order.id },
        ]}
      />

      {justPlaced && (
        <section className="order-success">
          <span className="order-success-icon">
            <Icon name="check" size={28} strokeWidth={2.5} />
          </span>
          <div className="order-success-copy">
            <span className="eyebrow">Order confirmed</span>
            <h2>Thank you, {address.fullName?.split(' ')[0] || 'friend'}. It&apos;s on its way.</h2>
            <p>
              We have sent a confirmation to <strong>{address.email}</strong>. Your order{' '}
              <strong>{order.id}</strong> is estimated to arrive by{' '}
              <strong>{formatDate(order.estimatedDelivery)}</strong>.
            </p>
          </div>
          <Link to="/products" className="btn btn-light order-success-cta">
            Continue shopping <Icon name="arrow-right" size={15} />
          </Link>
        </section>
      )}

      <div className="order-detail-head">
        <div>
          <span className="eyebrow">Order details</span>
          <h1>{order.id}</h1>
          <p className="page-sub">
            Placed {formatDate(order.createdAt)} · {itemCount}{' '}
            {itemCount === 1 ? 'item' : 'items'} · {money(order.total)}
          </p>
        </div>
        <div className="order-detail-actions">
          <span className={statusClass(order.status)}>
            <span className="status-dot" />
            {order.status}
          </span>
          <button type="button" className="btn btn-light" onClick={buyAgain}>
            <Icon name="refresh" size={15} /> Buy again
          </button>
        </div>
      </div>

      <section className="timeline-card">
        <div className="timeline-head">
          <div>
            <h2>Delivery status</h2>
            <p>
              {order.status === 'Delivered'
                ? `Delivered on ${formatDate(order.estimatedDelivery)}`
                : `Estimated delivery ${formatDate(order.estimatedDelivery)}`}
            </p>
          </div>
          <span className="timeline-method">
            <Icon name="truck" size={16} />
            {deliveryLabel(order.delivery)}
          </span>
        </div>
        <div className="timeline">
          {ORDER_STEPS.map((step, index) => {
            const complete = index <= current
            const active = index === current
            return (
              <div
                key={step.key}
                className={`timeline-step ${complete ? 'is-complete' : ''} ${active ? 'is-active' : ''}`}
              >
                <div className="timeline-track">
                  <span className="timeline-dot">
                    {complete ? (
                      <Icon name="check" size={14} strokeWidth={3} />
                    ) : (
                      <span className="timeline-dot-inner" />
                    )}
                  </span>
                  {index < ORDER_STEPS.length - 1 && (
                    <span className={`timeline-line ${index < current ? 'is-filled' : ''}`} />
                  )}
                </div>
                <div className="timeline-info">
                  <strong>{step.label}</strong>
                  <span>{complete ? formatDate(stepDates[step.key]) : 'Pending'}</span>
                  <p>{step.note}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <div className="order-detail-layout">
        <div className="order-detail-main">
          <section className="detail-card">
            <div className="detail-card-head">
              <h2>Items in this order</h2>
              <span>{itemCount} items</span>
            </div>
            <div className="detail-items">
              {order.items.map((item) => (
                <div className="detail-item" key={item.id}>
                  <Link to={`/products/${item.id}`} className="detail-item-media">
                    <img src={item.image} alt={item.name} />
                  </Link>
                  <div className="detail-item-info">
                    <span>{item.brand}</span>
                    <Link to={`/products/${item.id}`}>{item.name}</Link>
                    <small>Qty {item.qty} · {money(item.price)} each</small>
                  </div>
                  <strong className="detail-item-total">{money(item.price * item.qty)}</strong>
                </div>
              ))}
            </div>

            <div className="detail-totals">
              <div>
                <span>Subtotal</span>
                <span>{money(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="is-discount">
                  <span>Discount {order.promo ? `(${order.promo})` : ''}</span>
                  <span>-{money(order.discount)}</span>
                </div>
              )}
              <div>
                <span>Shipping</span>
                <span>{order.shipping === 0 ? 'Free' : money(order.shipping)}</span>
              </div>
              <div>
                <span>Tax</span>
                <span>{money(order.tax)}</span>
              </div>
              <div className="detail-total-row">
                <span>Total</span>
                <strong>{money(order.total)}</strong>
              </div>
            </div>
          </section>
        </div>

        <aside className="order-detail-side">
          <section className="detail-card">
            <div className="detail-card-head">
              <h2>Delivery address</h2>
              <Icon name="map-pin" size={17} />
            </div>
            <address className="address-block">
              <strong>{address.fullName}</strong>
              <span>{address.address1}</span>
              {address.address2 && <span>{address.address2}</span>}
              <span>
                {address.city}, {address.state} {address.zip}
              </span>
              <span>{address.country}</span>
              <span className="address-contact">{address.phone}</span>
              <span className="address-contact">{address.email}</span>
            </address>
          </section>

          <section className="detail-card">
            <div className="detail-card-head">
              <h2>Payment &amp; delivery</h2>
            </div>
            <div className="detail-kv">
              <div>
                <span>Payment</span>
                <strong>{order.payment}</strong>
              </div>
              <div>
                <span>Delivery</span>
                <strong>{deliveryLabel(order.delivery)}</strong>
              </div>
              <div>
                <span>Order date</span>
                <strong>{formatDate(order.createdAt)}</strong>
              </div>
            </div>
          </section>

          <section className="help-card">
            <span className="help-icon">
              <Icon name="mail" size={20} />
            </span>
            <h3>Need a hand?</h3>
            <p>Our team replies within one working day.</p>
            <a href="mailto:hello@quickmart.store" className="btn btn-light btn-block">
              Contact support
            </a>
          </section>
        </aside>
      </div>
    </div>
  )
}

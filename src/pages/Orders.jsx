import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { formatDate, money } from '../utils/format.js'
import { statusClass } from '../utils/order.js'
import Breadcrumbs from '../components/Breadcrumbs.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Icon from '../components/Icons.jsx'

const filters = ['All', 'Processing', 'Shipped', 'Delivered']

export default function Orders() {
  const { orders, addToCart, notify } = useStore()
  const [filter, setFilter] = useState('All')

  const sorted = [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  const shown =
    filter === 'All' ? sorted : sorted.filter((order) => order.status === filter)

  const stats = [
    { label: 'Total orders', value: orders.length, icon: 'package' },
    {
      label: 'In transit',
      value: orders.filter((order) => order.status === 'Shipped' || order.status === 'Packed').length,
      icon: 'truck',
    },
    {
      label: 'Delivered',
      value: orders.filter((order) => order.status === 'Delivered').length,
      icon: 'check-circle',
    },
  ]

  const buyAgain = (order) => {
    order.items.forEach((item) => addToCart(item.id, item.qty, { silent: true }))
    notify(`${order.items.length} item${order.items.length === 1 ? '' : 's'} added to your cart`)
  }

  return (
    <div className="container page">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Your orders' }]} />

      <div className="page-head">
        <div>
          <span className="eyebrow">Account</span>
          <h1>Your orders</h1>
          <p className="page-sub">Track deliveries, review past orders and reorder in one tap.</p>
        </div>
        <Link to="/products" className="btn btn-light">
          <Icon name="cart" size={16} /> Keep shopping
        </Link>
      </div>

      {orders.length > 0 && (
        <div className="order-stats">
          {stats.map((stat) => (
            <div className="order-stat" key={stat.label}>
              <span className="order-stat-icon">
                <Icon name={stat.icon} size={19} />
              </span>
              <div>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="order-filters">
        {filters.map((item) => (
          <button
            key={item}
            type="button"
            className={`order-filter ${filter === item ? 'active' : ''}`}
            onClick={() => setFilter(item)}
          >
            {item}
            <span>
              {item === 'All'
                ? orders.length
                : orders.filter((order) => order.status === item).length}
            </span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState
          icon="package"
          title={orders.length === 0 ? 'No orders yet' : `No ${filter.toLowerCase()} orders`}
          text={
            orders.length === 0
              ? 'When you place an order it will appear here, with live status and tracking.'
              : 'Try another status filter to see the rest of your orders.'
          }
          actionLabel={orders.length === 0 ? 'Start shopping' : undefined}
          actionTo={orders.length === 0 ? '/products' : undefined}
        />
      ) : (
        <div className="order-list">
          {shown.map((order) => {
            const itemCount = order.items.reduce((sum, item) => sum + item.qty, 0)
            const extra = order.items.length - 3
            return (
              <article className="order-card" key={order.id}>
                <div className="order-card-head">
                  <div className="order-meta">
                    <strong>Order {order.id}</strong>
                    <span>Placed {formatDate(order.createdAt)}</span>
                  </div>
                  <span className={statusClass(order.status)}>
                    <span className="status-dot" />
                    {order.status}
                  </span>
                </div>

                <div className="order-card-body">
                  <div className="order-thumbs">
                    {order.items.slice(0, 3).map((item) => (
                      <Link
                        to={`/products/${item.id}`}
                        className="order-thumb"
                        key={item.id}
                        title={item.name}
                      >
                        <img src={item.image} alt={item.name} />
                        <span>{item.qty}</span>
                      </Link>
                    ))}
                    {extra > 0 && <span className="order-thumb-more">+{extra}</span>}
                    <div className="order-item-names">
                      {order.items.slice(0, 2).map((item) => (
                        <span key={item.id}>{item.name}</span>
                      ))}
                      {extra > 0 && <span>and {extra} more</span>}
                    </div>
                  </div>

                  <div className="order-total">
                    <span>
                      {itemCount} {itemCount === 1 ? 'item' : 'items'}
                    </span>
                    <strong>{money(order.total)}</strong>
                  </div>
                </div>

                <div className="order-card-foot">
                  <span className="order-eta">
                    <Icon name="truck" size={16} />
                    {order.status === 'Delivered'
                      ? `Delivered ${formatDate(order.estimatedDelivery)}`
                      : `Estimated delivery ${formatDate(order.estimatedDelivery)}`}
                  </span>
                  <div className="order-actions">
                    <button type="button" className="btn btn-light" onClick={() => buyAgain(order)}>
                      <Icon name="refresh" size={15} /> Buy again
                    </button>
                    <Link to={`/orders/${order.id}`} className="btn btn-dark">
                      View order <Icon name="arrow-right" size={15} />
                    </Link>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

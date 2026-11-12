import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { money } from '../utils/format.js'
import Icon from './Icons.jsx'
import Stars from './Stars.jsx'

export default function ProductCard({ product, compact = false }) {
  const { addToCart } = useStore()
  const discount = product.compareAt
    ? Math.round(((product.compareAt - product.price) / product.compareAt) * 100)
    : 0

  return (
    <article className={`product-card ${compact ? 'is-compact' : ''}`}>
      <div className="pcard-media">
        <Link to={`/products/${product.id}`} aria-label={product.name}>
          <img src={product.image} alt={product.name} loading="lazy" />
        </Link>
        <div className="pcard-badges">
          {discount > 0 && <span className="badge badge-sale">-{discount}%</span>}
          {product.isNew && <span className="badge badge-new">New</span>}
        </div>
        <button
          type="button"
          className="pcard-add"
          onClick={() => addToCart(product.id)}
          aria-label={`Add ${product.name} to cart`}
          title="Add to cart"
        >
          <Icon name="plus" size={18} strokeWidth={2.2} />
        </button>
      </div>
      <div className="pcard-body">
        <span className="pcard-brand">{product.brand}</span>
        <h3 className="pcard-title">
          <Link to={`/products/${product.id}`}>{product.name}</Link>
        </h3>
        <Stars value={product.rating} reviews={product.reviews} />
        <div className="pcard-price-row">
          <span className="pcard-price">{money(product.price)}</span>
          {product.compareAt && (
            <span className="pcard-compare">{money(product.compareAt)}</span>
          )}
        </div>
      </div>
    </article>
  )
}

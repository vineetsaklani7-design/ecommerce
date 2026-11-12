import { Link } from 'react-router-dom'
import Icon from '../components/Icons.jsx'

export default function NotFound() {
  return (
    <div className="container page not-found">
      <span className="eyebrow">404</span>
      <h1>This page has wandered off.</h1>
      <p>
        The link might be broken, or the page may have moved. Let&apos;s get you back to
        something good.
      </p>
      <div className="not-found-actions">
        <Link to="/" className="btn btn-dark btn-lg">
          Back to home <Icon name="arrow-right" size={16} />
        </Link>
        <Link to="/products" className="btn btn-light btn-lg">
          Browse the shop
        </Link>
      </div>
    </div>
  )
}

import { Link } from 'react-router-dom'
import Icon from './Icons.jsx'

export default function EmptyState({ icon = 'cart', title, text, actionLabel, actionTo }) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Icon name={icon} size={28} />
      </span>
      <h2>{title}</h2>
      <p>{text}</p>
      {actionTo && (
        <Link to={actionTo} className="btn btn-dark">
          {actionLabel || 'Start shopping'}
          <Icon name="arrow-right" size={16} />
        </Link>
      )}
    </div>
  )
}

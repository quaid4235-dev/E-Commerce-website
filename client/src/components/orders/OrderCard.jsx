import { Link } from 'react-router-dom';
import { Calendar, ChevronRight, Package } from 'lucide-react';
import OrderStatusBadge from './OrderStatusBadge';
import { formatCurrency, formatDate } from '../../utils/formatCurrency';

const OrderCard = ({ order }) => {
  const totalQty = (order.items || []).reduce((sum, item) => sum + item.quantity, 0);

  return (
    <article className="order-card">
      <div className="order-card__header">
        <div>
          <span className="order-card__label">Order Number</span>
          <h3 className="order-card__number">{order.orderNumber}</h3>
        </div>
        <div className="order-card__badges">
          <OrderStatusBadge status={order.status} />
          <OrderStatusBadge status={order.paymentStatus} />
        </div>
      </div>

      <div className="order-card__meta">
        <span>
          <Calendar size={15} aria-hidden="true" />
          {formatDate(order.createdAt)}
        </span>
        <span>
          <Package size={15} aria-hidden="true" />
          {totalQty} {totalQty === 1 ? 'item' : 'items'}
        </span>
        <span className="order-card__total">{formatCurrency(order.totalAmount)}</span>
      </div>

      <div className="order-card__footer">
        <span className="order-card__payment">Payment: {order.paymentMethod}</span>
        <Link to={`/orders/${order._id}`} className="btn btn-outline btn-sm">
          View Details
          <ChevronRight size={15} />
        </Link>
      </div>
    </article>
  );
};

export default OrderCard;

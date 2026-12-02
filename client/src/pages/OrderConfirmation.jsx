import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Package, MapPin, CreditCard } from 'lucide-react';
import { getOrderByIdApi } from '../api/orderApi';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorState from '../components/common/ErrorState';
import OrderStatusBadge from '../components/orders/OrderStatusBadge';
import { formatCurrency, formatDateTime } from '../utils/formatCurrency';
import { FALLBACK_PRODUCT_IMAGE, handleImageError, resolveImageUrl } from '../utils/imageHelper';

const OrderConfirmation = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    getOrderByIdApi(id)
      .then((res) => {
        if (mounted) setOrder(res.data.order);
      })
      .catch((err) => {
        if (mounted) setError(err.message || 'Unable to load order confirmation.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) return <LoadingSpinner fullPage text="Loading order confirmation..." />;
  if (error || !order) {
    return (
      <div className="container page-container">
        <ErrorState title="Order unavailable" message={error || 'Order not found.'} />
      </div>
    );
  }

  return (
    <div className="container page-container">
      <div className="confirmation-card">
        <div className="confirmation-card__hero">
          <div className="confirmation-card__icon">
            <CheckCircle2 size={40} aria-hidden="true" />
          </div>
          <h1>Thank You! Your Order Has Been Placed</h1>
          <p>
            We have received your order <strong>{order.orderNumber}</strong> placed on{' '}
            {formatDateTime(order.createdAt)}.
          </p>
        </div>

        <div className="confirmation-grid">
          <div className="info-box">
            <h3>
              <MapPin size={17} aria-hidden="true" />
              Shipping Address
            </h3>
            <p>
              <strong>{order.shippingAddress.fullName}</strong>
            </p>
            <p>{order.shippingAddress.address}</p>
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.province} —{' '}
              {order.shippingAddress.postalCode}
            </p>
            <p>Phone: {order.shippingAddress.phone}</p>
            <p>Email: {order.shippingAddress.email}</p>
          </div>

          <div className="info-box">
            <h3>
              <CreditCard size={17} aria-hidden="true" />
              Order &amp; Payment Status
            </h3>
            <div className="info-box__row">
              <span>Order Status:</span>
              <OrderStatusBadge status={order.status} />
            </div>
            <div className="info-box__row">
              <span>Payment Method:</span>
              <strong>{order.paymentMethod} (Cash on Delivery)</strong>
            </div>
            <div className="info-box__row">
              <span>Payment Status:</span>
              <OrderStatusBadge status={order.paymentStatus} />
            </div>
            <div className="info-box__row">
              <span>Total Payable:</span>
              <strong>{formatCurrency(order.totalAmount)}</strong>
            </div>
          </div>
        </div>

        <div className="card-panel">
          <h3 className="card-panel__title">
            <Package size={18} aria-hidden="true" />
            Ordered Products
          </h3>
          <div className="order-items-table">
            {order.items.map((item, idx) => (
              <div key={`${item.name}-${idx}`} className="order-item-row">
                <img
                  src={resolveImageUrl(item.image, FALLBACK_PRODUCT_IMAGE)}
                  alt={item.name}
                  onError={(e) => handleImageError(e, FALLBACK_PRODUCT_IMAGE)}
                />
                <div className="order-item-row__info">
                  <strong>{item.name}</strong>
                  <span>
                    {formatCurrency(item.price)} &times; {item.quantity}
                  </span>
                </div>
                <strong>{formatCurrency(item.subtotal)}</strong>
              </div>
            ))}
          </div>

          <div className="summary-rows summary-rows--compact">
            <div className="summary-row">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping Fee</span>
              <span>{order.shippingFee === 0 ? 'Free' : formatCurrency(order.shippingFee)}</span>
            </div>
            <div className="summary-divider" />
            <div className="summary-row summary-row--total">
              <span>Grand Total</span>
              <span>{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>
        </div>

        <div className="confirmation-actions">
          <Link to="/orders" className="btn btn-primary">
            View My Orders
          </Link>
          <Link to="/shop" className="btn btn-outline">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;

import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, CreditCard, Package, XCircle } from 'lucide-react';
import { cancelOrderApi, getOrderByIdApi } from '../api/orderApi';
import { useToast } from '../hooks/useToast';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorState from '../components/common/ErrorState';
import OrderStatusBadge from '../components/orders/OrderStatusBadge';
import ConfirmationModal from '../components/common/ConfirmationModal';
import { formatCurrency, formatDateTime } from '../utils/formatCurrency';
import { FALLBACK_PRODUCT_IMAGE, handleImageError, resolveImageUrl } from '../utils/imageHelper';

const ORDER_STEPS = ['pending', 'processing', 'shipped', 'delivered'];

const OrderDetails = () => {
  const { id } = useParams();
  const toast = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getOrderByIdApi(id);
      setOrder(res.data.order);
    } catch (err) {
      setError(err.message || 'Could not load order details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleCancelOrder = async () => {
    setCancelling(true);
    try {
      const res = await cancelOrderApi(order._id);
      setOrder(res.data.order);
      setCancelModalOpen(false);
      toast.success(res.message || 'Order cancelled successfully');
    } catch (err) {
      toast.error(err.message || 'Unable to cancel order');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage text="Loading order details..." />;
  if (error || !order) {
    return (
      <div className="container page-container">
        <ErrorState title="Order Not Found" message={error} onRetry={loadOrder} />
      </div>
    );
  }

  const canCancel = ['pending', 'processing'].includes(order.status);
  const currentStepIndex = ORDER_STEPS.indexOf(order.status);

  return (
    <div className="container page-container">
      <div className="breadcrumb">
        <Link to="/orders" className="btn-link">
          <ArrowLeft size={16} />
          Back to My Orders
        </Link>
      </div>

      <div className="page-header-row">
        <div>
          <h1 className="page-title">Order {order.orderNumber}</h1>
          <p className="page-subtitle">Placed on {formatDateTime(order.createdAt)}</p>
        </div>

        <div className="order-header-actions">
          <OrderStatusBadge status={order.status} />
          <OrderStatusBadge status={order.paymentStatus} />
          {canCancel && (
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => setCancelModalOpen(true)}
            >
              <XCircle size={15} />
              Cancel Order
            </button>
          )}
        </div>
      </div>

      {order.status !== 'cancelled' && (
        <div className="card-panel">
          <h2 className="card-panel__title">Order Progress</h2>
          <div className="order-tracker">
            {ORDER_STEPS.map((step, idx) => {
              const reached = currentStepIndex >= idx;
              return (
                <div key={step} className={`tracker-step ${reached ? 'tracker-step--active' : ''}`}>
                  <div className="tracker-step__dot">{idx + 1}</div>
                  <span>{step}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="confirmation-grid">
        <div className="info-box">
          <h3>
            <MapPin size={17} aria-hidden="true" />
            Delivery Address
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
          {order.shippingAddress.instructions && (
            <p className="muted-note">Instructions: {order.shippingAddress.instructions}</p>
          )}
        </div>

        <div className="info-box">
          <h3>
            <CreditCard size={17} aria-hidden="true" />
            Payment &amp; Summary
          </h3>
          <div className="info-box__row">
            <span>Payment Method</span>
            <strong>{order.paymentMethod}</strong>
          </div>
          <div className="info-box__row">
            <span>Payment Status</span>
            <OrderStatusBadge status={order.paymentStatus} />
          </div>
          <div className="info-box__row">
            <span>Subtotal</span>
            <span>{formatCurrency(order.subtotal)}</span>
          </div>
          <div className="info-box__row">
            <span>Shipping Fee</span>
            <span>{order.shippingFee === 0 ? 'Free' : formatCurrency(order.shippingFee)}</span>
          </div>
          <div className="info-box__row info-box__row--total">
            <span>Total Amount</span>
            <strong>{formatCurrency(order.totalAmount)}</strong>
          </div>
        </div>
      </div>

      <div className="card-panel">
        <h2 className="card-panel__title">
          <Package size={18} aria-hidden="true" />
          Items in This Order
        </h2>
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
      </div>

      <ConfirmationModal
        isOpen={cancelModalOpen}
        title="Cancel This Order?"
        message={`Are you sure you want to cancel order ${order.orderNumber}? Reserved item stock will be released.`}
        confirmText="Yes, Cancel Order"
        loading={cancelling}
        onConfirm={handleCancelOrder}
        onCancel={() => setCancelModalOpen(false)}
      />
    </div>
  );
};

export default OrderDetails;

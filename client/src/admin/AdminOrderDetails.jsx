import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Package, Save } from 'lucide-react';
import AdminLayout from '../components/admin/AdminLayout';
import OrderStatusBadge from '../components/orders/OrderStatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorState from '../components/common/ErrorState';
import { getOrderByIdApi } from '../api/orderApi';
import { updateOrderPaymentStatusApi, updateOrderStatusApi } from '../api/adminApi';
import { useToast } from '../hooks/useToast';
import { formatCurrency, formatDateTime } from '../utils/formatCurrency';
import { FALLBACK_PRODUCT_IMAGE, handleImageError, resolveImageUrl } from '../utils/imageHelper';

const STATUS_TRANSITIONS = {
  pending: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
  processing: ['processing', 'shipped', 'delivered', 'cancelled'],
  shipped: ['shipped', 'delivered'],
  delivered: ['delivered'],
  cancelled: ['cancelled'],
};

const AdminOrderDetails = () => {
  const { id } = useParams();
  const toast = useToast();

  const [order, setOrder] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedPayment, setSelectedPayment] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [updatingPayment, setUpdatingPayment] = useState(false);
  const [error, setError] = useState('');

  const loadOrder = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getOrderByIdApi(id);
      const loaded = res.data.order;
      setOrder(loaded);
      setSelectedStatus(loaded.status);
      setSelectedPayment(loaded.paymentStatus);
    } catch (err) {
      setError(err.message || 'Order not found.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleStatusUpdate = async () => {
    if (!order || selectedStatus === order.status) return;
    setUpdatingStatus(true);
    try {
      const res = await updateOrderStatusApi(order._id, selectedStatus);
      setOrder(res.data.order);
      setSelectedStatus(res.data.order.status);
      toast.success(res.message || 'Order status updated');
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
      setSelectedStatus(order.status);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handlePaymentUpdate = async () => {
    if (!order || selectedPayment === order.paymentStatus) return;
    setUpdatingPayment(true);
    try {
      const res = await updateOrderPaymentStatusApi(order._id, selectedPayment);
      setOrder(res.data.order);
      setSelectedPayment(res.data.order.paymentStatus);
      toast.success(res.message || 'Payment status updated');
    } catch (err) {
      toast.error(err.message || 'Failed to update payment status');
      setSelectedPayment(order.paymentStatus);
    } finally {
      setUpdatingPayment(false);
    }
  };

  return (
    <AdminLayout title={order ? `Order ${order.orderNumber}` : 'Order Details'}>
      <div className="breadcrumb">
        <Link to="/admin/orders" className="btn-link">
          <ArrowLeft size={16} />
          Back to Orders
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner fullPage text="Loading order details..." />
      ) : error || !order ? (
        <ErrorState message={error} onRetry={loadOrder} />
      ) : (
        <>
          <div className="admin-order-controls card-panel">
            <div className="admin-order-meta">
              <div>
                <h2>{order.orderNumber}</h2>
                <p className="muted-note">Placed on {formatDateTime(order.createdAt)}</p>
              </div>
              <div className="order-card__badges">
                <OrderStatusBadge status={order.status} />
                <OrderStatusBadge status={order.paymentStatus} />
              </div>
            </div>

            <div className="admin-status-forms">
              <div className="status-control-box">
                <label htmlFor="orderStatusSelect" className="form-label">
                  Order Status
                </label>
                <div className="status-control-row">
                  <select
                    id="orderStatusSelect"
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="form-control"
                    disabled={updatingStatus}
                  >
                    {(STATUS_TRANSITIONS[order.status] || [order.status]).map((st) => (
                      <option key={st} value={st}>
                        {st.charAt(0).toUpperCase() + st.slice(1)}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={updatingStatus || selectedStatus === order.status}
                    onClick={handleStatusUpdate}
                  >
                    <Save size={15} />
                    {updatingStatus ? 'Saving...' : 'Update'}
                  </button>
                </div>
              </div>

              <div className="status-control-box">
                <label htmlFor="paymentStatusSelect" className="form-label">
                  Payment Status ({order.paymentMethod})
                </label>
                <div className="status-control-row">
                  <select
                    id="paymentStatusSelect"
                    value={selectedPayment}
                    onChange={(e) => setSelectedPayment(e.target.value)}
                    className="form-control"
                    disabled={updatingPayment || order.status === 'cancelled'}
                  >
                    <option value="unpaid">Unpaid</option>
                    <option value="paid">Paid</option>
                  </select>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={
                      updatingPayment ||
                      selectedPayment === order.paymentStatus ||
                      order.status === 'cancelled'
                    }
                    onClick={handlePaymentUpdate}
                  >
                    <Save size={15} />
                    {updatingPayment ? 'Saving...' : 'Update'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="confirmation-grid">
            <div className="info-box">
              <h3>
                <MapPin size={17} aria-hidden="true" />
                Customer &amp; Shipping Information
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
                <p className="muted-note">Notes: {order.shippingAddress.instructions}</p>
              )}
            </div>

            <div className="info-box">
              <h3>Order Totals</h3>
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
            <h3 className="card-panel__title">
              <Package size={18} aria-hidden="true" />
              Ordered Items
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
          </div>
        </>
      )}
    </AdminLayout>
  );
};

export default AdminOrderDetails;

const STATUS_STYLES = {
  pending: 'status-badge--warning',
  processing: 'status-badge--info',
  shipped: 'status-badge--primary',
  delivered: 'status-badge--success',
  cancelled: 'status-badge--danger',
  unpaid: 'status-badge--warning',
  paid: 'status-badge--success',
};

const OrderStatusBadge = ({ status }) => {
  const normalized = String(status || '').toLowerCase();
  const variantClass = STATUS_STYLES[normalized] || 'status-badge--neutral';

  return <span className={`status-badge ${variantClass}`}>{status}</span>;
};

export default OrderStatusBadge;

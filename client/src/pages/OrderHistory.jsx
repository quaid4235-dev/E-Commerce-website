import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { getMyOrdersApi } from '../api/orderApi';
import OrderCard from '../components/orders/OrderCard';
import Pagination from '../components/common/Pagination';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrders = useCallback(async (targetPage = 1) => {
    setLoading(true);
    setError('');
    try {
      const res = await getMyOrdersApi({ page: targetPage, limit: 10 });
      setOrders(res.data.orders || []);
      setPagination(res.data.pagination || { page: 1, pages: 1, total: 0 });
    } catch (err) {
      setError(err.message || 'Unable to load order history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders(page);
  }, [page, loadOrders]);

  return (
    <div className="container page-container">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">My Orders</h1>
          <p className="page-subtitle">Track the status and details of your purchases</p>
        </div>
        <Link to="/shop" className="btn btn-outline btn-sm">
          Continue Shopping
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner fullPage text="Loading your orders..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadOrders(page)} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders placed yet"
          description="When you place an order, it will appear here with real-time status tracking."
          action={
            <Link to="/shop" className="btn btn-primary">
              Start Shopping
            </Link>
          }
        />
      ) : (
        <>
          <div className="orders-list">
            {orders.map((order) => (
              <OrderCard key={order._id} order={order} />
            ))}
          </div>
          <Pagination
            page={pagination.page}
            pages={pagination.pages}
            onPageChange={(nextPage) => setPage(nextPage)}
          />
        </>
      )}
    </div>
  );
};

export default OrderHistory;

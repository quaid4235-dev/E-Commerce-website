import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Users,
  ClipboardList,
  Clock,
  Banknote,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import AdminLayout from '../components/admin/AdminLayout';
import StatCard from '../components/admin/StatCard';
import OrderStatusBadge from '../components/orders/OrderStatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorState from '../components/common/ErrorState';
import { getDashboardStatsApi } from '../api/adminApi';
import { formatCurrency, formatDate } from '../utils/formatCurrency';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getDashboardStatsApi();
      setData(res.data);
    } catch (err) {
      setError(err.message || 'Unable to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return (
    <AdminLayout title="Dashboard Overview">
      {loading ? (
        <LoadingSpinner fullPage text="Loading business metrics..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadDashboard} />
      ) : (
        <>
          <div className="stats-grid">
            <StatCard
              title="Total Sales"
              value={formatCurrency(data.stats.totalSales)}
              subtitle={`Paid: ${formatCurrency(data.stats.paidSales)}`}
              icon={Banknote}
              tone="success"
            />
            <StatCard
              title="Total Orders"
              value={data.stats.totalOrders}
              subtitle={`${data.stats.pendingOrders} pending processing`}
              icon={ClipboardList}
              tone="primary"
            />
            <StatCard
              title="Pending Orders"
              value={data.stats.pendingOrders}
              subtitle="Needs review or dispatch"
              icon={Clock}
              tone="warning"
            />
            <StatCard
              title="Total Products"
              value={data.stats.totalProducts}
              subtitle={`${data.lowStockProducts.length} low-stock alert(s)`}
              icon={Package}
              tone="info"
            />
            <StatCard
              title="Customers"
              value={data.stats.totalCustomers}
              subtitle="Registered shopper accounts"
              icon={Users}
              tone="primary"
            />
          </div>

          <div className="admin-dashboard-grid">
            <section className="card-panel">
              <div className="section-header section-header--compact">
                <h2 className="card-panel__title">Recent Orders</h2>
                <Link to="/admin/orders" className="btn-link">
                  View All <ArrowRight size={15} />
                </Link>
              </div>

              {data.recentOrders.length === 0 ? (
                <p className="muted-note">No orders placed yet.</p>
              ) : (
                <div className="table-responsive">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Order #</th>
                        <th>Customer</th>
                        <th>Date</th>
                        <th>Total</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recentOrders.map((order) => (
                        <tr key={order._id}>
                          <td>
                            <Link to={`/admin/orders/${order._id}`} className="table-link">
                              {order.orderNumber}
                            </Link>
                          </td>
                          <td>{order.user?.name || order.shippingAddress?.fullName}</td>
                          <td>{formatDate(order.createdAt)}</td>
                          <td>{formatCurrency(order.totalAmount)}</td>
                          <td>
                            <OrderStatusBadge status={order.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="card-panel">
              <div className="section-header section-header--compact">
                <h2 className="card-panel__title">
                  <AlertTriangle size={18} aria-hidden="true" />
                  Low Stock Products
                </h2>
                <Link to="/admin/products" className="btn-link">
                  Manage <ArrowRight size={15} />
                </Link>
              </div>

              {data.lowStockProducts.length === 0 ? (
                <p className="muted-note">All products have healthy stock levels.</p>
              ) : (
                <div className="low-stock-list">
                  {data.lowStockProducts.map((prod) => (
                    <Link
                      key={prod._id}
                      to={`/admin/products/edit/${prod._id}`}
                      className="low-stock-item"
                    >
                      <div>
                        <strong>{prod.name}</strong>
                        <span>
                          {prod.category?.name || 'Uncategorized'} &bull; SKU {prod.sku}
                        </span>
                      </div>
                      <span
                        className={`stock-pill ${
                          prod.stock === 0 ? 'stock-pill--out' : 'stock-pill--low'
                        }`}
                      >
                        {prod.stock === 0 ? 'Out of stock' : `${prod.stock} left`}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </AdminLayout>
  );
};

export default AdminDashboard;

import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Eye, X } from 'lucide-react';
import AdminLayout from '../components/admin/AdminLayout';
import Pagination from '../components/common/Pagination';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorState from '../components/common/ErrorState';
import OrderStatusBadge from '../components/orders/OrderStatusBadge';
import { getAdminCustomerDetailsApi, getAdminCustomersApi } from '../api/adminApi';
import { formatCurrency, formatDate } from '../utils/formatCurrency';
import { useToast } from '../hooks/useToast';

const AdminCustomers = () => {
  const toast = useToast();
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedDetail, setSelectedDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getAdminCustomersApi({
        search: search.trim(),
        page,
        limit: 15,
      });
      setCustomers(res.data.customers || []);
      setPagination(res.data.pagination || { page: 1, pages: 1, total: 0 });
    } catch (err) {
      setError(err.message || 'Unable to load customers.');
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const handleInspectCustomer = async (customerId) => {
    setDetailLoading(true);
    try {
      const res = await getAdminCustomerDetailsApi(customerId);
      setSelectedDetail(res.data);
    } catch (err) {
      toast.error(err.message || 'Could not load customer details');
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <AdminLayout title="Customer Management">
      <div className="admin-toolbar">
        <div className="admin-search-box">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search customers by name, email, phone..."
            aria-label="Search customers"
            className="form-control"
          />
        </div>
        <span className="muted-note">{pagination.total} registered customer(s)</span>
      </div>

      {loading ? (
        <LoadingSpinner fullPage text="Loading registered customers..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadCustomers} />
      ) : customers.length === 0 ? (
        <div className="card-panel">
          <p className="muted-note">No customers found.</p>
        </div>
      ) : (
        <div className="card-panel">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Registered</th>
                  <th>Total Orders</th>
                  <th>Total Spent</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((cust) => (
                  <tr key={cust._id}>
                    <td>
                      <div>
                        <strong>{cust.name}</strong>
                        <br />
                        <span className="muted-note">{cust.email}</span>
                      </div>
                    </td>
                    <td>{cust.phone || '—'}</td>
                    <td>{formatDate(cust.createdAt)}</td>
                    <td>{cust.totalOrders}</td>
                    <td>{formatCurrency(cust.totalSpent)}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => handleInspectCustomer(cust._id)}
                      >
                        <Eye size={15} />
                        View History
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={pagination.page}
            pages={pagination.pages}
            onPageChange={(nextPage) => setPage(nextPage)}
          />
        </div>
      )}

      {(selectedDetail || detailLoading) && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedDetail(null)}
        >
          <div className="modal-card modal-card--wide" onClick={(e) => e.stopPropagation()}>
            <div className="modal-card__header">
              <h3>Customer Details</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setSelectedDetail(null)}
                aria-label="Close customer details"
              >
                <X size={18} />
              </button>
            </div>

            {detailLoading ? (
              <LoadingSpinner text="Loading customer profile..." />
            ) : (
              selectedDetail && (
                <div className="customer-detail-body">
                  <div className="customer-detail-summary">
                    <p>
                      <strong>Name:</strong> {selectedDetail.customer.name}
                    </p>
                    <p>
                      <strong>Email:</strong> {selectedDetail.customer.email}
                    </p>
                    <p>
                      <strong>Phone:</strong> {selectedDetail.customer.phone || 'Not provided'}
                    </p>
                    <p>
                      <strong>Joined:</strong> {formatDate(selectedDetail.customer.createdAt)}
                    </p>
                  </div>

                  <h4>Order History ({selectedDetail.orders.length})</h4>
                  {selectedDetail.orders.length === 0 ? (
                    <p className="muted-note">This customer has not placed any orders yet.</p>
                  ) : (
                    <div className="mini-orders-list">
                      {selectedDetail.orders.map((ord) => (
                        <Link
                          key={ord._id}
                          to={`/admin/orders/${ord._id}`}
                          className="mini-order-item"
                          onClick={() => setSelectedDetail(null)}
                        >
                          <div>
                            <strong>{ord.orderNumber}</strong>
                            <span>{formatDate(ord.createdAt)}</span>
                          </div>
                          <div className="mini-order-item__right">
                            <OrderStatusBadge status={ord.status} />
                            <strong>{formatCurrency(ord.totalAmount)}</strong>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminCustomers;

import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Eye, Search } from 'lucide-react';
import AdminLayout from '../components/admin/AdminLayout';
import Pagination from '../components/common/Pagination';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorState from '../components/common/ErrorState';
import ConfirmationModal from '../components/common/ConfirmationModal';
import {
  deleteProductApi,
  getAdminCategoriesApi,
  getAdminProductsApi,
} from '../api/adminApi';
import { useToast } from '../hooks/useToast';
import { formatCurrency } from '../utils/formatCurrency';
import { FALLBACK_PRODUCT_IMAGE, handleImageError, resolveImageUrl } from '../utils/imageHelper';

const AdminProducts = () => {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    getAdminCategoriesApi()
      .then((res) => setCategories(res?.data?.categories || []))
      .catch(() => {});
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getAdminProductsApi({
        search: search.trim(),
        category,
        page,
        limit: 12,
      });
      setProducts(res.data.products || []);
      setPagination(res.data.pagination || { page: 1, pages: 1, total: 0 });
    } catch (err) {
      setError(err.message || 'Could not load products.');
    } finally {
      setLoading(false);
    }
  }, [search, category, page]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProductApi(deleteTarget._id);
      toast.success(`Deleted "${deleteTarget.name}"`);
      setDeleteTarget(null);
      loadProducts();
    } catch (err) {
      toast.error(err.message || 'Could not delete product');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout title="Product Management">
      <div className="admin-toolbar">
        <div className="admin-toolbar__filters">
          <div className="admin-search-box">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name or SKU..."
              aria-label="Search products"
              className="form-control"
            />
          </div>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="form-control"
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <Link to="/admin/products/add" className="btn btn-primary">
          <Plus size={17} />
          Add New Product
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner fullPage text="Loading products..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadProducts} />
      ) : products.length === 0 ? (
        <div className="card-panel">
          <p className="muted-note">No products match your filter criteria.</p>
        </div>
      ) : (
        <div className="card-panel">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((prod) => (
                  <tr key={prod._id}>
                    <td>
                      <div className="table-product">
                        <img
                          src={resolveImageUrl(prod.images?.[0], FALLBACK_PRODUCT_IMAGE)}
                          alt={prod.name}
                          onError={(e) => handleImageError(e, FALLBACK_PRODUCT_IMAGE)}
                        />
                        <div>
                          <strong>{prod.name}</strong>
                          <span>SKU: {prod.sku}</span>
                        </div>
                      </div>
                    </td>
                    <td>{prod.category?.name || '—'}</td>
                    <td>{formatCurrency(prod.price)}</td>
                    <td>
                      <span
                        className={`stock-pill ${
                          prod.stock === 0
                            ? 'stock-pill--out'
                            : prod.stock <= 5
                            ? 'stock-pill--low'
                            : 'stock-pill--in'
                        }`}
                      >
                        {prod.stock}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`status-badge ${
                          prod.isActive ? 'status-badge--success' : 'status-badge--neutral'
                        }`}
                      >
                        {prod.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="table-actions">
                        <Link
                          to={`/product/${prod._id}`}
                          className="icon-btn"
                          title="View in storefront"
                          aria-label={`View ${prod.name}`}
                        >
                          <Eye size={16} />
                        </Link>
                        <Link
                          to={`/admin/products/edit/${prod._id}`}
                          className="icon-btn"
                          title="Edit product"
                          aria-label={`Edit ${prod.name}`}
                        >
                          <Pencil size={16} />
                        </Link>
                        <button
                          type="button"
                          className="icon-btn icon-btn--danger"
                          onClick={() => setDeleteTarget(prod)}
                          title="Delete product"
                          aria-label={`Delete ${prod.name}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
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

      <ConfirmationModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Product?"
        message={`Are you sure you want to permanently delete "${deleteTarget?.name}"?`}
        confirmText="Delete Product"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  );
};

export default AdminProducts;

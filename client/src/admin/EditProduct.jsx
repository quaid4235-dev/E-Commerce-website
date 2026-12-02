import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import AdminLayout from '../components/admin/AdminLayout';
import ProductForm from '../components/admin/ProductForm';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorState from '../components/common/ErrorState';
import { getAdminProductByIdApi, updateProductApi } from '../api/adminApi';
import { useToast } from '../hooks/useToast';

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    getAdminProductByIdApi(id)
      .then((res) => {
        if (active) setProduct(res.data.product);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Product not found');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleUpdate = async (payload) => {
    setSubmitting(true);
    try {
      await updateProductApi(id, payload);
      toast.success('Product updated successfully!');
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.message || 'Could not update product');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout title="Edit Product">
      <div className="breadcrumb">
        <Link to="/admin/products" className="btn-link">
          <ArrowLeft size={16} />
          Back to Products
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner fullPage text="Loading product details..." />
      ) : error ? (
        <ErrorState message={error} />
      ) : (
        <ProductForm
          initialData={product}
          onSubmit={handleUpdate}
          submitting={submitting}
          submitLabel="Update Product"
        />
      )}
    </AdminLayout>
  );
};

export default EditProduct;

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import AdminLayout from '../components/admin/AdminLayout';
import ProductForm from '../components/admin/ProductForm';
import { createProductApi } from '../api/adminApi';
import { useToast } from '../hooks/useToast';

const AddProduct = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (payload) => {
    setSubmitting(true);
    try {
      await createProductApi(payload);
      toast.success('Product created successfully!');
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.message || 'Could not create product');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout title="Add New Product">
      <div className="breadcrumb">
        <Link to="/admin/products" className="btn-link">
          <ArrowLeft size={16} />
          Back to Products
        </Link>
      </div>
      <ProductForm onSubmit={handleCreate} submitting={submitting} submitLabel="Create Product" />
    </AdminLayout>
  );
};

export default AddProduct;

import { useEffect, useState } from 'react';
import { Upload, Plus, Trash2, Loader2, Save } from 'lucide-react';
import { getAdminCategoriesApi, uploadImagesApi } from '../../api/adminApi';
import { useToast } from '../../hooks/useToast';
import FormInput from '../common/FormInput';
import { FALLBACK_PRODUCT_IMAGE, handleImageError, resolveImageUrl } from '../../utils/imageHelper';

const ProductForm = ({ initialData = null, onSubmit, submitting = false, submitLabel = 'Save Product' }) => {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    name: initialData?.name || '',
    description: initialData?.description || '',
    price: initialData?.price ?? '',
    originalPrice: initialData?.originalPrice ?? '',
    category: initialData?.category?._id || initialData?.category || '',
    sku: initialData?.sku || '',
    stock: initialData?.stock ?? 0,
    featured: Boolean(initialData?.featured),
    isActive: initialData?.isActive !== undefined ? Boolean(initialData.isActive) : true,
    images:
      Array.isArray(initialData?.images) && initialData.images.length > 0
        ? initialData.images
        : [],
  });

  useEffect(() => {
    getAdminCategoriesApi()
      .then((res) => {
        const list = res?.data?.categories || [];
        setCategories(list);
        if (!form.category && list.length > 0) {
          setForm((prev) => ({ ...prev, category: list[0]._id }));
        }
      })
      .catch(() => {});
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const formData = new FormData();
    files.forEach((file) => formData.append('images', file));

    setUploading(true);
    try {
      const res = await uploadImagesApi(formData);
      const uploadedUrls = res?.data?.urls || [];
      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls],
      }));
      toast.success(`${uploadedUrls.length} image(s) uploaded`);
    } catch (err) {
      toast.error(err.message || 'Image upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    setForm((prev) => ({
      ...prev,
      images: [...prev.images, trimmed],
    }));
    setNewImageUrl('');
  };

  const handleRemoveImage = (index) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== index),
    }));
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      next.name = 'Product name must be at least 2 characters.';
    }
    if (!form.description.trim() || form.description.trim().length < 10) {
      next.description = 'Description must be at least 10 characters.';
    }
    if (form.price === '' || Number(form.price) < 0 || Number.isNaN(Number(form.price))) {
      next.price = 'Valid non-negative price is required.';
    }
    if (
      form.originalPrice !== '' &&
      form.originalPrice !== null &&
      Number(form.originalPrice) < Number(form.price)
    ) {
      next.originalPrice = 'Original price must be greater than or equal to selling price.';
    }
    if (!form.category) {
      next.category = 'Please select a category.';
    }
    if (!form.sku.trim()) {
      next.sku = 'SKU is required.';
    }
    if (
      form.stock === '' ||
      Number(form.stock) < 0 ||
      !Number.isInteger(Number(form.stock))
    ) {
      next.stock = 'Stock must be a non-negative whole number.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please review the highlighted fields.');
      return;
    }

    onSubmit({
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      originalPrice:
        form.originalPrice !== '' && form.originalPrice !== null
          ? Number(form.originalPrice)
          : null,
      category: form.category,
      sku: form.sku.trim().toUpperCase(),
      stock: parseInt(form.stock, 10),
      featured: form.featured,
      isActive: form.isActive,
      images: form.images.length > 0 ? form.images : ['/images/placeholder-product.svg'],
    });
  };

  return (
    <form className="card-panel admin-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid-2">
        <FormInput
          name="name"
          label="Product Name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
          placeholder="e.g., SoundPulse Pro ANC Wireless Earbuds"
          required
        />
        <FormInput
          name="sku"
          label="SKU"
          value={form.sku}
          onChange={handleChange}
          error={errors.sku}
          placeholder="e.g., CA-EL-005"
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="description" className="form-label">
          Product Description <span className="required-mark">*</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          value={form.description}
          onChange={handleChange}
          className="form-control"
          placeholder="Detailed product features, materials, and specifications..."
        />
        {errors.description && <span className="form-error">{errors.description}</span>}
      </div>

      <div className="form-grid-4">
        <FormInput
          name="price"
          label="Price (PKR)"
          type="number"
          min="0"
          step="1"
          value={form.price}
          onChange={handleChange}
          error={errors.price}
          required
        />
        <FormInput
          name="originalPrice"
          label="Original Price (Optional)"
          type="number"
          min="0"
          step="1"
          value={form.originalPrice}
          onChange={handleChange}
          error={errors.originalPrice}
        />
        <FormInput
          name="stock"
          label="Stock Quantity"
          type="number"
          min="0"
          step="1"
          value={form.stock}
          onChange={handleChange}
          error={errors.stock}
          required
        />
        <div className={`form-group ${errors.category ? 'form-group--error' : ''}`}>
          <label htmlFor="category" className="form-label">
            Category <span className="required-mark">*</span>
          </label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
            className="form-control"
          >
            <option value="">Select category</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.category && <span className="form-error">{errors.category}</span>}
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Product Images</label>
        <div className="image-manager">
          <div className="image-manager__controls">
            <label className="btn btn-outline btn-sm upload-btn">
              {uploading ? <Loader2 size={15} className="spin-icon" /> : <Upload size={15} />}
              {uploading ? 'Uploading...' : 'Upload Image(s)'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/svg+xml"
                multiple
                onChange={handleFileUpload}
                disabled={uploading}
                hidden
              />
            </label>

            <div className="image-url-adder">
              <input
                type="text"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="Or paste image path / URL (e.g., /images/prod-earbuds.svg)"
                className="form-control"
              />
              <button type="button" className="btn btn-outline btn-sm" onClick={handleAddImageUrl}>
                <Plus size={15} />
                Add URL
              </button>
            </div>
          </div>

          {form.images.length > 0 && (
            <div className="image-preview-grid">
              {form.images.map((img, idx) => (
                <div key={`${img}-${idx}`} className="image-preview-card">
                  <img
                    src={resolveImageUrl(img, FALLBACK_PRODUCT_IMAGE)}
                    alt={`Preview ${idx + 1}`}
                    onError={(e) => handleImageError(e, FALLBACK_PRODUCT_IMAGE)}
                  />
                  <button
                    type="button"
                    className="image-preview-card__remove"
                    onClick={() => handleRemoveImage(idx)}
                    aria-label="Remove image"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="form-checkbox-row">
        <label className="filter-checkbox">
          <input
            type="checkbox"
            name="featured"
            checked={form.featured}
            onChange={handleChange}
          />
          <span>Feature on Homepage</span>
        </label>

        <label className="filter-checkbox">
          <input
            type="checkbox"
            name="isActive"
            checked={form.isActive}
            onChange={handleChange}
          />
          <span>Active (Visible in Storefront)</span>
        </label>
      </div>

      <div className="admin-form__actions">
        <button type="submit" className="btn btn-primary" disabled={submitting || uploading}>
          {submitting ? (
            <>
              <Loader2 size={16} className="spin-icon" />
              Saving...
            </>
          ) : (
            <>
              <Save size={16} />
              {submitLabel}
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default ProductForm;

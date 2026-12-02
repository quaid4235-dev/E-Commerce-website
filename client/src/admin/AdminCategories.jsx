import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Save, X, Upload, Loader2 } from 'lucide-react';
import AdminLayout from '../components/admin/AdminLayout';
import FormInput from '../components/common/FormInput';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorState from '../components/common/ErrorState';
import ConfirmationModal from '../components/common/ConfirmationModal';
import {
  createCategoryApi,
  deleteCategoryApi,
  getAdminCategoriesApi,
  uploadImagesApi,
  updateCategoryApi,
} from '../api/adminApi';
import { useToast } from '../hooks/useToast';
import { FALLBACK_CATEGORY_IMAGE, handleImageError, resolveImageUrl } from '../utils/imageHelper';

const INITIAL_FORM = {
  name: '',
  slug: '',
  description: '',
  image: '/images/category-default.svg',
  isActive: true,
};

const createSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

const isValidImageReference = (value) => {
  if (!value) return true;
  if (value.startsWith('/')) return true;
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};

const AdminCategories = () => {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [slugEdited, setSlugEdited] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getAdminCategoriesApi();
      setCategories(res.data.categories || []);
    } catch (err) {
      setError(err.message || 'Unable to load categories.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    const name = form.name.trim();
    const slug = form.slug.trim();
    const image = form.image.trim();

    if (name.length < 2 || name.length > 60) {
      nextErrors.name = 'Category name must be between 2 and 60 characters.';
    }
    if (form.description.trim().length > 500) {
      nextErrors.description = 'Description cannot exceed 500 characters.';
    }
    if (slug && (slug.length > 80 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))) {
      nextErrors.slug = 'Use lowercase letters, numbers, and hyphens for the slug.';
    }
    if (!slug && !createSlug(name)) {
      nextErrors.slug = 'A valid slug could not be generated from this category name.';
    }
    if (image && (image.length > 500 || !isValidImageReference(image))) {
      nextErrors.image = 'Enter a valid image URL or a root-relative image path.';
    }

    setFormErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error('Please correct the highlighted category fields.');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await updateCategoryApi(editingId, {
          ...form,
          name,
          slug,
          description: form.description.trim(),
          image,
        });
        toast.success('Category updated successfully');
      } else {
        await createCategoryApi({
          ...form,
          name,
          slug,
          description: form.description.trim(),
          image,
        });
        toast.success('Category created successfully');
      }
      setEditingId(null);
      setForm(INITIAL_FORM);
      setFormErrors({});
      setSlugEdited(false);
      await loadCategories();
    } catch (err) {
      toast.error(err.message || 'Could not save category');
    } finally {
      setSaving(false);
    }
  };

  const handleStartEdit = (cat) => {
    setEditingId(cat._id);
    setForm({
      name: cat.name,
      slug: cat.slug || '',
      description: cat.description || '',
      image: cat.image || '/images/category-default.svg',
      isActive: cat.isActive,
    });
    setFormErrors({});
    setSlugEdited(false);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setFormErrors({});
    setSlugEdited(false);
  };

  const handleImageUpload = async (e) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('images', file);
    setUploading(true);
    try {
      const res = await uploadImagesApi(formData);
      const image = res?.data?.urls?.[0];
      if (!image) throw new Error('Image upload did not return a file path.');
      setForm((prev) => ({ ...prev, image }));
      setFormErrors((prev) => ({ ...prev, image: '' }));
      toast.success('Category image uploaded successfully');
    } catch (err) {
      toast.error(err.message || 'Category image upload failed');
    } finally {
      setUploading(false);
      input.value = '';
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteCategoryApi(deleteTarget._id);
      toast.success(`Category "${deleteTarget.name}" deleted`);
      setDeleteTarget(null);
      await loadCategories();
    } catch (err) {
      toast.error(err.message || 'Could not delete category');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout title="Category Management">
      <div className="admin-categories-grid">
        <form className="card-panel" onSubmit={handleSubmit}>
          <div className="section-header section-header--compact">
            <h2 className="card-panel__title">
              {editingId ? 'Edit Category' : 'Add New Category'}
            </h2>
          </div>

          <FormInput
            name="name"
            label="Category Name"
            value={form.name}
            onChange={(e) => {
              const name = e.target.value;
              setForm((prev) => ({
                ...prev,
                name,
                slug: slugEdited ? prev.slug : createSlug(name),
              }));
              setFormErrors((prev) => ({
                ...prev,
                name: '',
                slug: slugEdited ? prev.slug : '',
              }));
            }}
            placeholder="e.g., Smart Gadgets"
            error={formErrors.name}
            required
          />

          <FormInput
            name="slug"
            label="Category Slug"
            value={form.slug}
            onChange={(e) => {
              setSlugEdited(true);
              setForm((prev) => ({ ...prev, slug: e.target.value }));
              setFormErrors((prev) => ({ ...prev, slug: '' }));
            }}
            placeholder="smart-gadgets"
            helperText="Used in shop category links."
            error={formErrors.slug}
          />

          <div className="form-group">
            <label htmlFor="cat-desc" className="form-label">
              Description
            </label>
            <textarea
              id="cat-desc"
              rows={3}
              value={form.description}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, description: e.target.value }));
                setFormErrors((prev) => ({ ...prev, description: '' }));
              }}
              className="form-control"
              aria-invalid={Boolean(formErrors.description)}
              aria-describedby={formErrors.description ? 'cat-desc-error' : undefined}
              placeholder="Short description of products in this category"
            />
            {formErrors.description && (
              <span id="cat-desc-error" className="form-error" role="alert">
                {formErrors.description}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="category-image" className="form-label">
              Category Image Path / URL
            </label>
            <div className="image-manager">
              <div className="image-manager__controls">
                <div className="image-url-adder">
                  <input
                    id="category-image"
                    type="text"
                    value={form.image}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, image: e.target.value }));
                      setFormErrors((prev) => ({ ...prev, image: '' }));
                    }}
                    placeholder="/images/cat-electronics.svg"
                    className="form-control"
                    aria-invalid={Boolean(formErrors.image)}
                    aria-describedby={formErrors.image ? 'category-image-error' : undefined}
                  />
                </div>
                <label className="btn btn-outline btn-sm upload-btn">
                  {uploading ? (
                    <Loader2 size={15} className="spin-icon" />
                  ) : (
                    <Upload size={15} />
                  )}
                  {uploading ? 'Uploading...' : 'Upload Image'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/svg+xml"
                    onChange={handleImageUpload}
                    disabled={uploading || saving}
                    hidden
                  />
                </label>
              </div>
              {formErrors.image && (
                <span id="category-image-error" className="form-error" role="alert">
                  {formErrors.image}
                </span>
              )}
              {form.image && (
                <div className="image-preview-grid">
                  <div className="image-preview-card">
                    <img
                      src={resolveImageUrl(form.image, FALLBACK_CATEGORY_IMAGE)}
                      alt="Category image preview"
                      onError={(e) => handleImageError(e, FALLBACK_CATEGORY_IMAGE)}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <label className="filter-checkbox">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((prev) => ({ ...prev, isActive: e.target.checked }))}
            />
            <span>Active on storefront</span>
          </label>

          <div className="admin-form__actions">
            <button type="submit" className="btn btn-primary" disabled={saving || uploading}>
              {editingId ? <Save size={16} /> : <Plus size={16} />}
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Category'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleCancelEdit}
                disabled={saving || uploading}
              >
                <X size={16} />
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="card-panel">
          <h2 className="card-panel__title">All Categories ({categories.length})</h2>
          {loading ? (
            <LoadingSpinner text="Loading categories..." />
          ) : error ? (
            <ErrorState message={error} onRetry={loadCategories} />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Slug</th>
                    <th>Products</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((cat) => (
                    <tr key={cat._id}>
                      <td>
                        <div className="table-product">
                          <img
                            src={resolveImageUrl(cat.image, FALLBACK_CATEGORY_IMAGE)}
                            alt={cat.name}
                            onError={(e) => handleImageError(e, FALLBACK_CATEGORY_IMAGE)}
                          />
                          <div>
                            <strong>{cat.name}</strong>
                            <span>{cat.description || 'No description'}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <code>{cat.slug}</code>
                      </td>
                      <td>{cat.productCount || 0}</td>
                      <td>
                        <span
                          className={`status-badge ${
                            cat.isActive ? 'status-badge--success' : 'status-badge--neutral'
                          }`}
                        >
                          {cat.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => handleStartEdit(cat)}
                            aria-label={`Edit ${cat.name}`}
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn icon-btn--danger"
                            onClick={() => setDeleteTarget(cat)}
                            aria-label={`Delete ${cat.name}`}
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
          )}
        </div>
      </div>

      <ConfirmationModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Category?"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? Categories with assigned products cannot be deleted until reassigned.`}
        confirmText="Delete Category"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  );
};

export default AdminCategories;

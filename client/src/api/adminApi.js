import api from './axios';

export const getDashboardStatsApi = async () => {
  const { data } = await api.get('/admin/dashboard');
  return data;
};

export const getAdminProductsApi = async (params = {}) => {
  const { data } = await api.get('/admin/products', { params });
  return data;
};

export const getAdminProductByIdApi = async (id) => {
  const { data } = await api.get(`/admin/products/${id}`);
  return data;
};

export const createProductApi = async (payload) => {
  const { data } = await api.post('/products', payload);
  return data;
};

export const updateProductApi = async (id, payload) => {
  const { data } = await api.put(`/products/${id}`, payload);
  return data;
};

export const deleteProductApi = async (id) => {
  const { data } = await api.delete(`/products/${id}`);
  return data;
};

export const uploadImagesApi = async (formData) => {
  const { data } = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const getAdminCategoriesApi = async () => {
  const { data } = await api.get('/admin/categories');
  return data;
};

export const createCategoryApi = async (payload) => {
  const { data } = await api.post('/categories', payload);
  return data;
};

export const updateCategoryApi = async (id, payload) => {
  const { data } = await api.put(`/categories/${id}`, payload);
  return data;
};

export const deleteCategoryApi = async (id) => {
  const { data } = await api.delete(`/categories/${id}`);
  return data;
};

export const getAdminOrdersApi = async (params = {}) => {
  const { data } = await api.get('/admin/orders', { params });
  return data;
};

export const updateOrderStatusApi = async (id, status) => {
  const { data } = await api.put(`/admin/orders/${id}/status`, { status });
  return data;
};

export const updateOrderPaymentStatusApi = async (id, paymentStatus) => {
  const { data } = await api.put(`/admin/orders/${id}/payment`, { paymentStatus });
  return data;
};

export const getAdminCustomersApi = async (params = {}) => {
  const { data } = await api.get('/admin/users', { params });
  return data;
};

export const getAdminCustomerDetailsApi = async (id) => {
  const { data } = await api.get(`/admin/users/${id}`);
  return data;
};

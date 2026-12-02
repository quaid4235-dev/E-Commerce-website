import api from './axios';

export const getProductsApi = async (params = {}) => {
  const { data } = await api.get('/products', { params });
  return data;
};

export const getProductByIdApi = async (id) => {
  const { data } = await api.get(`/products/${id}`);
  return data;
};

export const getCategoriesApi = async () => {
  const { data } = await api.get('/categories');
  return data;
};

export const getCategoryByIdApi = async (id) => {
  const { data } = await api.get(`/categories/${id}`);
  return data;
};

export const getStoreConfigApi = async () => {
  const { data } = await api.get('/config');
  return data;
};

export const subscribeNewsletterApi = async (email) => {
  const { data } = await api.post('/newsletter', { email });
  return data;
};

import api from './axios';

export const getCartApi = async () => {
  const { data } = await api.get('/cart');
  return data;
};

export const addToCartApi = async (productId, quantity = 1) => {
  const { data } = await api.post('/cart', { productId, quantity });
  return data;
};

export const updateCartItemApi = async (productId, quantity) => {
  const { data } = await api.put(`/cart/${productId}`, { quantity });
  return data;
};

export const removeFromCartApi = async (productId) => {
  const { data } = await api.delete(`/cart/${productId}`);
  return data;
};

export const clearCartApi = async () => {
  const { data } = await api.delete('/cart');
  return data;
};

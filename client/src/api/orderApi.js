import api from './axios';

export const createOrderApi = async (payload) => {
  const { data } = await api.post('/orders', payload);
  return data;
};

export const getMyOrdersApi = async (params = {}) => {
  const { data } = await api.get('/orders', { params });
  return data;
};

export const getOrderByIdApi = async (id) => {
  const { data } = await api.get(`/orders/${id}`);
  return data;
};

export const cancelOrderApi = async (id) => {
  const { data } = await api.put(`/orders/${id}/cancel`);
  return data;
};

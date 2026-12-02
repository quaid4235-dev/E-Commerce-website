import api from './axios';

export const registerApi = async (payload) => {
  const { data } = await api.post('/auth/register', payload);
  return data;
};

export const loginApi = async (payload) => {
  const { data } = await api.post('/auth/login', payload);
  return data;
};

export const getMeApi = async () => {
  const { data } = await api.get('/auth/me');
  return data;
};

export const updateProfileApi = async (payload) => {
  const { data } = await api.put('/auth/profile', payload);
  return data;
};

export const updatePasswordApi = async (payload) => {
  const { data } = await api.put('/auth/password', payload);
  return data;
};

import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Attach token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const registerUser = (data) => api.post('/auth/register', data);
export const loginUser = (data) => api.post('/auth/login', data);
export const getMe = () => api.get('/auth/me');

// Groups
export const getGroups = () => api.get('/groups');
export const getGroup = (id) => api.get(`/groups/${id}`);
export const createGroup = (data) => api.post('/groups', data);
export const addMember = (groupId, data) => api.post(`/groups/${groupId}/members`, data);

// Expenses
export const getExpenses = (groupId) => api.get(`/groups/${groupId}/expenses`);
export const addExpense = (groupId, data) => api.post(`/groups/${groupId}/expenses`, data);
export const deleteExpense = (groupId, expenseId) => api.delete(`/groups/${groupId}/expenses/${expenseId}`);

// Balances
export const getBalances = (groupId) => api.get(`/groups/${groupId}/balances`);
export const getDashboard = () => api.get('/dashboard');

export default api;

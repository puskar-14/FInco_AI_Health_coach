const API_BASE = '/api';

export function getToken() {
  return localStorage.getItem('finai_token');
}

export function setToken(token) {
  if (token) {
    localStorage.setItem('finai_token', token);
  } else {
    localStorage.removeItem('finai_token');
  }
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = { ...(options.headers || {}) };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      message = data.detail || data.message || message;
    } catch {
      // ignore parse error
    }
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }

  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  // Auth
  login: (email, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (email, full_name, password) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, full_name, password }),
    }),
  me: () => request('/auth/me'),
  updateProfile: (payload) =>
    request('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  // Categories
  getCategories: () => request('/categories'),
  createCategory: (payload) =>
    request('/categories', { method: 'POST', body: JSON.stringify(payload) }),
  updateCategory: (id, payload) =>
    request(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteCategory: (id) => request(`/categories/${id}`, { method: 'DELETE' }),

  // Transactions
  uploadFile: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return request('/transactions/upload', { method: 'POST', body: formData });
  },
  uploadSample: () => request('/transactions/upload-sample', { method: 'POST' }),
  addManualTransaction: (payload) =>
    request('/transactions/manual', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getTransactions: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, v);
    });
    return request(`/transactions?${qs.toString()}`);
  },
  classifyTransaction: (id, category, user_notes = '') =>
    request(`/transactions/${id}/classify`, {
      method: 'PATCH',
      body: JSON.stringify({ category, user_notes }),
    }),
  bulkClassify: (items) =>
    request('/transactions/bulk-classify', {
      method: 'POST',
      body: JSON.stringify({ items }),
    }),
  deleteTransaction: (id) => request(`/transactions/${id}`, { method: 'DELETE' }),
  resetTransactions: () => request('/transactions/reset/all', { method: 'DELETE' }),

  // Analytics & Loan
  getDashboard: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, v);
    });
    return request(`/analytics/dashboard?${qs.toString()}`);
  },
  simulateLoan: (payload) =>
    request('/analytics/loan-simulate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Goals & Vault
  getGoals: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, v);
    });
    return request(`/goals?${qs.toString()}`);
  },
  previewGoal: (payload) =>
    request('/goals/preview', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  createGoal: (payload) =>
    request('/goals', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateGoal: (goalId, payload, currency = '$') =>
    request(`/goals/${goalId}?currency=${encodeURIComponent(currency)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  contributeGoal: (goalId, payload, currency = '$') =>
    request(`/goals/${goalId}/contribute?currency=${encodeURIComponent(currency)}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  triggerGoalAutoDeduct: (goalId, currency = '$') =>
    request(`/goals/${goalId}/trigger-auto-deduct?currency=${encodeURIComponent(currency)}`, {
      method: 'POST',
    }),
  withdrawGoal: (goalId, payload, currency = '$') =>
    request(`/goals/${goalId}/withdraw?currency=${encodeURIComponent(currency)}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  completeGoal: (goalId, currency = '$') =>
    request(`/goals/${goalId}/complete?currency=${encodeURIComponent(currency)}`, {
      method: 'POST',
    }),
  deleteGoal: (goalId) => request(`/goals/${goalId}`, { method: 'DELETE' }),

  // Goal Real Payments (UPI QR & Razorpay AutoPay)
  getPaymentConfig: () => request('/payments/config'),
  createGoalUpiLink: (goalId, payload) =>
    request(`/goals/${goalId}/upi-link`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  confirmGoalUpiPayment: (goalId, payload, currency = '$') =>
    request(`/goals/${goalId}/upi-confirm?currency=${encodeURIComponent(currency)}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  createRazorpayOrder: (goalId, payload) =>
    request(`/goals/${goalId}/razorpay/order`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  createRazorpayMandate: (goalId, payload) =>
    request(`/goals/${goalId}/razorpay/mandate`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  verifyRazorpayPayment: (goalId, payload, currency = '$') =>
    request(`/goals/${goalId}/razorpay/verify-payment?currency=${encodeURIComponent(currency)}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  cancelRazorpayMandate: (goalId, payload, currency = '$') =>
    request(`/goals/${goalId}/razorpay/cancel-mandate?currency=${encodeURIComponent(currency)}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // AI Chatbot (TF-IDF + Google Gemini)
  getChatHistory: () => request('/chat/history'),
  askChatbot: (payload) =>
    request('/chat/ask', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  clearChatHistory: () => request('/chat/history', { method: 'DELETE' }),

  // Admin
  getAdminOverview: () => request('/admin/overview'),
  getAdminTransactions: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, v);
    });
    return request(`/admin/transactions?${qs.toString()}`);
  },
  updateUserRole: (userId, payload) =>
    request(`/admin/users/${userId}/role`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  getMlStatus: () => request('/admin/ml/status'),
  retrainMl: (payload) =>
    request('/admin/ml/retrain', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getAdminGoalPayments: (status = 'all') =>
    request(`/admin/goal-payments?status=${encodeURIComponent(status)}`),
  approveAdminGoalPayment: (paymentId, admin_note = '') =>
    request(`/admin/goal-payments/${paymentId}/approve`, {
      method: 'POST',
      body: JSON.stringify({ admin_note }),
    }),
  rejectAdminGoalPayment: (paymentId, admin_note = '') =>
    request(`/admin/goal-payments/${paymentId}/reject`, {
      method: 'POST',
      body: JSON.stringify({ admin_note }),
    }),
};

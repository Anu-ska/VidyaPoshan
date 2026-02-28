// API Client Utility

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean>;
}

async function apiCall<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { params, ...fetchOptions } = options;

  // Build URL with query params
  let url = `${API_BASE_URL}${endpoint}`;
  if (params) {
    const queryString = new URLSearchParams(
      Object.entries(params).map(([k, v]) => [k, String(v)])
    ).toString();
    url += `?${queryString}`;
  }

  // Add default headers
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...fetchOptions.headers,
  };

  // Add auth token if available
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('auth_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const response = await fetch(url, {
    ...fetchOptions,
    headers,
  });

  if (!response.ok) {
    if (response.status === 401) {
      // Handle unauthorized - clear token and redirect
      if (typeof window !== 'undefined') {
        localStorage.removeItem('auth_token');
        window.location.href = '/auth/login';
      }
    }
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// Auth endpoints
export const authAPI = {
  login: (email: string, password: string) =>
    apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (data: any) =>
    apiCall('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  logout: () =>
    apiCall('/auth/logout', {
      method: 'POST',
    }),

  getProfile: () =>
    apiCall('/auth/profile', {
      method: 'GET',
    }),
};

// Centers endpoints
export const centersAPI = {
  list: (params?: any) =>
    apiCall('/centers', {
      method: 'GET',
      params,
    }),

  get: (id: string) =>
    apiCall(`/centers/${id}`, {
      method: 'GET',
    }),

  create: (data: any) =>
    apiCall('/centers', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: any) =>
    apiCall(`/centers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};

// Stock endpoints
export const stockAPI = {
  list: (centerId?: string) =>
    apiCall('/stock', {
      method: 'GET',
      params: centerId ? { center_id: centerId } : undefined,
    }),

  update: (id: string, data: any) =>
    apiCall(`/stock/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  getLowStock: () =>
    apiCall('/stock/low-stock', {
      method: 'GET',
    }),
};

// Distributions endpoints
export const distributionsAPI = {
  list: (params?: any) =>
    apiCall('/distributions', {
      method: 'GET',
      params,
    }),

  create: (data: any) =>
    apiCall('/distributions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  get: (id: string) =>
    apiCall(`/distributions/${id}`, {
      method: 'GET',
    }),
};

// Alerts endpoints
export const alertsAPI = {
  list: (params?: any) =>
    apiCall('/alerts', {
      method: 'GET',
      params,
    }),

  get: (id: string) =>
    apiCall(`/alerts/${id}`, {
      method: 'GET',
    }),

  update: (id: string, data: any) =>
    apiCall(`/alerts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  getByCenter: (centerId: string) =>
    apiCall(`/alerts/center/${centerId}`, {
      method: 'GET',
    }),
};

// Photos endpoints
export const photosAPI = {
  list: (params?: any) =>
    apiCall('/photos', {
      method: 'GET',
      params,
    }),

  upload: (data: FormData) =>
    fetch(`${API_BASE_URL}/photos/upload`, {
      method: 'POST',
      body: data,
      headers: {
        Authorization: `Bearer ${typeof window !== 'undefined' ? localStorage.getItem('auth_token') : ''}`,
      },
    }).then(r => r.json()),

  verify: (id: string, data: any) =>
    apiCall(`/photos/${id}/verify`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// Analytics endpoints
export const analyticsAPI = {
  getDashboard: () =>
    apiCall('/analytics/dashboard', {
      method: 'GET',
    }),

  getMetrics: (centerId?: string, startDate?: string, endDate?: string) =>
    apiCall('/analytics/metrics', {
      method: 'GET',
      params: {
        ...(centerId && { center_id: centerId }),
        ...(startDate && { start_date: startDate }),
        ...(endDate && { end_date: endDate }),
      },
    }),

  getAlertStats: () =>
    apiCall('/analytics/alert-stats', {
      method: 'GET',
    }),

  getCenterPerformance: () =>
    apiCall('/analytics/center-performance', {
      method: 'GET',
    }),

  getRegionalSummary: (state?: string) =>
    apiCall('/analytics/regional-summary', {
      method: 'GET',
      params: state ? { state } : undefined,
    }),
};

// Reports endpoints
export const reportsAPI = {
  generate: (data: any) =>
    apiCall('/reports/generate', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  export: (format: 'pdf' | 'excel', data: any) =>
    apiCall(`/reports/export/${format}`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  list: (params?: any) =>
    apiCall('/reports', {
      method: 'GET',
      params,
    }),
};

// Users endpoints
export const usersAPI = {
  list: (role?: string) =>
    apiCall('/users', {
      method: 'GET',
      params: role ? { role } : undefined,
    }),

  create: (data: any) =>
    apiCall('/users', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: any) =>
    apiCall(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};

export default apiCall;

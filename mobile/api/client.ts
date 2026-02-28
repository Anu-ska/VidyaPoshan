import axios, { AxiosInstance } from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
    });

    this.client.interceptors.request.use(
      async (config) => {
        try {
          const token = await SecureStore.getItemAsync('authToken');
          if (token) {
            config.headers.Authorization = `Bearer ${token}`;
          }
        } catch (error) {
          console.error('Error getting token:', error);
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          await SecureStore.deleteItemAsync('authToken');
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async login(email: string, password: string) {
    const response = await this.client.post('/auth/login', { email, password });
    if (response.data.access_token) {
      await SecureStore.setItemAsync('authToken', response.data.access_token);
    }
    return response.data;
  }

  async logout() {
    await SecureStore.deleteItemAsync('authToken');
    return this.client.post('/auth/logout');
  }

  // Centers endpoints
  async getCenters(filters?: any) {
    return this.client.get('/centers/', { params: filters });
  }

  async getCenter(centerId: string) {
    return this.client.get(`/centers/${centerId}`);
  }

  // Meal entries endpoints
  async getMealEntries(centerId?: string, status?: string) {
    return this.client.get('/meals/', {
      params: { center_id: centerId, status },
    });
  }

  async createMealEntry(data: any) {
    return this.client.post('/meals/', data);
  }

  async updateMealEntry(entryId: string, data: any) {
    return this.client.put(`/meals/${entryId}`, data);
  }

  // Stock endpoints
  async getStock(centerId?: string) {
    return this.client.get('/stock/', { params: { center_id: centerId } });
  }

  async createStock(data: any) {
    return this.client.post('/stock/', data);
  }

  async recordTransaction(stockId: string, data: any) {
    return this.client.post(`/stock/${stockId}/transaction`, data);
  }

  // Attendance endpoints
  async getAttendance(centerId?: string, filters?: any) {
    return this.client.get('/attendance/', {
      params: { center_id: centerId, ...filters },
    });
  }

  async recordAttendance(data: any) {
    return this.client.post('/attendance/', data);
  }

  // Photo verification endpoints
  async uploadPhoto(mealEntryId: string, file: any) {
    const formData = new FormData();
    formData.append('meal_entry_id', mealEntryId);
    formData.append('file', file);
    return this.client.post('/verification/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  }

  async getVerifications(status?: string) {
    return this.client.get('/verification/', { params: { status } });
  }
}

export default new ApiClient();

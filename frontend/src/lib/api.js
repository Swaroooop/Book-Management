import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    // Attach auth token if present
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      // ignore
    }
    console.log(`Making ${config.method?.toUpperCase()} request to ${config.baseURL || ''}${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Books API functions
export const booksAPI = {
  // Get all books with optional filters
  getAll: async (filters = {}) => {
    try {
      const response = await api.get('/api/books', { params: filters });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error?.message || 'Failed to fetch books');
    }
  },

  // Get single book by ID
  getById: async (id) => {
    try {
      const response = await api.get(`/api/books/${id}`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error('Book not found');
      }
      throw new Error(error.response?.data?.error?.message || 'Failed to fetch book');
    }
  },

  // Create new book
  create: async (bookData) => {
    try {
      const response = await api.post('/api/books', bookData);
      return response.data;
    } catch (error) {
      if (error.response?.status === 409) {
        throw new Error('A book with this ISBN already exists');
      }
      if (error.response?.status === 400) {
        const errorMessage = error.response.data?.error?.details?.[0]?.msg || 'Validation failed';
        throw new Error(errorMessage);
      }
      throw new Error(error.response?.data?.error?.message || 'Failed to create book');
    }
  },

  // Update book
  update: async (id, bookData) => {
    try {
      const response = await api.put(`/api/books/${id}`, bookData);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error('Book not found');
      }
      if (error.response?.status === 409) {
        throw new Error('A book with this ISBN already exists');
      }
      if (error.response?.status === 400) {
        const errorMessage = error.response.data?.error?.details?.[0]?.msg || 'Validation failed';
        throw new Error(errorMessage);
      }
      throw new Error(error.response?.data?.error?.message || 'Failed to update book');
    }
  },

  // Delete book
  delete: async (id) => {
    try {
      const response = await api.delete(`/api/books/${id}`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error('Book not found');
      }
      throw new Error(error.response?.data?.error?.message || 'Failed to delete book');
    }
  },
};

// Auth helpers
export const authAPI = {
  register: async (data) => {
    const res = await api.post('/api/auth/register', data);
    return res.data;
  },
  login: async (data) => {
    const res = await api.post('/api/auth/login', data);
    return res.data;
  },
  logout: () => {
    try {
      if (typeof window !== 'undefined') localStorage.removeItem('auth_token');
    } catch (e) {}
  }
};

// Health check
export const healthCheck = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    throw new Error('Backend server is not responding');
  }
};

export default api;

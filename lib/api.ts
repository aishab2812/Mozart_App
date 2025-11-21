// lib/api.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

// API Configuration
const API_BASE_URL = 'https://api.mozart.dev'; // Mozart dev environment
const AUTH_TOKEN_KEY = 'auth_token';

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Auth API Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

// Content API Types
export interface ContentItem {
  id: string;
  title: string;
  content: string;
  status: 'draft' | 'published';
  createdAt: string;
  updatedAt: string;
  wordCount: number;
}

export interface CreateContentRequest {
  title: string;
  content: string;
  status: 'draft' | 'published';
}

export interface UpdateContentRequest {
  title?: string;
  content?: string;
  status?: 'draft' | 'published';
}

// API Client Class
class ApiClient {
  private baseUrl: string;
  private authToken: string | null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
    this.authToken = null;
  }

  // Initialize the API client by loading stored token
  async init() {
    try {
      const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
      if (token) {
        this.authToken = token;
      }
    } catch (error) {
      console.error('Error loading auth token:', error);
    }
  }

  // Set the authentication token
  setAuthToken(token: string | null) {
    this.authToken = token;
    if (token) {
      AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      AsyncStorage.removeItem(AUTH_TOKEN_KEY);
    }
  }

  // Generic fetch method with error handling
  private async fetch<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    
    // Set default headers
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };
    
    // Add auth token if available
    if (this.authToken) {
      headers['Authorization'] = `Bearer ${this.authToken}`;
    }
    
    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });
      
      // Handle HTTP errors
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return {
          success: false,
          error: errorData.message || `HTTP Error: ${response.status}`,
        };
      }
      
      // Parse JSON response
      const data = await response.json();
      
      return {
        success: true,
        data,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error occurred',
      };
    }
  }

  // Auth Methods
  async login(credentials: LoginRequest): Promise<ApiResponse<LoginResponse>> {
    const response = await this.fetch<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    if (response.success && response.data) {
      this.setAuthToken(response.data.token);
    }
    
    return response;
  }

  async register(userData: RegisterRequest): Promise<ApiResponse<LoginResponse>> {
    return this.fetch<LoginResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async logout(): Promise<void> {
    this.setAuthToken(null);
  }

  // Content Methods
  async getContentItems(): Promise<ApiResponse<ContentItem[]>> {
    return this.fetch<ContentItem[]>('/content', {
      method: 'GET',
    });
  }

  async getContentItem(id: string): Promise<ApiResponse<ContentItem>> {
    return this.fetch<ContentItem>(`/content/${id}`, {
      method: 'GET',
    });
  }

  async createContent(
    content: CreateContentRequest
  ): Promise<ApiResponse<ContentItem>> {
    return this.fetch<ContentItem>('/content', {
      method: 'POST',
      body: JSON.stringify(content),
    });
  }

  async updateContent(
    id: string,
    updates: UpdateContentRequest
  ): Promise<ApiResponse<ContentItem>> {
    return this.fetch<ContentItem>(`/content/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  async deleteContent(id: string): Promise<ApiResponse<void>> {
    return this.fetch<void>(`/content/${id}`, {
      method: 'DELETE',
    });
  }
}

// Create and export the API client instance
export const apiClient = new ApiClient(API_BASE_URL);

// Initialize the API client
apiClient.init();

// Mock Data for Development
export const mockContentItems: ContentItem[] = [
  {
    id: '1',
    title: 'Project Proposal',
    content: 'Initial draft for client presentation',
    status: 'published',
    createdAt: '2023-05-15T10:00:00Z',
    updatedAt: '2023-05-15T10:00:00Z',
    wordCount: 1240,
  },
  {
    id: '2',
    title: 'Blog Post Ideas',
    content: 'Collection of concepts for upcoming articles',
    status: 'draft',
    createdAt: '2023-05-12T14:30:00Z',
    updatedAt: '2023-05-12T14:30:00Z',
    wordCount: 850,
  },
  {
    id: '3',
    title: 'Marketing Copy',
    content: 'Website copy for new product launch',
    status: 'published',
    createdAt: '2023-05-10T09:15:00Z',
    updatedAt: '2023-05-10T09:15:00Z',
    wordCount: 920,
  },
  {
    id: '4',
    title: 'Meeting Notes',
    content: 'Notes from quarterly strategy meeting',
    status: 'draft',
    createdAt: '2023-05-08T16:45:00Z',
    updatedAt: '2023-05-08T16:45:00Z',
    wordCount: 560,
  },
  {
    id: '5',
    title: 'User Research',
    content: 'Findings from recent user interviews',
    status: 'published',
    createdAt: '2023-05-05T11:20:00Z',
    updatedAt: '2023-05-05T11:20:00Z',
    wordCount: 2100,
  },
];

// Mock API Functions for Development
export const mockApi = {
  login: async (credentials: LoginRequest): Promise<ApiResponse<LoginResponse>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (credentials.email === 'test@example.com' && credentials.password === 'password') {
          resolve({
            success: true,
            data: {
              token: 'mock-jwt-token',
              user: {
                id: '1',
                name: 'Test User',
                email: 'test@example.com',
              },
            },
          });
        } else {
          resolve({
            success: false,
            error: 'Invalid credentials',
          });
        }
      }, 1000);
    });
  },

  register: async (userData: RegisterRequest): Promise<ApiResponse<LoginResponse>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: {
            token: 'mock-jwt-token',
            user: {
              id: '2',
              name: userData.name,
              email: userData.email,
            },
          },
        });
      }, 1000);
    });
  },

  getContentItems: async (): Promise<ApiResponse<ContentItem[]>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: mockContentItems,
        });
      }, 800);
    });
  },

  getContentItem: async (id: string): Promise<ApiResponse<ContentItem>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const item = mockContentItems.find((item) => item.id === id);
        if (item) {
          resolve({
            success: true,
            data: item,
          });
        } else {
          resolve({
            success: false,
            error: 'Content item not found',
          });
        }
      }, 500);
    });
  },

  createContent: async (content: CreateContentRequest): Promise<ApiResponse<ContentItem>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newItem: ContentItem = {
          id: (mockContentItems.length + 1).toString(),
          ...content,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          wordCount: content.content.split(' ').length,
        };
        
        resolve({
          success: true,
          data: newItem,
        });
      }, 1000);
    });
  },

  updateContent: async (
    id: string,
    updates: UpdateContentRequest
  ): Promise<ApiResponse<ContentItem>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const itemIndex = mockContentItems.findIndex((item) => item.id === id);
        if (itemIndex !== -1) {
          const updatedItem = {
            ...mockContentItems[itemIndex],
            ...updates,
            updatedAt: new Date().toISOString(),
            wordCount: updates.content 
              ? updates.content.split(' ').length 
              : mockContentItems[itemIndex].wordCount,
          };
          
          resolve({
            success: true,
            data: updatedItem,
          });
        } else {
          resolve({
            success: false,
            error: 'Content item not found',
          });
        }
      }, 1000);
    });
  },

  deleteContent: async (id: string): Promise<ApiResponse<void>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const itemIndex = mockContentItems.findIndex((item) => item.id === id);
        if (itemIndex !== -1) {
          resolve({
            success: true,
          });
        } else {
          resolve({
            success: false,
            error: 'Content item not found',
          });
        }
      }, 500);
    });
  },
};
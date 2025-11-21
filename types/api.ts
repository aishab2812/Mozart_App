export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  email: string;
  password: string;
  name: string;
}

export interface CompositionRequest {
  prompt: string;
  style?: string;
  duration?: number;
  instruments?: string[];
}

export interface Composition {
  id: string;
  userId: string;
  prompt: string;
  style?: string;
  duration?: number;
  instruments?: string[];
  audioUrl?: string;
  status: "pending" | "processing" | "completed" | "failed";
  result?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkbenchItem extends Composition {
  title?: string;
}

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

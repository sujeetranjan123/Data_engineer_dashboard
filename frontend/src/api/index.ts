import axios from "axios";
import { User, TokenResponse, Request } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: API_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post<User>("/api/auth/register", data),

  login: (data: { email: string; password: string }) =>
    api.post<TokenResponse>("/api/auth/login", data),
};

// User API
export const userAPI = {
  getCurrentUser: () => api.get<User>("/api/users/me"),

  createRequest: (data: { type: "training" | "job_assistance" }) =>
    api.post<Request>("/api/users/requests", data),

  getUserRequests: () => api.get<Request[]>("/api/users/requests"),

  getRequestDetail: (requestId: number) =>
    api.get<Request>(`/api/users/requests/${requestId}`),
};

// Admin API
export const adminAPI = {
  getAllUsers: () => api.get<User[]>("/api/admin/users"),

  getAllRequests: (statusFilter?: string) =>
    api.get<Request[]>("/api/admin/requests", {
      params: { status_filter: statusFilter },
    }),

  getRequestDetail: (requestId: number) =>
    api.get<Request>(`/api/admin/requests/${requestId}`),

  updateRequestStatus: (
    requestId: number,
    data: { status: "pending" | "approved" | "rejected" }
  ) => api.patch<Request>(`/api/admin/requests/${requestId}`, data),
};

export default api;

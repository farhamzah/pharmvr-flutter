import { apiFetch, runtimeConfig } from '../core/config/runtime';
import { create } from 'zustand';
import { apiClient } from '../services/api/apiClient';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  setAuth: (user: User, token: string) => void;
  checkAuth: () => Promise<void>;
}

const savedUser = runtimeConfig.apiEnabled ? localStorage.getItem('pharmvr_user') : null;
const savedToken = runtimeConfig.apiEnabled ? localStorage.getItem('pharmvr_token') : null;
let identityRequest = 0;

export const useAuth = create<AuthState>((set) => ({
  user: savedUser ? JSON.parse(savedUser) : null,
  token: savedToken,
  isLoading: false,
  
  login: async (email: string, pass: string) => {
    const request = ++identityRequest;
    apiClient.clearToken();
    const context = apiClient.getAuthorizationContext();
    set({ user: null, token: null, isLoading: true });
    try {
      const response = await apiFetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ email, password: pass })
      });
      const data = await response.json();
      if (request !== identityRequest || context !== apiClient.getAuthorizationContext()) throw new Error('Stale login response.');
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Login failed');
      }
      
      const user = data.data?.user;
      const token = data.data?.token;

      if (!user || !token) {
        throw new Error('Invalid login response');
      }
      
      localStorage.setItem('pharmvr_user', JSON.stringify(user));
      localStorage.setItem('pharmvr_token', token);
      apiClient.setToken(token);
      
      set({ user, token, isLoading: false });
    } catch (e: any) {
      if (request === identityRequest) set({ isLoading: false });
      throw e;
    }
  },
  
  logout: async () => {
    ++identityRequest;
    const pending = apiClient.request('/auth/logout', { method: 'POST' });
    apiClient.clearToken();
    set({ user: null, token: null, isLoading: false });
    try {
      await pending;
    } catch(e) {}
  },
  
  setAuth: (user: User, token: string) => {
    ++identityRequest;
    localStorage.setItem('pharmvr_user', JSON.stringify(user));
    localStorage.setItem('pharmvr_token', token);
    apiClient.setToken(token);
    set({ user, token });
  },
  
  checkAuth: async () => {
    if (!apiClient.getToken()) return;
    const request = identityRequest;
    const context = apiClient.getAuthorizationContext();
    try {
      const data = await apiClient.request('/auth/me', { method: 'GET' });
      if (request !== identityRequest || context !== apiClient.getAuthorizationContext()) return;
      if (data && data.success) {
        set({ user: data.data });
        localStorage.setItem('pharmvr_user', JSON.stringify(data.data));
      } else {
        useAuth.getState().logout();
      }
    } catch (e) {
      if (request === identityRequest && !apiClient.getToken()) set({ user: null, token: null, isLoading: false });
      else if (request === identityRequest && context === apiClient.getAuthorizationContext()) useAuth.getState().logout();
    }
  }
}));

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthState, User, ApiResponse } from '../types';
import axios from 'axios';

interface AuthStore extends AuthState {
  login: (email: string, password: string) => Promise<boolean>;
  register: (userData: RegisterData) => Promise<boolean>;
  logout: () => void;
  updateProfile: (profileData: Partial<User['profile']>) => Promise<boolean>;
  refreshUser: () => Promise<void>;
}

interface RegisterData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
          const response = await axios.post<ApiResponse<{ user: User; token: string }>>(
            `${API_URL}/auth/login`,
            { email, password }
          );

          if (response.data.success && response.data.data) {
            const { user, token } = response.data.data;
            set({
              user,
              token,
              isAuthenticated: true,
              isLoading: false,
            });
            
            // Set auth header for future requests
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            return true;
          }
          return false;
        } catch (error: any) {
          set({ isLoading: false });
          throw new Error(error.response?.data?.message || 'Login failed');
        }
      },

      register: async (userData: RegisterData) => {
        set({ isLoading: true });
        try {
          const response = await axios.post<ApiResponse<{ user: User; token: string }>>(
            `${API_URL}/auth/register`,
            userData
          );

          if (response.data.success && response.data.data) {
            const { user, token } = response.data.data;
            set({
              user,
              token,
              isAuthenticated: true,
              isLoading: false,
            });
            
            // Set auth header for future requests
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            return true;
          }
          return false;
        } catch (error: any) {
          set({ isLoading: false });
          throw new Error(error.response?.data?.message || 'Registration failed');
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
        delete axios.defaults.headers.common['Authorization'];
      },

      updateProfile: async (profileData: Partial<User['profile']>) => {
        try {
          const response = await axios.put<ApiResponse<{ user: User }>>(
            `${API_URL}/profiles/me`,
            profileData
          );

          if (response.data.success && response.data.data) {
            set({ user: response.data.data.user });
            return true;
          }
          return false;
        } catch (error: any) {
          throw new Error(error.response?.data?.message || 'Profile update failed');
        }
      },

      refreshUser: async () => {
        try {
          const response = await axios.get<ApiResponse<{ user: User }>>(
            `${API_URL}/auth/me`
          );

          if (response.data.success && response.data.data) {
            set({ user: response.data.data.user });
          }
        } catch (error) {
          // If refresh fails, user might be logged out
          get().logout();
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
); 
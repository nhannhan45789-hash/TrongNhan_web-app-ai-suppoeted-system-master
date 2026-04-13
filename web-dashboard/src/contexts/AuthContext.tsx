'use client';
import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { User, Customer, UserRole } from '../types/api';
import { apiService, setUnauthorizedHandler } from '../services/api';
import LoadingSpinner from 'components/loading/LoadingSpinner';

interface AuthContextType {
  user: User | null;
  customer: Customer | null;
  token: string | null;
  isAuthenticated: boolean;
  userType: 'user' | 'customer' | null;
  login: (email: string, password: string, isCustomer?: boolean) => Promise<void>;
  registerCustomer: (data: {
    fullName: string;
    dateOfBirth: string;
    phone: string;
    email: string;
    address?: string;
    password: string;
  }) => Promise<void>;
  logout: () => void;
  isAdmin: boolean;
  isStaff: boolean;
  isCustomer: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Khởi tạo đồng bộ từ localStorage để tránh redirect sớm trước khi useEffect chạy
  const getInitialAuthState = () => {
    if (typeof window === 'undefined') {
      return { initialToken: null, initialUser: null, initialCustomer: null };
    }
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    const storedCustomer = localStorage.getItem('customer');

    let parsedUser: User | null = null;
    let parsedCustomer: Customer | null = null;

    if (storedUser) {
      try {
        parsedUser = JSON.parse(storedUser);
      } catch (e) {
        console.error('Failed to parse stored user:', e);
      }
    }

    if (storedCustomer) {
      try {
        parsedCustomer = JSON.parse(storedCustomer);
      } catch (e) {
        console.error('Failed to parse stored customer:', e);
      }
    }

    return { initialToken: storedToken, initialUser: parsedUser, initialCustomer: parsedCustomer };
  };

  const { initialToken, initialUser, initialCustomer } = getInitialAuthState();

  const [user, setUser] = useState<User | null>(initialUser);
  const [customer, setCustomer] = useState<Customer | null>(initialCustomer);
  const [token, setToken] = useState<string | null>(initialToken);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  const logout = useCallback(() => {
    setUser(null);
    setCustomer(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('customer');
    localStorage.removeItem('userType');
  }, []);

  useEffect(() => {
    // Đánh dấu đã mount để hiển thị spinner loading khi cần
    setMounted(true);
  }, []);

  useEffect(() => {
    // Set up unauthorized handler
    const handleUnauthorized = () => {
      logout();
      if (typeof window !== 'undefined') {
        window.location.href = '/auth/sign-in';
      }
    };
    setUnauthorizedHandler(handleUnauthorized);
  }, [logout]);

  const login = async (email: string, password: string, isCustomer = false) => {
    try {
      const response = isCustomer
        ? await apiService.customerLogin({ email, password })
        : await apiService.login({ email, password });

      // Update localStorage first for immediate availability
      localStorage.setItem('token', response.token);
      
      if (response.user) {
        localStorage.setItem('user', JSON.stringify(response.user));
        localStorage.setItem('userType', 'user');
        // Update state synchronously
        setToken(response.token);
        setUser(response.user);
        setCustomer(null);
      } else if (response.customer) {
        localStorage.setItem('customer', JSON.stringify(response.customer));
        localStorage.setItem('userType', 'customer');
        // Update state synchronously
        setToken(response.token);
        setCustomer(response.customer);
        setUser(null);
      }
    } catch (error) {
      throw error;
    }
  };

  const registerCustomer = async (data: {
    fullName: string;
    dateOfBirth: string;
    phone: string;
    email: string;
    address?: string;
    password: string;
  }) => {
    try {
      const response = await apiService.registerCustomer(data);
      setToken(response.token);
      localStorage.setItem('token', response.token);

      if (response.customer) {
        setCustomer(response.customer);
        localStorage.setItem('customer', JSON.stringify(response.customer));
        localStorage.setItem('userType', 'customer');
      }
    } catch (error) {
      throw error;
    }
  };


  const userType: 'user' | 'customer' | null = user ? 'user' : customer ? 'customer' : null;
  const isAuthenticated = !!token;
  const isAdmin = user?.role === UserRole.Admin;
  const isStaff = user?.role === UserRole.Staff;
  const isCustomer = !!customer;

  // Always provide context, even during SSR
  const contextValue: AuthContextType = {
    user,
    customer,
    token,
    isAuthenticated,
    userType,
    login,
    registerCustomer,
    logout,
    isAdmin,
    isStaff,
    isCustomer,
  };

  // Always render children to avoid hydration mismatch
  // Only show loading spinner after component has mounted on client and is loading
  return (
    <AuthContext.Provider value={contextValue}>
      {children}
      {mounted && loading && <LoadingSpinner fullScreen={true} />}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}


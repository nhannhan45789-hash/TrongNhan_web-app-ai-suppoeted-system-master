import {
  User,
  Customer,
  Conversation,
  Message,
  LoginRequest,
  RegisterCustomerRequest,
  AuthResponse,
  FilterConversationDto,
  FilterCustomerDto,
  CreateUserDto,
  UpdateUserDto,
  CreateCustomerDto,
  UpdateCustomerDto,
  CreateConversationDto,
  UpdateConversationDto,
  CreateMessageDto,
  UploadAudioResponse,
  UploadAudioDto,
} from '../types/api';

// Get API base URL from environment variable
// NEXT_PUBLIC_* variables are embedded at build time in Next.js
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

// Log API URL in development/build to help debug configuration
if (typeof window === 'undefined') {
  // Server-side: log during build/SSR
  if (process.env.NODE_ENV !== 'production' || process.env.NEXT_PHASE === 'phase-production-build') {
    console.log('[API Config] Using API Base URL:', API_BASE_URL);
    if (!process.env.NEXT_PUBLIC_API_URL) {
      console.warn('[API Config] WARNING: NEXT_PUBLIC_API_URL not set, using default:', API_BASE_URL);
    }
  }
} else {
  // Client-side: log only in development
  if (process.env.NODE_ENV === 'development') {
    console.log('[API Config] Client-side API Base URL:', API_BASE_URL);
  }
}

// Callback for handling 401 unauthorized
let onUnauthorized: (() => void) | null = null;

export const setUnauthorizedHandler = (handler: () => void) => {
  onUnauthorized = handler;
};

class ApiService {
  private getAuthHeaders(contentType: string = 'application/json'): HeadersInit {
    const token = localStorage.getItem('token');
    const headers: HeadersInit = {};
    
    if (contentType) {
      headers['Content-Type'] = contentType;
    }
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    return headers;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    try {
      const authHeaders = this.getAuthHeaders();
      const response = await fetch(url, {
        ...options,
        headers: {
          ...authHeaders,
          ...(options.headers || {}),
        },
      });

      if (!response.ok) {
        // Handle 401 Unauthorized - automatically logout
        if (response.status === 401) {
          if (onUnauthorized) {
            onUnauthorized();
          }
          throw new Error('Your session has expired. Please sign in again.');
        }

        // Try to parse error response
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
          const errorData = await response.json();
          // NestJS error format: { message: string | string[] }
          if (errorData.message) {
            errorMessage = Array.isArray(errorData.message) 
              ? errorData.message.join(', ') 
              : errorData.message;
          } else if (errorData.error) {
            errorMessage = errorData.error;
          }
        } catch (e) {
          // If JSON parsing fails, use status text
          errorMessage = response.statusText || errorMessage;
        }
        
        throw new Error(errorMessage);
      }

      // Parse JSON response
      try {
        const text = await response.text();
        if (!text || text.trim() === '') {
          return {} as T;
        }
        return JSON.parse(text) as T;
      } catch (parseError) {
        // If parsing fails, return empty object
        console.warn('Failed to parse response as JSON:', parseError);
        return {} as T;
      }
    } catch (error) {
      // Re-throw if it's already an Error
      if (error instanceof Error) {
        throw error;
      }
      // Handle network errors
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Network error: Unable to connect to the server. Please check if the API server is running.');
      }
      throw new Error('An unexpected error occurred');
    }
  }

  // Auth
  async login(data: LoginRequest): Promise<AuthResponse> {
    return this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async customerLogin(data: LoginRequest): Promise<AuthResponse> {
    return this.request<AuthResponse>('/auth/customer/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async registerCustomer(data: RegisterCustomerRequest): Promise<AuthResponse> {
    return this.request<AuthResponse>('/auth/customer/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Users
  async getUsers(): Promise<User[]> {
    return this.request<User[]>('/users');
  }

  async getUser(id: number): Promise<User> {
    return this.request<User>(`/users/${id}`);
  }

  async createUser(data: CreateUserDto): Promise<User> {
    return this.request<User>('/users', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateUser(id: number, data: UpdateUserDto): Promise<User> {
    return this.request<User>(`/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteUser(id: number): Promise<void> {
    return this.request<void>(`/users/${id}`, {
      method: 'DELETE',
    });
  }

  // Customers
  async getCustomers(filters?: FilterCustomerDto): Promise<Customer[]> {
    const params = new URLSearchParams();
    if (filters?.fullName) params.append('fullName', filters.fullName);
    if (filters?.email) params.append('email', filters.email);
    if (filters?.phone) params.append('phone', filters.phone);
    const query = params.toString();
    return this.request<Customer[]>(`/customers${query ? `?${query}` : ''}`);
  }

  async getCustomer(id: number): Promise<Customer> {
    return this.request<Customer>(`/customers/${id}`);
  }

  async createCustomer(data: CreateCustomerDto): Promise<Customer> {
    return this.request<Customer>('/customers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateCustomer(id: number, data: UpdateCustomerDto): Promise<Customer> {
    return this.request<Customer>(`/customers/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteCustomer(id: number): Promise<void> {
    return this.request<void>(`/customers/${id}`, {
      method: 'DELETE',
    });
  }

  // Conversations
  async getConversations(filters?: FilterConversationDto): Promise<Conversation[]> {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);
    if (filters?.issueType) params.append('issueType', filters.issueType);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.staffId) params.append('staffId', filters.staffId.toString());
    if (filters?.customerId) params.append('customerId', filters.customerId.toString());
    const query = params.toString();
    return this.request<Conversation[]>(`/conversations${query ? `?${query}` : ''}`);
  }

  async getMyConversations(filters?: FilterConversationDto): Promise<Conversation[]> {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);
    if (filters?.issueType) params.append('issueType', filters.issueType);
    if (filters?.status) params.append('status', filters.status);
    const query = params.toString();
    return this.request<Conversation[]>(`/conversations/my-conversations${query ? `?${query}` : ''}`);
  }

  async getConversation(id: number): Promise<Conversation> {
    return this.request<Conversation>(`/conversations/${id}`);
  }

  async createConversation(data: CreateConversationDto): Promise<Conversation> {
    return this.request<Conversation>('/conversations', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateConversation(id: number, data: UpdateConversationDto): Promise<Conversation> {
    return this.request<Conversation>(`/conversations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteConversation(id: number): Promise<void> {
    return this.request<void>(`/conversations/${id}`, {
      method: 'DELETE',
    });
  }

  // Messages
  async getMessages(conversationId?: number): Promise<Message[]> {
    const query = conversationId ? `?conversationId=${conversationId}` : '';
    return this.request<Message[]>(`/messages${query}`);
  }

  async getMessage(id: number): Promise<Message> {
    return this.request<Message>(`/messages/${id}`);
  }

  async createMessage(data: CreateMessageDto): Promise<Message> {
    return this.request<Message>('/messages', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateMessage(id: number, data: Partial<CreateMessageDto>): Promise<Message> {
    return this.request<Message>(`/messages/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteMessage(id: number): Promise<void> {
    return this.request<void>(`/messages/${id}`, {
      method: 'DELETE',
    });
  }

  async deleteMessagesByConversation(conversationId: number): Promise<{ deletedCount: number }> {
    return this.request<{ deletedCount: number }>(`/messages/conversation/${conversationId}`, {
      method: 'DELETE',
    });
  }

  // Upload Audio
  async uploadAudio(
    audioFile: File,
    data: UploadAudioDto,
  ): Promise<UploadAudioResponse> {
    const formData = new FormData();
    formData.append('audio', audioFile);
    formData.append('conversationId', data.conversationId.toString());
    formData.append('senderType', data.senderType);
    formData.append('senderId', data.senderId.toString());
    if (data.languageCode) {
      formData.append('languageCode', data.languageCode);
    }

    const token = localStorage.getItem('token');
    const url = `${API_BASE_URL}/conversations/upload-audio`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        // Don't set Content-Type, let browser set it with boundary for FormData
      },
      body: formData,
    });

    if (!response.ok) {
      // Handle 401 Unauthorized - automatically logout
      if (response.status === 401) {
        if (onUnauthorized) {
          onUnauthorized();
        }
        throw new Error('Your session has expired. Please sign in again.');
      }

      const error = await response.json().catch(() => ({ message: response.statusText }));
      throw new Error(error.message || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }
}

export const apiService = new ApiService();


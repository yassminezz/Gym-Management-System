const API_BASE_URL = 'https://localhost:7084/api';

interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  getTokens(): TokenPair | null {
    const accessToken = localStorage.getItem('accessToken');
    const refreshToken = localStorage.getItem('refreshToken');
    if (accessToken && refreshToken) return { accessToken, refreshToken };
    return null;
  }

  setTokens(tokens: TokenPair) {
    localStorage.setItem('accessToken', tokens.accessToken);
    localStorage.setItem('refreshToken', tokens.refreshToken);
  }

  clearTokens() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }

  private async refreshAccessToken(): Promise<string | null> {
    const tokens = this.getTokens();
    if (!tokens?.refreshToken) return null;

    try {
      const res = await fetch(`${this.baseUrl}/Auth/refresh-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: tokens.refreshToken }),
      });
      if (!res.ok) {
        this.clearTokens();
        return null;
      }
      const data = await res.json();
      this.setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken || tokens.refreshToken });
      return data.accessToken;
    } catch {
      this.clearTokens();
      return null;
    }
  }

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const tokens = this.getTokens();
    const headers: Record<string, string> = {
      ...(options.headers as Record<string, string> || {}),
    };

    if (tokens?.accessToken) {
      headers['Authorization'] = `Bearer ${tokens.accessToken}`;
      console.log(`[API_REQUEST] ${endpoint} - Token_Header:`, headers['Authorization']);
    }

    if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    let res = await fetch(`${this.baseUrl}${endpoint}`, { ...options, headers });

    if (res.status === 401 && tokens?.refreshToken) {
      const newToken = await this.refreshAccessToken();
      if (newToken) {
        headers['Authorization'] = `Bearer ${newToken}`;
        res = await fetch(`${this.baseUrl}${endpoint}`, { ...options, headers });
      }
    }

    if (!res.ok) {
      const errorBody = await res.text();
      let message = `Request failed: ${res.status}`;
      try {
        if (errorBody) {
          const parsed = JSON.parse(errorBody);
          message = parsed.message || parsed.error || message;
        }
      } catch { /* use default */ }
      throw new Error(message);
    }

    const text = await res.text();
    
    // 1. Handle Empty Body
    if (!text || text.trim().length === 0) return {} as T;

    // 2. Handle Plain Text Responses (like "Message sent successfully")
    // If it doesn't start with { or [, it's likely a plain string
    if (!text.trim().startsWith('{') && !text.trim().startsWith('[')) {
      return text as unknown as T;
    }

    // 3. Parse Valid JSON
    try {
      return JSON.parse(text);
    } catch (e) {
      console.error("JSON_PARSE_ERROR on endpoint:", endpoint, "Text:", text);
      // If parsing fails but there is text, return the text as a fallback
      return text as unknown as T;
    }
  }

  get<T>(endpoint: string) { return this.request<T>(endpoint, { method: 'GET' }); }
  
  post<T>(endpoint: string, body?: unknown) {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }
  
  put<T>(endpoint: string, body?: unknown) {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }
  
  patch<T>(endpoint: string, body?: unknown) {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }
  
  delete<T>(endpoint: string) { return this.request<T>(endpoint, { method: 'DELETE' }); }

  async uploadFile<T>(endpoint: string, file: File, fieldName = 'file'): Promise<T> {
    const formData = new FormData();
    formData.append(fieldName, file);
    return this.request<T>(endpoint, { method: 'POST', body: formData });
  }
}

export const api = new ApiClient(API_BASE_URL);

// --- Auth API ---
export const authApi = {
  register: (data: any) => api.post<{ message: string }>('/Auth/register', data),
  login: (data: any) => api.post<any>('/Auth/login', data),
  confirmEmail: (token: string) => api.get<{ message: string }>(`/Auth/confirm-email?token=${token}`),
};

// --- Client API ---
export const clientApi = {
  getProfile: (id: string) => api.get<any>(`/Client/${id}`),
  updateProfile: (id: string, data: any) => api.put<any>(`/Client/${id}`, data),
  getHealthProfile: (id: string) => api.get<any>(`/Client/${id}/profile`),
  getSubscriptions: (id: string) => api.get<any[]>(`/Client/${id}/subscription`),
  getDietPlans: (id: string) => api.get<any[]>(`/Client/${id}/dietPlan`),
  getPayments: (id: string) => api.get<any[]>(`/Client/${id}/payments`),
  uploadPhoto: (userId: string, file: File) => {
    const formData = new FormData();
    formData.append('Photo', file); 
    return api.post<any>(`/Client/upload-photo/${userId}`, formData);
  }
};

// --- Trainer API ---
export const trainerApi = {
  getProfile: (id: string) => api.get<any>(`/Trainer/${id}/profile`),
  
  // NEW: Fetch only the clients assigned to this specific trainer
  getClients: (trainerId: string) => api.get<any[]>(`/Trainer/${trainerId}/clients`),
  
  createProfile: (data: any) => api.post<any>('/Trainer', data),
  updateProfile: (userId: string, data: any) => api.put<any>(`/Trainer/${userId}`, data),
  getAvailable: () => api.get<any[]>('/Trainer/available'),
  isSubscribable: (userId: string) => api.get<boolean>(`/Trainer/${userId}/subscribable`),
  setStatus: (userId: string, active: boolean) => api.put<any>(`/Trainer/${userId}/status?isActive=${active}`),
  
  uploadPhoto: (userId: string, file: File) => {
    const formData = new FormData();
    formData.append('Photo', file); 
    return api.post<any>(`/Trainer/upload-photo/${userId}`, formData);
  }
};

// --- Subscription & Payments ---
export const subscriptionApi = {
  subscribe: (trainerId: string | number) => api.post<any>(`/Subscription/${trainerId}`),
  cancel: (subId: string | number) => api.put<any>(`/Subscription/${subId}/cancel`),
};

// --- User API ---
export const userApi = {
  getAll: () => api.get<any[]>('/User'),
  getById: (id: string | number) => api.get<any>(`/User/${id}`),
  delete: (id: string | number) => api.delete<any>(`/User/${id}`),
};

// --- Chat API ---
export const chatApi = {
  getRooms: () => api.get<any[]>('/Chat/my-rooms'),
  createRoom: async (trainerId: string) => {
    return await api.post<any>(`/Chat/create-room?trainerId=${trainerId}`);
  },
  sendMessage: (roomId: string, message: string, file?: File | null) => {
    const formData = new FormData();
    formData.append('RoomId', roomId);
    formData.append('Message', message || "");
    if (file) {
      formData.append('File', file);
    }
    return api.request<any>('/Chat/send-message', {
      method: 'POST',
      body: formData,
    });
  },
  getHistory: (roomId: string) => api.get<any[]>(`/Chat/history?roomId=${roomId}`),
};

// --- Payment API ---
export const paymentApi = {
  createCheckoutSession: (trainerId: string | number) => 
    api.post<{ url: string }>(`/Payment/${trainerId}`),
  confirmPayment: (paymentId: string | number) => 
    api.put(`/Payment/${paymentId}`, {}), 
  updatePayment: (paymentId: string | number, data: any) => 
    api.put(`/Payment/${paymentId}`, data),
  getPayments: () => 
    api.get<any[]>('/Payment'),
};


// --- Diet Plan API ---
export const dietPlanApi = {
  // Create a new diet plan
  createPlan: (data: any) => api.post<any>('/DietPlan', data),
  
  // Update an existing diet plan
  updatePlan: (data: any) => api.put<any>('/DietPlan', data),
  
  // Delete a diet plan by ID
  deletePlan: (id: string) => api.delete<any>(`/DietPlan/${id}`),
  
  // Add a meal to a specific diet plan
  addMeal: (planId: string, data: any) => api.post<any>(`/DietPlan/${planId}/meal`, data),
  
  // Assign a diet plan to a specific client
  assignToClient: (planId: string, clientId: string) => api.post<any>(`/DietPlan/${planId}/assign/${clientId}`),
  
  // Get all diet plans assigned to a specific client
  getClientPlans: (clientId: string) => api.get<any[]>(`/DietPlan/client/${clientId}`),
  
  // Admin: Get all diet plans in the system
  getAll: () => api.get<any[]>('/DietPlan'),
};
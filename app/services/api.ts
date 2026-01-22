const API_BASE_URL = 'https://saccos.smartsoft.co.tz/api';

interface ApiResponse<T = any> {
  status: number;
  message?: string;
  [key: string]: any;
}

class ApiService {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'API request failed');
      }

      return data as T;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // Auth endpoints
  async login(username: string, password: string) {
    return this.request('/customer/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  // Profile endpoints
  async getProfile(customerId: number) {
    return this.request('/customer/profile', {
      method: 'POST',
      body: JSON.stringify({ customer_id: customerId }),
    });
  }

  async updatePhoto(customerId: number, photo: File) {
    const formData = new FormData();
    formData.append('customer_id', customerId.toString());
    formData.append('photo', photo);

    const url = `${this.baseUrl}/customer/update-photo`;
    const response = await fetch(url, {
      method: 'POST',
      body: formData,
    });

    return response.json();
  }

  async updatePassword(customerId: number, currentPassword: string, newPassword: string, confirmPassword: string) {
    return this.request('/customer/update-password', {
      method: 'POST',
      body: JSON.stringify({
        customer_id: customerId,
        current_password: currentPassword,
        new_password: newPassword,
        new_password_confirmation: confirmPassword,
      }),
    });
  }

  // Loan endpoints
  async getLoans(customerId: number) {
    return this.request('/customer/loans', {
      method: 'POST',
      body: JSON.stringify({ customer_id: customerId }),
    });
  }

  async getLoanProducts() {
    return this.request('/customer/loan-products');
  }

  async submitLoanApplication(data: {
    product_id: number;
    period: number;
    interest: number;
    amount: number;
    date_applied: string;
    customer_id: number;
    group_id?: number;
    sector: string;
    interest_cycle: string;
  }) {
    return this.request('/customer/loan-application', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Document endpoints
  async getFiletypes() {
    return this.request('/customer/filetypes');
  }

  async getLoanDocuments(customerId: number, loanId: number) {
    return this.request('/customer/loan-documents', {
      method: 'POST',
      body: JSON.stringify({ customer_id: customerId, loan_id: loanId }),
    });
  }

  async uploadLoanDocument(
    customerId: number,
    loanId: number,
    fileTypeId: number,
    file: File
  ) {
    const formData = new FormData();
    formData.append('customer_id', customerId.toString());
    formData.append('loan_id', loanId.toString());
    formData.append('file_type_id', fileTypeId.toString());
    formData.append('file', file);

    const url = `${this.baseUrl}/customer/loan-documents/upload`;
    const response = await fetch(url, {
      method: 'POST',
      body: formData,
    });

    return response.json();
  }

  // Group endpoints
  async getGroupMembers(customerId: number) {
    return this.request('/customer/group-members', {
      method: 'POST',
      body: JSON.stringify({ customer_id: customerId }),
    });
  }

  // Contribution endpoints
  async getContributions(customerId: number) {
    return this.request('/customer/contributions', {
      method: 'POST',
      body: JSON.stringify({ customer_id: customerId }),
    });
  }

  async getContributionTransactions(accountId: number, startDate?: string, endDate?: string) {
    return this.request('/customer/contribution-transactions', {
      method: 'POST',
      body: JSON.stringify({
        account_id: accountId,
        start_date: startDate,
        end_date: endDate,
      }),
    });
  }

  // Share endpoints
  async getShares(customerId: number) {
    return this.request('/customer/shares', {
      method: 'POST',
      body: JSON.stringify({ customer_id: customerId }),
    });
  }

  async getShareTransactions(accountId: number) {
    return this.request('/customer/share-transactions', {
      method: 'POST',
      body: JSON.stringify({ account_id: accountId }),
    });
  }

  // Complain endpoints
  async getComplainCategories() {
    return this.request('/customer/complain-categories');
  }

  async submitComplain(customerId: number, categoryId: number, description: string) {
    return this.request('/customer/complain', {
      method: 'POST',
      body: JSON.stringify({
        customer_id: customerId,
        complain_category_id: categoryId,
        description,
      }),
    });
  }

  async getCustomerComplains(customerId: number) {
    return this.request('/customer/complains', {
      method: 'POST',
      body: JSON.stringify({ customer_id: customerId }),
    });
  }

  // Next of kin endpoint
  async getNextOfKin(userId: number) {
    return this.request('/customer/next-of-kin', {
      method: 'POST',
      body: JSON.stringify({ user_id: userId }),
    });
  }

  // Announcements endpoint
  async getAnnouncements(customerId: number) {
    return this.request('/customer/announcements', {
      method: 'POST',
      body: JSON.stringify({ customer_id: customerId }),
    });
  }
}

export const api = new ApiService(API_BASE_URL);

// Helper functions for localStorage
export const storage = {
  setUser: (userData: any) => {
    localStorage.setItem('user', JSON.stringify(userData));
  },
  
  getUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },
  
  clearUser: () => {
    localStorage.removeItem('user');
  },
  
  isAuthenticated: () => {
    return !!localStorage.getItem('user');
  },
};

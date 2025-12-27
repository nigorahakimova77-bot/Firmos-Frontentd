const RAW_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Parse URL to extract credentials for tunnel Basic auth
function parseApiUrl(url: string): { baseUrl: string; basicAuth?: string } {
  try {
    const urlObj = new URL(url);
    if (urlObj.username && urlObj.password) {
      const basicAuth = btoa(`${urlObj.username}:${urlObj.password}`);
      urlObj.username = '';
      urlObj.password = '';
      return { baseUrl: urlObj.toString().replace(/\/$/, ''), basicAuth };
    }
    return { baseUrl: url.replace(/\/$/, '') };
  } catch {
    return { baseUrl: url.replace(/\/$/, '') };
  }
}

const { baseUrl: API_URL, basicAuth: TUNNEL_AUTH } = parseApiUrl(RAW_API_URL);

interface ApiResponse<T> {
  data?: T;
  error?: string;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = localStorage.getItem('token');
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  
  // Add tunnel Basic auth if available
  if (TUNNEL_AUTH) {
    (headers as Record<string, string>)['Authorization'] = `Basic ${TUNNEL_AUTH}`;
  }
  
  // Add app token as X-Auth-Token header (separate from tunnel auth)
  if (token) {
    (headers as Record<string, string>)['X-Auth-Token'] = `Bearer ${token}`;
  }
  
  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { error: errorData.detail || `Error: ${response.status}` };
    }
    
    const data = await response.json();
    return { data };
  } catch (error) {
    return { error: 'Network error' };
  }
}

export const api = {
  auth: {
    signup: (data: { email: string; password: string; full_name: string; company_name: string; preferred_language: string }) =>
      request('/auth/signup', { method: 'POST', body: JSON.stringify(data) }),
    login: (data: { email: string; password: string }) =>
      request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
    me: () => request('/auth/me'),
    updateLanguage: (language: string) =>
      request(`/auth/language?language=${language}`, { method: 'PUT' }),
  },
  
  dashboard: {
    get: () => request('/dashboard/'),
    alerts: (params?: { severity?: string; agent_type?: string }) => {
      const query = new URLSearchParams(params as Record<string, string>).toString();
      return request(`/dashboard/alerts${query ? `?${query}` : ''}`);
    },
    summary: () => request('/dashboard/summary'),
    markAlertRead: (alertId: number) => request(`/dashboard/alerts/${alertId}/read`, { method: 'PUT' }),
    resolveAlert: (alertId: number) => request(`/dashboard/alerts/${alertId}/resolve`, { method: 'PUT' }),
  },
  
  agents: {
    sales: {
      dashboard: () => request('/agents/sales/dashboard'),
      lossCustomers: () => request('/agents/sales/loss-customers'),
      channels: () => request('/agents/sales/channels'),
      fraudDetection: () => request('/agents/sales/fraud-detection'),
      funnel: () => request('/agents/sales/funnel'),
      dailyReport: () => request('/agents/sales/daily-report'),
    },
    cashflow: {
      dashboard: () => request('/agents/cashflow/dashboard'),
      runway: () => request('/agents/cashflow/runway'),
      leaks: () => request('/agents/cashflow/leaks'),
      simulate: (expenseId: number, periodDays: number) =>
        request(`/agents/cashflow/simulate?expense_id=${expenseId}&period_days=${periodDays}`, { method: 'POST' }),
      causalMap: () => request('/agents/cashflow/causal-map'),
    },
    tax: {
      dashboard: () => request('/agents/tax/dashboard'),
      risk: () => request('/agents/tax/risk'),
      overpayment: () => request('/agents/tax/overpayment'),
      optimization: () => request('/agents/tax/optimization'),
      explainLaw: (article: string) => request(`/agents/tax/explain/${article}`),
    },
    marketing: {
      dashboard: () => request('/agents/marketing/dashboard'),
      roi: () => request('/agents/marketing/roi'),
      cac: () => request('/agents/marketing/cac'),
      budgetRecommendations: () => request('/agents/marketing/budget-recommendations'),
    },
    compliance: {
      dashboard: () => request('/agents/compliance/dashboard'),
      risk: () => request('/agents/compliance/risk'),
      regulationChanges: () => request('/agents/compliance/regulation-changes'),
    },
    cybersecurity: {
      dashboard: () => request('/agents/cybersecurity/dashboard'),
      riskScore: () => request('/agents/cybersecurity/risk-score'),
      recurringThreats: () => request('/agents/cybersecurity/recurring-threats'),
    },
    companyBrain: {
      dashboard: () => request('/agents/company-brain/dashboard'),
      priorities: () => request('/agents/company-brain/priorities'),
      conflicts: () => request('/agents/company-brain/conflicts'),
      decisionPaths: (issueType: string) => request(`/agents/company-brain/decision-paths/${issueType}`),
      simulation: () => request('/agents/company-brain/simulation'),
      investorMode: () => request('/agents/company-brain/investor-mode'),
      evidence: (alertId: number) => request(`/agents/company-brain/evidence/${alertId}`),
      historyComparison: () => request('/agents/company-brain/history-comparison'),
    },
  },
  
  chat: {
    send: (agentType: string, message: string) =>
      request('/chat/', { method: 'POST', body: JSON.stringify({ agent_type: agentType, message }) }),
    history: (agentType: string, limit: number = 50) =>
      request(`/chat/history/${agentType}?limit=${limit}`),
    clear: (agentType: string) =>
      request(`/chat/history/${agentType}`, { method: 'DELETE' }),
  },
  
  orders: {
    create: (data: any) => request('/orders/', { method: 'POST', body: JSON.stringify(data) }),
    list: (skip: number = 0, limit: number = 100) => request(`/orders/?skip=${skip}&limit=${limit}`),
    get: (id: number) => request(`/orders/${id}`),
    getRisk: (id: number) => request(`/orders/${id}/risk`),
    updateStatus: (id: number, status: string) => request(`/orders/${id}/status?status=${status}`, { method: 'PUT' }),
  },
  
  expenses: {
    create: (data: any) => request('/expenses/', { method: 'POST', body: JSON.stringify(data) }),
    list: (skip: number = 0, limit: number = 100, category?: string) => {
      const params = new URLSearchParams({ skip: String(skip), limit: String(limit) });
      if (category) params.append('category', category);
      return request(`/expenses/?${params.toString()}`);
    },
    get: (id: number) => request(`/expenses/${id}`),
    delete: (id: number) => request(`/expenses/${id}`, { method: 'DELETE' }),
    categories: () => request('/expenses/categories/list'),
  },
  
  campaigns: {
    create: (data: any) => request('/campaigns/', { method: 'POST', body: JSON.stringify(data) }),
    list: (skip: number = 0, limit: number = 100) => request(`/campaigns/?skip=${skip}&limit=${limit}`),
    get: (id: number) => request(`/campaigns/${id}`),
    update: (id: number, data: any) => request(`/campaigns/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request(`/campaigns/${id}`, { method: 'DELETE' }),
  },
};

export default api;

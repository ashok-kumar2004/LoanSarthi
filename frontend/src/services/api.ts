const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface ApiOptions extends RequestInit {
  token?: string | null;
}

const fetchWithAuth = async (endpoint: string, options: ApiOptions = {}) => {
  const { token, headers, ...rest } = options;

  const authHeaders: Record<string, string> = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(!rest.body || typeof rest.body === 'string' ? { 'Content-Type': 'application/json' } : {}),
  };

  // Convert headers to Record<string, string> if passed
  let mergedHeaders = { ...authHeaders };
  if (headers) {
    mergedHeaders = { ...mergedHeaders, ...(headers as Record<string, string>) };
  }

  // Remove Content-Type if body is FormData (browser will set multipart/form-data automatically)
  if (rest.body instanceof FormData) {
    delete mergedHeaders['Content-Type'];
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...rest,
    headers: mergedHeaders,
  });

  if (!response.ok) {
    let errorMessage = 'An error occurred';
    try {
      const errorData = await response.json();
      errorMessage = errorData.error || errorData.message || errorMessage;
    } catch {
      // Not JSON
    }
    throw new Error(errorMessage);
  }

  return response;
};

export const api = {
  uploadDocument: async (file: File, token: string | null) => {
    const formData = new FormData();
    formData.append('document', file);
    const res = await fetchWithAuth('/api/upload', {
      method: 'POST',
      body: formData,
      token,
    });
    return res.json();
  },

  getLatestAnalysis: async (token: string | null) => {
    const res = await fetchWithAuth('/api/documents/latest', {
      method: 'GET',
      token,
    });
    return res.json();
  },

  getDocuments: async (token: string | null) => {
    const res = await fetchWithAuth('/api/documents', {
      method: 'GET',
      token,
    });
    return res.json();
  },

  sendEmailAnalysis: async (documentId: string, email: string, language: string, token: string | null) => {
    const res = await fetchWithAuth(`/api/documents/${documentId}/email`, {
      method: 'POST',
      body: JSON.stringify({ email, language }),
      token,
    });
    return res.json();
  },

  calculateEmi: async (data: { principal: number; annualInterestRate: number; tenureMonths: number }, token: string | null) => {
    const res = await fetchWithAuth('/api/finance/calculate-emi', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    });
    return res.json();
  },

  getAmortizationSchedule: async (data: { principal: number; annualInterestRate: number; tenureMonths: number }, token: string | null) => {
    const res = await fetchWithAuth('/api/finance/amortization', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    });
    return res.json();
  },

  calculateRiskScore: async (data: { isFloatingRate: boolean; prepaymentPenaltyPct?: number; processingFeePct?: number; hasMandatoryInsurance: boolean }, token: string | null) => {
    const res = await fetchWithAuth('/api/finance/risk-score', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    });
    return res.json();
  },

  downloadReport: async (documentId: string, analysisData: any, language: string, token: string | null) => {
    const res = await fetchWithAuth(`/api/finance/report/${documentId}`, {
      method: 'POST',
      body: JSON.stringify({ ...analysisData, language }),
      token,
    });
    return res.blob();
  }
};

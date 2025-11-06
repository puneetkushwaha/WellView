// API service for backend communication
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Generic API call function
async function apiCall<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Accept': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.detail || `API Error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API call failed:', error);
    throw error;
  }
}

// ==================== REPORTS API ====================

export interface ReportUploadResponse {
  id: string;
  status: string;
  message: string;
}

export interface TestValue {
  name: string;
  value: number | string;
  unit: string;
  range: string;
  flag: 'low' | 'normal' | 'high';
}

export interface ReportAnalysis {
  id: string;
  type: string;
  date: string;
  summary: string;
  values: TestValue[];
  recommendations: string[];
  severity_flags: string[];
}

export async function uploadReport(file: File, userId: string = 'demo-user'): Promise<ReportUploadResponse> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('user_id', userId);

  return apiCall<ReportUploadResponse>('/api/v1/reports/upload', {
    method: 'POST',
    body: formData,
  });
}

export async function getReport(reportId: string): Promise<ReportAnalysis> {
  return apiCall<ReportAnalysis>(`/api/v1/reports/${reportId}`);
}

// ==================== CHAT API ====================

export interface ChatRequest {
  message: string;
  user_id?: string;
  context?: any;
}

export interface ChatResponse {
  response: string;
  references?: string[];
}

export async function sendChatMessage(request: ChatRequest): Promise<ChatResponse> {
  return apiCall<ChatResponse>('/api/v1/chat/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });
}

export async function clearChatHistory(userId: string): Promise<{ message: string }> {
  return apiCall<{ message: string }>(`/api/v1/chat/history/${userId}`, {
    method: 'DELETE',
  });
}

// ==================== MOOD API ====================

export interface MoodScanRequest {
  image_data: string;
  user_id?: string;
}

export interface MoodScanResponse {
  mood_label: string;
  mood_score: number;
  emoji: string;
  explanation: string;
  suggestions: string[];  // ✅ This was already here, but make sure it exists
  timestamp?: string;
}

export async function scanMood(request: MoodScanRequest): Promise<MoodScanResponse> {
  return apiCall<MoodScanResponse>('/api/v1/mood/scan', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });
}

export async function getMoodHistory(userId: string): Promise<any> {
  return apiCall(`/api/v1/mood/history/${userId}`);
}

// ==================== PREDICTIONS API ====================

// ==================== PREDICTIONS API ====================

export interface PredictionsResponse {
  user_id: string;
  burnout_risk: number;
  trend: string;
  explanation: string;
  recommendations: string[];
  last_updated: string;
}

export async function getPredictions(userId: string): Promise<PredictionsResponse> {
  return apiCall<PredictionsResponse>(`/api/v1/predictions/${userId}`);
}

// ==================== HEALTH CHECK ====================

export async function healthCheck(): Promise<{ status: string }> {
  return apiCall<{ status: string }>('/health');
}
export interface Report {
  id: string;
  type: string;
  date: string;
  status: 'analyzing' | 'analyzed';
  summary: string;
  values: TestValue[];
  recommendations: string[];
}

export interface TestValue {
  name: string;
  value: number;
  unit: string;
  range: string;
  flag: 'low' | 'normal' | 'high';
}

export interface MoodLog {
  id: string;
  timestamp: string;
  mood: string;
  score: number;
  emoji: string;
  explanation: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: string;
  references?: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface PredictionData {
  date: string;
  value: number;
}
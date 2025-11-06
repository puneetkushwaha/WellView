import { Report, MoodLog, ChatMessage, User, PredictionData } from '@/types';

export const mockUser: User = {
  id: '1',
  name: 'Puneet Kushwaha',
  email: 'puneet@example.com',
};

export const mockReports: Report[] = [
  {
    id: '1',
    type: 'Blood Test',
    date: '2025-11-03',
    status: 'analyzed',
    summary: 'Your hemoglobin is slightly low (10.5 g/dL vs normal 13.5-17.5). This may cause fatigue.',
    values: [
      { name: 'Hemoglobin', value: 10.5, unit: 'g/dL', range: '13.5-17.5', flag: 'low' },
      { name: 'Vitamin D', value: 32, unit: 'ng/mL', range: '30-100', flag: 'normal' },
      { name: 'Cholesterol', value: 195, unit: 'mg/dL', range: '<200', flag: 'normal' },
    ],
    recommendations: [
      'Eat iron-rich foods (spinach, beans, red meat)',
      'Take iron supplement (consult doctor)',
      'Schedule retest in 4 weeks',
    ],
  },
  {
    id: '2',
    type: 'Lipid Panel',
    date: '2025-10-15',
    status: 'analyzed',
    summary: 'All cholesterol levels are normal.',
    values: [
      { name: 'Total Cholesterol', value: 180, unit: 'mg/dL', range: '<200', flag: 'normal' },
      { name: 'LDL', value: 100, unit: 'mg/dL', range: '<100', flag: 'normal' },
    ],
    recommendations: [
      'Maintain current diet',
      'Continue regular exercise',
    ],
  },
];

export const mockMoodLogs: MoodLog[] = [
  {
    id: '1',
    timestamp: '2025-11-06T14:30:00Z',
    mood: 'calm',
    score: 65,
    emoji: '😊',
    explanation: 'You appear relaxed. Steady breathing detected.',
  },
  {
    id: '2',
    timestamp: '2025-11-06T10:15:00Z',
    mood: 'stressed',
    score: 72,
    emoji: '😰',
    explanation: 'Elevated stress. Furrowed brow detected.',
  },
  {
    id: '3',
    timestamp: '2025-11-05T18:00:00Z',
    mood: 'neutral',
    score: 58,
    emoji: '😐',
    explanation: 'Neutral emotional state.',
  },
];

export const mockChatMessages: ChatMessage[] = [
  {
    id: '1',
    role: 'ai',
    content: 'Hi! I\'m your AI health assistant. How can I help you today?',
    timestamp: '14:30',
  },
  {
    id: '2',
    role: 'user',
    content: 'Why am I feeling tired all the time?',
    timestamp: '14:31',
  },
  {
    id: '3',
    role: 'ai',
    content: 'Based on your recent blood test (Nov 3), your hemoglobin is low (10.5 g/dL). This commonly causes fatigue. I recommend iron-rich foods and consulting your doctor.',
    timestamp: '14:31',
    references: ['Blood Test - Nov 3'],
  },
];

export const mockPredictionData: PredictionData[] = [
  { date: '2025-10-30', value: 45 },
  { date: '2025-10-31', value: 48 },
  { date: '2025-11-01', value: 52 },
  { date: '2025-11-02', value: 55 },
  { date: '2025-11-03', value: 60 },
  { date: '2025-11-04', value: 62 },
  { date: '2025-11-05', value: 65 },
  { date: '2025-11-06', value: 68 },
  { date: '2025-11-07', value: 71 },
  { date: '2025-11-08', value: 73 },
  { date: '2025-11-09', value: 75 },
];
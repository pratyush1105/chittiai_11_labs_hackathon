export interface Preference {
  category: 'delivery' | 'work' | 'family' | 'financial' | 'sales' | 'unknown';
  routed_mode: 'handle_sms' | 'ring_through' | 'block';
  updated_at: string;
}

export interface Call {
  id: string;
  twilio_call_sid?: string;
  caller_number: string;
  started_at: string;
  ended_at?: string;
  duration_seconds?: number;
  category?: 'delivery' | 'work' | 'family' | 'financial' | 'sales' | 'unknown';
  routed_mode?: 'handle_sms' | 'ring_through' | 'block';
  transcript?: string;
  summary?: string;
  phase: 'screening' | 'escalating' | 'blocked' | 'ended';
}

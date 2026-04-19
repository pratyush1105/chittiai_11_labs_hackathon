import { Preference, Call } from './types'

export const mockPreferences: Preference[] = [
  { category: 'delivery', routed_mode: 'handle_sms', updated_at: '2026-04-18T16:00:00Z' },
  { category: 'work', routed_mode: 'handle_sms', updated_at: '2026-04-18T16:00:00Z' },
  { category: 'family', routed_mode: 'ring_through', updated_at: '2026-04-18T16:00:00Z' },
  { category: 'financial', routed_mode: 'handle_sms', updated_at: '2026-04-18T16:00:00Z' },
  { category: 'sales', routed_mode: 'block', updated_at: '2026-04-18T16:00:00Z' },
  { category: 'unknown', routed_mode: 'handle_sms', updated_at: '2026-04-18T16:00:00Z' }
];

export const mockCalls: Call[] = [
  {
    id: '1',
    caller_number: '+91 98765 43210',
    started_at: '2026-04-18T16:20:00Z',
    category: 'delivery',
    routed_mode: 'handle_sms',
    phase: 'screening',
    transcript: "Chitti: Hi, this is Chitti, Pradyumn's assistant. Could I get your name and what this call is about?\nRavi: Hi, this is Ravi from Swiggy. I'm at the gate with the order."
  },
  {
    id: '2',
    caller_number: 'Het (TalentCap)',
    started_at: '2026-04-18T16:05:00Z',
    ended_at: '2026-04-18T16:07:00Z',
    category: 'work',
    routed_mode: 'handle_sms',
    phase: 'ended',
    summary: 'Het from TalentCap: React Native role, callback tomorrow',
    transcript: "Chitti: Hi, this is Chitti, Pradyumn's assistant. Could I get your name and what this call is about?\nHet: Hi, this is Het from TalentCap regarding a React Native role."
  },
  {
    id: '3',
    caller_number: 'Unknown broker',
    started_at: '2026-04-18T15:48:00Z',
    ended_at: '2026-04-18T15:49:00Z',
    category: 'sales',
    routed_mode: 'block',
    phase: 'ended',
    summary: 'Cold sales pitch blocked',
    transcript: 'Sales caller attempted unsolicited property pitch.'
  }
];

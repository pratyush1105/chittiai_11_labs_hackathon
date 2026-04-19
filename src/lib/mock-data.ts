import { Preference, Call } from './types'

// Use dynamic dates to ensure the dashboard looks "Operational" today
const now = new Date();
const today = (minutesAgo: number) => new Date(now.getTime() - minutesAgo * 60000).toISOString();

export const mockPreferences: Preference[] = [
  { category: 'delivery', routed_mode: 'handle_sms', updated_at: today(0) },
  { category: 'work', routed_mode: 'handle_sms', updated_at: today(0) },
  { category: 'family', routed_mode: 'ring_through', updated_at: today(0) },
  { category: 'financial', routed_mode: 'handle_sms', updated_at: today(0) },
  { category: 'sales', routed_mode: 'block', updated_at: today(0) },
  { category: 'unknown', routed_mode: 'handle_sms', updated_at: today(0) }
];

export const mockCalls: Call[] = [
  {
    id: 'demo-active-1',
    caller_number: '+91 91234 56780',
    started_at: today(2),
    category: 'delivery',
    routed_mode: 'handle_sms',
    phase: 'screening',
    transcript: "Chitti: Hi, this is Chitti, Pradyumn's assistant. Identifying intent... One moment.\nCaller: Good morning, I'm from BlueDart. I have a package for flat 402."
  },
  {
    id: 'demo-history-1',
    caller_number: 'HDFC Bank (KYC)',
    started_at: today(15),
    ended_at: today(13),
    category: 'financial',
    routed_mode: 'handle_sms',
    phase: 'ended',
    summary: 'KYC Verification: Chitti requested document link via SMS.',
    transcript: "Chitti: This is an automated screening. Purpose of call?\nCaller: I'm calling for your pending bank KYC update."
  },
  {
    id: 'demo-history-2',
    caller_number: 'Sneha (Family)',
    started_at: today(45),
    ended_at: today(42),
    category: 'family',
    routed_mode: 'ring_through',
    phase: 'ended',
    summary: 'Family call: Routed directly through protocol bypass.',
    transcript: "Sneha: Hey, are you free for a quick chat?\nChitti: (Bypassing) One moment, connecting you now."
  },
  {
    id: 'demo-history-3',
    caller_number: 'Unsolicited: Real Estate',
    started_at: today(120),
    ended_at: today(119),
    category: 'sales',
    routed_mode: 'block',
    phase: 'ended',
    summary: 'Threat Neutralized: Cold pitch for property in North Bangalore.',
    transcript: "Caller: Hello sir, are you looking for investment plots in..."
  }
];

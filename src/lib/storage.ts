import fs from 'fs';
import path from 'path';
import { Preference, Call } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const PREFS_FILE = path.join(DATA_DIR, 'preferences.json');
const CALLS_FILE = path.join(DATA_DIR, 'calls.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DEFAULT_PREFERENCES: Preference[] = [
  { category: 'delivery', routed_mode: 'handle_sms', updated_at: new Date().toISOString() },
  { category: 'work', routed_mode: 'handle_sms', updated_at: new Date().toISOString() },
  { category: 'family', routed_mode: 'ring_through', updated_at: new Date().toISOString() },
  { category: 'financial', routed_mode: 'handle_sms', updated_at: new Date().toISOString() },
  { category: 'sales', routed_mode: 'block', updated_at: new Date().toISOString() },
  { category: 'unknown', routed_mode: 'handle_sms', updated_at: new Date().toISOString() }
];

export async function getPreferences(): Promise<Preference[]> {
  if (!fs.existsSync(PREFS_FILE)) {
    await savePreferences(DEFAULT_PREFERENCES);
    return DEFAULT_PREFERENCES;
  }
  const data = fs.readFileSync(PREFS_FILE, 'utf8');
  return JSON.parse(data);
}

export async function savePreferences(prefs: Preference[]): Promise<void> {
  fs.writeFileSync(PREFS_FILE, JSON.stringify(prefs, null, 2));
}

export async function setPreference(category: string, mode: Preference['routed_mode']): Promise<Preference> {
  const prefs = await getPreferences();
  const index = prefs.findIndex(p => p.category === category);
  const updatedPref: Preference = {
    category: category as Preference['category'],
    routed_mode: mode,
    updated_at: new Date().toISOString()
  };

  if (index >= 0) {
    prefs[index] = updatedPref;
  } else {
    prefs.push(updatedPref);
  }

  await savePreferences(prefs);
  return updatedPref;
}

export async function getCalls(): Promise<Call[]> {
  if (!fs.existsSync(CALLS_FILE)) {
    return [];
  }
  const data = fs.readFileSync(CALLS_FILE, 'utf8');
  return JSON.parse(data);
}

export async function saveCall(call: Call): Promise<void> {
  const calls = await getCalls();
  const index = calls.findIndex(c => c.id === call.id || (c.twilio_call_sid && c.twilio_call_sid === call.twilio_call_sid));
  
  if (index >= 0) {
    calls[index] = { ...calls[index], ...call };
  } else {
    calls.push(call);
  }

  // Keep only last 50 calls for demo purposes
  const limitedCalls = calls.slice(-50);
  fs.writeFileSync(CALLS_FILE, JSON.stringify(limitedCalls, null, 2));
}

export async function getCallById(id: string): Promise<Call | undefined> {
  const calls = await getCalls();
  return calls.find(c => c.id === id || c.twilio_call_sid === id);
}

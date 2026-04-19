import fs from 'fs';
import path from 'path';
import { Preference, Call } from './types';
import { mockPreferences, mockCalls } from './mock-data';

// AGGRESSIVE CLOUD DETECTION
// We check for both Vercel and standard production env to be 100% safe
const IS_CLOUD = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';
const IS_LOCAL = !IS_CLOUD;

const DATA_DIR = IS_LOCAL ? path.join(process.cwd(), 'data') : '';
const PREFS_FILE = IS_LOCAL ? path.join(DATA_DIR, 'preferences.json') : '';
const CALLS_FILE = IS_LOCAL ? path.join(DATA_DIR, 'calls.json') : '';

// Supabase config (disabled for Demo Mode)
const IS_SUPABASE_READY = false; 

export async function getPreferences(): Promise<Preference[]> {
  // 1. ABSOLUTE CLOUD BYPASS
  if (IS_CLOUD) {
    console.log('[STORAGE] Cloud detected, serving mock preferences');
    return mockPreferences;
  }

  // Fallback to FS ONLY in local dev
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(PREFS_FILE)) {
      fs.writeFileSync(PREFS_FILE, JSON.stringify(mockPreferences, null, 2));
      return mockPreferences;
    }
    return JSON.parse(fs.readFileSync(PREFS_FILE, 'utf8'));
  } catch (err) {
    console.error('[STORAGE] Local FS error:', err);
    return mockPreferences;
  }
}

export async function savePreferences(prefs: Preference[]): Promise<void> {
  if (IS_CLOUD) return;

  try {
    fs.writeFileSync(PREFS_FILE, JSON.stringify(prefs, null, 2));
  } catch (err) {
    console.error('[STORAGE] Local FS write error:', err);
  }
}

export async function setPreference(category: string, mode: Preference['routed_mode']): Promise<Preference> {
  const updatedPref: Preference = {
    category: category as Preference['category'],
    routed_mode: mode,
    updated_at: new Date().toISOString()
  };

  if (IS_CLOUD) return updatedPref;

  const prefs = await getPreferences();
  const index = prefs.findIndex(p => p.category === category);
  if (index >= 0) prefs[index] = updatedPref;
  else prefs.push(updatedPref);
  await savePreferences(prefs);
  return updatedPref;
}

export async function getCalls(): Promise<Call[]> {
  if (IS_CLOUD) {
    return mockCalls;
  }

  try {
    if (!fs.existsSync(CALLS_FILE)) return [];
    return JSON.parse(fs.readFileSync(CALLS_FILE, 'utf8'));
  } catch (err) {
    console.error('[STORAGE] Local FS read error:', err);
    return [];
  }
}

export async function saveCall(call: Call): Promise<void> {
  if (IS_CLOUD) {
    console.log('[STORAGE] Cloud detected, skipping persistence for session:', call.twilio_call_sid || call.id);
    return;
  }

  try {
    const calls = await getCalls();
    const index = calls.findIndex(c => c.id === call.id || (c.twilio_call_sid && c.twilio_call_sid === call.twilio_call_sid));
    if (index >= 0) calls[index] = { ...calls[index], ...call };
    else calls.push(call);
    fs.writeFileSync(CALLS_FILE, JSON.stringify(calls.slice(-50), null, 2));
  } catch (err) {
    console.error('[STORAGE] Local FS write error (saveCall):', err);
  }
}

export async function getCallById(id: string): Promise<Call | undefined> {
  if (IS_CLOUD) {
    return mockCalls.find(c => c.id === id || c.twilio_call_sid === id);
  }

  const calls = await getCalls();
  return calls.find(c => c.id === id || c.twilio_call_sid === id);
}

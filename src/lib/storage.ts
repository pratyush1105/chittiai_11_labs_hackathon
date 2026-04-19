import fs from 'fs';
import path from 'path';
import { Preference, Call } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const PREFS_FILE = path.join(DATA_DIR, 'preferences.json');
const CALLS_FILE = path.join(DATA_DIR, 'calls.json');

// Supabase config (from env)
const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const IS_SUPABASE_READY = !!(SB_URL && SB_KEY);

// Helper for Supabase REST API
async function sbFetch(path: string, options: RequestInit = {}) {
  if (!IS_SUPABASE_READY) return null;
  
  const url = `${SB_URL}/rest/v1/${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'apikey': SB_KEY!,
      'Authorization': `Bearer ${SB_KEY}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation',
      ...options.headers,
    },
  });
  
  if (!response.ok) {
    const err = await response.text();
    console.error(`Supabase Error [${path}]:`, err);
    throw new Error(`Supabase operation failed: ${err}`);
  }
  return response.json();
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
  if (IS_SUPABASE_READY) {
    try {
      const data = await sbFetch('preferences?select=*');
      if (data && data.length > 0) return data;
      // If empty, seed them
      for (const pref of DEFAULT_PREFERENCES) {
        await sbFetch('preferences', {
          method: 'POST',
          body: JSON.stringify(pref),
          headers: { 'Prefer': 'resolution=merge-duplicates' }
        });
      }
      return DEFAULT_PREFERENCES;
    } catch (err) {
      console.error('Supabase getPreferences failed, checking local fs:', err);
    }
  }

  // Fallback to FS
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(PREFS_FILE)) {
    await savePreferences(DEFAULT_PREFERENCES);
    return DEFAULT_PREFERENCES;
  }
  return JSON.parse(fs.readFileSync(PREFS_FILE, 'utf8'));
}

export async function savePreferences(prefs: Preference[]): Promise<void> {
  if (IS_SUPABASE_READY) {
    try {
      for (const pref of prefs) {
        await sbFetch(`preferences?category=eq.${pref.category}`, {
          method: 'PATCH',
          body: JSON.stringify(pref)
        });
      }
      return;
    } catch (err) {
      console.error('Supabase savePreferences failed:', err);
    }
  }
  fs.writeFileSync(PREFS_FILE, JSON.stringify(prefs, null, 2));
}

export async function setPreference(category: string, mode: Preference['routed_mode']): Promise<Preference> {
  const updatedPref: Preference = {
    category: category as Preference['category'],
    routed_mode: mode,
    updated_at: new Date().toISOString()
  };

  if (IS_SUPABASE_READY) {
    try {
      await sbFetch(`preferences?category=eq.${category}`, {
        method: 'PATCH',
        body: JSON.stringify(updatedPref)
      });
      return updatedPref;
    } catch (err) {
      console.error('Supabase setPreference failed:', err);
    }
  }

  const prefs = await getPreferences();
  const index = prefs.findIndex(p => p.category === category);
  if (index >= 0) prefs[index] = updatedPref;
  else prefs.push(updatedPref);
  await savePreferences(prefs);
  return updatedPref;
}

export async function getCalls(): Promise<Call[]> {
  if (IS_SUPABASE_READY) {
    try {
      const data = await sbFetch('calls?select=*&order=started_at.desc');
      return data || [];
    } catch (err) {
      console.error('Supabase getCalls failed:', err);
    }
  }

  if (!fs.existsSync(CALLS_FILE)) return [];
  return JSON.parse(fs.readFileSync(CALLS_FILE, 'utf8'));
}

export async function saveCall(call: Call): Promise<void> {
  if (IS_SUPABASE_READY) {
    try {
      // Upsert by twilio_call_sid or id
      const query = call.twilio_call_sid 
        ? `calls?twilio_call_sid=eq.${call.twilio_call_sid}`
        : `calls?id=eq.${call.id}`;
      
      const existing = await sbFetch(`calls?select=id&${query.split('?')[1]}`);
      
      if (existing && existing.length > 0) {
        await sbFetch(`calls?id=eq.${existing[0].id}`, {
          method: 'PATCH',
          body: JSON.stringify(call)
        });
      } else {
        await sbFetch('calls', {
          method: 'POST',
          body: JSON.stringify(call)
        });
      }
      return;
    } catch (err) {
      console.error('Supabase saveCall failed:', err);
    }
  }

  const calls = await getCalls();
  const index = calls.findIndex(c => c.id === call.id || (c.twilio_call_sid && c.twilio_call_sid === call.twilio_call_sid));
  if (index >= 0) calls[index] = { ...calls[index], ...call };
  else calls.push(call);
  fs.writeFileSync(CALLS_FILE, JSON.stringify(calls.slice(-50), null, 2));
}

export async function getCallById(id: string): Promise<Call | undefined> {
  if (IS_SUPABASE_READY) {
    try {
      const data = await sbFetch(`calls?select=*&or=(id.eq.${id},twilio_call_sid.eq.${id})&limit=1`);
      return data?.[0];
    } catch (err) {
      console.error('Supabase getCallById failed:', err);
    }
  }
  const calls = await getCalls();
  return calls.find(c => c.id === id || c.twilio_call_sid === id);
}

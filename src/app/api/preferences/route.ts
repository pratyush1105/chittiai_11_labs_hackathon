import { NextResponse } from 'next/server';
import { getPreferences, setPreference } from '@/lib/storage';

export async function GET() {
  try {
    const prefs = await getPreferences();
    return NextResponse.json(prefs);
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch preferences' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { category, routed_mode } = body;

    if (!category || !routed_mode) {
      return NextResponse.json({ error: 'Missing category or mode' }, { status: 400 });
    }

    const updated = await setPreference(category, routed_mode);
    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json({ error: 'Failed to update preference' }, { status: 500 });
  }
}

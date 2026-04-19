import { NextResponse } from 'next/server';
import { getCalls } from '@/lib/storage';

export async function GET() {
  try {
    const calls = await getCalls();
    // Sort by started_at descending
    const sortedCalls = [...calls].sort((a, b) => 
      new Date(b.started_at).getTime() - new Date(a.started_at).getTime()
    );
    return NextResponse.json(sortedCalls);
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch calls' }, { status: 500 });
  }
}

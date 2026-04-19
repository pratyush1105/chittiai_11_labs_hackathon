import { NextResponse } from 'next/server';
import { getCallById, saveCall } from '@/lib/storage';

export async function POST(request: Request) {
  const timestamp = new Date().toISOString();
  try {
    const body = await request.json();
    console.log(`[${timestamp}] Call Event Received:`, JSON.stringify(body, null, 2));

    const id = body.conversation_id || body.parameters?.conversation_id || body.call_id || body.id;
    if (!id) {
      return NextResponse.json({ error: 'Missing conversation_id' }, { status: 400 });
    }

    const existingCall = await getCallById(id);
    if (!existingCall) {
      return NextResponse.json({ error: 'Call not found' }, { status: 404 });
    }

    const snippet = body.transcript_snippet || body.text || body.message || '';
    const phase = body.phase || body.status || existingCall.phase;

    const updatedCall = {
      ...existingCall,
      transcript: snippet ? (existingCall.transcript ? `${existingCall.transcript}\n${snippet}` : snippet) : existingCall.transcript,
      phase: phase
    };

    await saveCall(updatedCall);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    console.error(`[${timestamp}] Call Event error:`, err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

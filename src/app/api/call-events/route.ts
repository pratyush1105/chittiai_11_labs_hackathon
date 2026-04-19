import { NextResponse } from 'next/server';
import { getCallById, saveCall } from '@/lib/storage';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { conversation_id, transcript_snippet, phase } = body;

    const id = conversation_id || body.parameters?.conversation_id;
    if (!id) {
      return NextResponse.json({ error: 'Missing conversation_id' }, { status: 400 });
    }

    const existingCall = await getCallById(id);
    if (!existingCall) {
      return NextResponse.json({ error: 'Call not found' }, { status: 404 });
    }

    const updatedCall = {
      ...existingCall,
      transcript: transcript_snippet ? (existingCall.transcript ? `${existingCall.transcript}\n${transcript_snippet}` : transcript_snippet) : existingCall.transcript,
      phase: phase || existingCall.phase
    };

    await saveCall(updatedCall);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

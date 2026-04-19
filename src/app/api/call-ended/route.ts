import { NextResponse } from 'next/server';
import { getCallById, saveCall } from '@/lib/storage';

export async function POST(request: Request) {
  const timestamp = new Date().toISOString();
  try {
    const body = await request.json();
    console.log(`[${timestamp}] Call Ended Webhook Received:`, JSON.stringify(body, null, 2));

    const id = body.conversation_id || body.parameters?.conversation_id || body.call_id || body.id;
    if (!id) {
      console.warn(`[${timestamp}] Call Ended failed: Missing conversation_id`);
      return NextResponse.json({ error: 'Missing conversation_id' }, { status: 400 });
    }

    const existingCall = await getCallById(id);
    if (!existingCall) {
      console.warn(`[${timestamp}] Call Ended failed: Call ${id} not found in DB`);
      return NextResponse.json({ error: 'Call not found' }, { status: 404 });
    }

    const transcript = body.transcript || body.text || existingCall.transcript;
    const summary = body.summary || body.analysis?.summary || existingCall.summary;
    const duration = body.duration || body.duration_seconds || existingCall.duration_seconds;

    const updatedCall = {
      ...existingCall,
      transcript: Array.isArray(transcript) ? transcript.join('\n') : transcript,
      summary: summary,
      duration_seconds: duration,
      phase: 'ended' as const,
      ended_at: timestamp
    };

    await saveCall(updatedCall);
    console.log(`[${timestamp}] Session ${id} successfully marked as ended.`);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    console.error(`[${timestamp}] Call Ended webhook error:`, err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

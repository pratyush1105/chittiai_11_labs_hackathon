import { NextResponse } from 'next/server';
import { getPreferences, saveCall } from '@/lib/storage';
import { classifyCaller } from '@/lib/classify';
import { Call } from '@/lib/types';

export async function POST(request: Request) {
  const timestamp = new Date().toISOString();
  try {
    const body = await request.json();
    console.log(`[${timestamp}] Classify Webhook Received:`, JSON.stringify(body, null, 2));

    // Defensive extraction of context and metadata
    const context = body.context || body.parameters?.context || body.transcript || body.prompt || '';
    const callerNumber = body.caller_number || body.parameters?.caller_number || body.from || 'Unknown';
    const conversationId = body.conversation_id || body.parameters?.conversation_id || body.call_id || crypto.randomUUID();

    if (!context) {
      console.warn(`[${timestamp}] No context provided in payload, defaulting to unknown.`);
    }

    // 1. Classify
    const category = await classifyCaller(context);
    console.log(`[${timestamp}] Classified as: ${category}`);

    // 2. Map to preference
    const prefs = await getPreferences();
    const pref = prefs.find(p => p.category === category) || prefs.find(p => p.category === 'unknown');
    const routingMode = pref?.routed_mode || 'handle_sms';

    // 3. Create/Save Call record
    const newCall: Call = {
      id: crypto.randomUUID(),
      twilio_call_sid: conversationId,
      caller_number: callerNumber,
      started_at: timestamp,
      category: category,
      routed_mode: routingMode,
      phase: routingMode === 'block' ? 'blocked' : 'screening',
      transcript: context ? `Caller: ${context}` : ''
    };

    await saveCall(newCall);
    console.log(`[${timestamp}] Session ${conversationId} initialized. Routing: ${routingMode}`);

    // 4. Return to ElevenLabs
    return NextResponse.json({ 
      routing: routingMode, 
      category: category 
    }, { status: 200 });
  } catch (err) {
    console.error(`[${timestamp}] Classification webhook error:`, err);
    return NextResponse.json({ 
      routing: 'handle_sms', 
      category: 'unknown', 
      error: String(err) 
    }, { status: 500 });
  }
}

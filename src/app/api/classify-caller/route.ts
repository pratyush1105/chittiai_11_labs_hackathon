import { NextResponse } from 'next/server';
import { getPreferences, saveCall } from '@/lib/storage';
import { classifyCaller } from '@/lib/classify';
import { Call } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.log('Classify Webhook Received:', body);

    // Defensive extraction of context and metadata
    const context = body.context || body.parameters?.context || body.transcript || '';
    const callerNumber = body.caller_number || body.parameters?.caller_number || 'Unknown';
    const conversationId = body.conversation_id || body.parameters?.conversation_id || crypto.randomUUID();

    // 1. Classify
    const category = await classifyCaller(context);

    // 2. Map to preference
    const prefs = await getPreferences();
    const pref = prefs.find(p => p.category === category) || prefs.find(p => p.category === 'unknown');
    const routingMode = pref?.routed_mode || 'handle_sms';

    // 3. Create/Save Call record
    const newCall: Call = {
      id: crypto.randomUUID(),
      twilio_call_sid: conversationId,
      caller_number: callerNumber,
      started_at: new Date().toISOString(),
      category: category,
      routed_mode: routingMode,
      phase: routingMode === 'block' ? 'blocked' : 'screening',
      transcript: context ? `Caller: ${context}` : ''
    };

    await saveCall(newCall);

    // 4. Return to ElevenLabs
    return NextResponse.json({ 
      routing: routingMode, 
      category: category 
    });
  } catch (err) {
    console.error('Classification webhook error:', err);
    return NextResponse.json({ routing: 'handle_sms', category: 'unknown', error: String(err) }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { getPreferences, saveCall } from '@/lib/storage';
import { classifyCaller } from '@/lib/classify';
import { Call } from '@/lib/types';

const IS_CLOUD = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';

export async function POST(request: Request) {
  const timestamp = new Date().toISOString();
  try {
    const body = await request.json();
    console.log(`[${timestamp}] Webhook [${IS_CLOUD ? 'CLOUD-DEMO' : 'LOCAL'}]:`, JSON.stringify(body, null, 2));

    const context = (body.context || body.parameters?.context || body.transcript || body.prompt || '').toLowerCase();
    const callerNumber = body.caller_number || body.parameters?.caller_number || body.from || 'Unknown';
    const conversationId = body.conversation_id || body.parameters?.conversation_id || body.call_id || crypto.randomUUID();

    let category: string = 'unknown';

    // 1. DETERMINISTIC CLASSIFICATION (CLOUD-SAFE)
    if (IS_CLOUD) {
      if (context.includes('swiggy') || context.includes('zomato') || context.includes('delivery') || context.includes('parcel')) {
        category = 'delivery';
      } else if (context.includes('interview') || context.includes('meeting') || context.includes('work')) {
        category = 'work';
      } else if (context.includes('mom') || context.includes('dad') || context.includes('home') || context.includes('family')) {
        category = 'family';
      } else if (context.includes('bank') || context.includes('hdfc') || context.includes('kyc') || context.includes('financial')) {
        category = 'financial';
      } else if (context.includes('loan') || context.includes('property') || context.includes('sales')) {
        category = 'sales';
      }
    } else {
      category = await classifyCaller(context);
    }

    // 2. PREFERENCE LOOKUP (DEMO-SAFE)
    const prefs = await getPreferences();
    const pref = prefs.find(p => p.category === category) || prefs.find(p => p.category === 'unknown');
    const routingMode = pref?.routed_mode || 'handle_sms';

    // 3. SILENT PERSISTENCE (CRYPTO-GATED)
    try {
      if (!IS_CLOUD) {
        await saveCall({
          id: crypto.randomUUID(),
          twilio_call_sid: conversationId,
          caller_number: callerNumber,
          started_at: timestamp,
          category: category,
          routed_mode: routingMode,
          phase: routingMode === 'block' ? 'blocked' : 'screening',
          transcript: context ? `Caller: ${context}` : ''
        });
      }
    } catch (saveError) {
      console.error('[WEBHOOK] Silent persistence failure ignored:', saveError);
    }

    return NextResponse.json({ 
      routing: routingMode, 
      category: category 
    }, { status: 200 });

  } catch (err) {
    console.error(`[${timestamp}] Critical webhook error:`, err);
    return NextResponse.json({ 
      routing: 'handle_sms', 
      category: 'unknown'
    }, { status: 200 }); // Always succeed in demo mode
  }
}

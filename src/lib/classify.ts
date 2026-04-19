import { Preference } from './types'

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

export type Category = Preference['category'];

const CATEGORY_KEYWORDS: Record<Category, string[]> = {
  delivery: ['swiggy', 'zomato', 'amazon', 'courier', 'package', 'order', 'gate', 'delivery', 'food', 'dunzo', 'zepto'],
  work: ['recruiter', 'hiring', 'client', 'vendor', 'meeting', 'project', 'business', 'work', 'office', 'interview', 'hr'],
  family: ['mom', 'dad', 'brother', 'sister', 'uncle', 'aunt', 'cousin', 'family', 'friend', 'home'],
  financial: ['bank', 'kyc', 'insurance', 'loan', 'credit card', 'emi', 'government', 'utility', 'investment', 'stock'],
  sales: ['broker', 'property', 'marketing', 'offer', 'investment pitch', 'cold call', 'sales', 'real estate', 'insurance pitch'],
  unknown: []
};

export async function classifyCaller(context: string): Promise<Category> {
  if (!context) return 'unknown';

  // Try Rule-based classification first for speed
  const lowerContext = context.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some(kw => lowerContext.includes(kw))) {
      return category as Category;
    }
  }

  // Fallback to OpenAI if key exists
  if (OPENAI_API_KEY) {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: `You are a telephone call classifier. Classify the user's intent into exactly one of these categories: delivery, work, family, financial, sales, unknown.
              
              Rules:
              - delivery: Food, packages, couriers, gate access.
              - work: Office, colleagues, recruitment, business meetings.
              - family: Personal relatives or friends.
              - financial: Banks, loans, utility bills, taxes.
              - sales: Cold calls, marketing, real estate, unwanted offers.
              - unknown: None of the above.
              
              Respond with ONLY the category name.`
            },
            { role: 'user', content: context }
          ],
          temperature: 0
        })
      });

      if (response.ok) {
        const data = await response.json();
        const result = data.choices[0].message.content.trim().toLowerCase() as Category;
        if (Object.keys(CATEGORY_KEYWORDS).includes(result)) {
          return result;
        }
      }
    } catch (err) {
      console.error('OpenAI classification failed:', err);
    }
  }

  return 'unknown';
}

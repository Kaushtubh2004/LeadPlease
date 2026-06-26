/**
 * Lead classification — the "AI feature" (bonus).
 *
 * Two interchangeable modes, selected by env AI_PROVIDER:
 *   - 'rules'      (default) : fast, offline, zero-config keyword classifier. No API key.
 *   - 'anthropic'            : real LLM classification via the Anthropic API.
 *
 * Both return the same shape: { category, priority }.
 * The 'anthropic' path degrades gracefully to 'rules' if the SDK or key is missing,
 * so the app never breaks because of the AI feature.
 */

// Ordered by specificity. Each rule maps matched keywords -> a category + a default priority.
const CATEGORY_RULES = [
  {
    category: 'AI Automation',
    priority: 'High',
    keywords: ['ai', 'a.i', 'automation', 'automate', 'chatbot', 'chat bot', 'bot',
      'machine learning', 'ml', 'llm', 'gpt', 'agent', 'rpa', 'nlp', 'computer vision'],
  },
  {
    category: 'E-commerce',
    priority: 'High',
    keywords: ['ecommerce', 'e-commerce', 'online store', 'shopify', 'cart', 'checkout',
      'payment gateway', 'marketplace', 'woocommerce'],
  },
  {
    category: 'Mobile App',
    priority: 'High',
    keywords: ['mobile app', 'android', 'ios', 'iphone', 'flutter', 'react native',
      'play store', 'app store', 'mobile application'],
  },
  {
    category: 'Web Development',
    priority: 'Medium',
    keywords: ['website', 'web site', 'web app', 'webapp', 'web application', 'landing page',
      'frontend', 'front-end', 'backend', 'back-end', 'full stack', 'react', 'next.js',
      'wordpress', 'cms', 'portfolio site'],
  },
  {
    category: 'Data & Analytics',
    priority: 'Medium',
    keywords: ['dashboard', 'analytics', 'data pipeline', 'visualization', 'power bi',
      'tableau', 'etl', 'reporting', 'big data'],
  },
  {
    category: 'Marketing & SEO',
    priority: 'Medium',
    keywords: ['seo', 'marketing', 'ads', 'advertising', 'campaign', 'social media',
      'lead generation', 'branding', 'google ads', 'meta ads'],
  },
];

const URGENCY_KEYWORDS = ['urgent', 'asap', 'immediately', 'right away', 'as soon as possible',
  'critical', 'high priority', 'time sensitive', 'deadline'];

export function classifyWithRules(requirement = '') {
  const text = String(requirement).toLowerCase();

  // Score each category by how many of its keywords appear; pick the strongest match.
  let best = null;
  let bestScore = 0;
  for (const rule of CATEGORY_RULES) {
    const score = rule.keywords.reduce((n, kw) => (text.includes(kw) ? n + 1 : n), 0);
    if (score > bestScore) {
      bestScore = score;
      best = rule;
    }
  }

  const category = best ? best.category : 'General Inquiry';
  let priority = best ? best.priority : 'Low';

  // Explicit urgency language overrides up to High.
  if (URGENCY_KEYWORDS.some((kw) => text.includes(kw))) priority = 'High';

  return { category, priority };
}

async function classifyWithAnthropic(requirement = '') {
  // Dynamic import so the SDK is only required when this mode is enabled.
  let Anthropic;
  try {
    ({ default: Anthropic } = await import('@anthropic-ai/sdk'));
  } catch {
    console.warn('[aiClassifier] @anthropic-ai/sdk not installed — using rules. Run: npm i @anthropic-ai/sdk');
    return classifyWithRules(requirement);
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn('[aiClassifier] ANTHROPIC_API_KEY missing — using rules.');
    return classifyWithRules(requirement);
  }

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const safe = String(requirement).replace(/"/g, "'").slice(0, 800);
  const prompt = `You are a lead-qualification assistant. Read the prospect's requirement and respond with ONLY a compact JSON object — no prose, no markdown fences.

Schema: {"category": string, "priority": "High" | "Medium" | "Low"}

Choose the single best category from: AI Automation, Web Development, Mobile App, E-commerce, Marketing & SEO, Data & Analytics, General Inquiry.
"priority" reflects revenue potential and urgency.

Requirement: "${safe}"`;

  try {
    const msg = await client.messages.create({
      model: process.env.ANTHROPIC_MODEL || 'claude-haiku-4-5-20251001',
      max_tokens: 100,
      messages: [{ role: 'user', content: prompt }],
    });
    const raw = (msg.content || [])
      .map((b) => (b.type === 'text' ? b.text : ''))
      .join('')
      .replace(/```json|```/g, '')
      .trim();
    const parsed = JSON.parse(raw);
    const priority = ['High', 'Medium', 'Low'].includes(parsed.priority) ? parsed.priority : 'Medium';
    return { category: parsed.category || 'General Inquiry', priority };
  } catch (err) {
    console.warn('[aiClassifier] Anthropic call failed — using rules:', err.message);
    return classifyWithRules(requirement);
  }
}

export async function classifyLead(requirement) {
  const provider = (process.env.AI_PROVIDER || 'rules').toLowerCase();
  if (provider === 'anthropic') return classifyWithAnthropic(requirement);
  return classifyWithRules(requirement);
}

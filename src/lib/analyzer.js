// Rule-based DEMO analyzer. Runs in the browser, makes no AI calls.
// Core rule: nothing is "confirmed" unless a matching phrase exists in the client's own text.
import { uid } from './id.js';
import { TBC } from './briefSchema.js';

const MONTHS = 'jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec';

export const AMBIGUOUS = [
  { key: 'modern', re: /\bmodern\b/i, term: 'Modern',
    why: '"Modern" is subjective. It can mean flat design, dark mode, animations or a specific tech stack.',
    question: 'Which 2–3 existing websites or apps do you consider "modern", and what do you like about them?' },
  { key: 'userfriendly', re: /\buser[- ]friendly\b/i, term: 'User-friendly',
    why: '"User-friendly" cannot be tested without knowing who the users are and what tasks they must complete.',
    question: 'Who are the main users, and what are the top 3 tasks they must be able to do easily?' },
  { key: 'fast', re: /\b(fast|speedy|lightning)\b/i, term: 'Fast',
    why: '"Fast" could mean page/response speed or delivery speed. Neither has a measurable target.',
    question: 'Do you mean the product should load fast, or the project should be delivered fast? What time is acceptable (e.g. pages load in under 3 seconds)?' },
  { key: 'secure', re: /\b(secure|security|safe)\b/i, term: 'Secure',
    why: '"Secure" has no scope until we know what data and actions must be protected.',
    question: 'What must be protected (logins, payments, personal data) and are there compliance needs such as GDPR?' },
  { key: 'simple', re: /\b(simple|easy|easily|basic|minimal)\b/i, term: 'Simple',
    why: '"Simple" may mean few features, a plain look or an easy workflow. These lead to very different scope.',
    question: 'Which features are essential for the first version, and which can wait?' },
  { key: 'asap', re: /\b(asap|urgent(?:ly)?|immediately|soon|quick(?:ly)?|as soon as possible|right away)\b/i, term: 'ASAP / soon',
    why: 'Urgency words give no date, so the timeline and team size cannot be planned.',
    question: 'Is there a fixed launch date or milestone? What happens if it is a week later?' },
  { key: 'good', re: /\b(good|nice|great|beautiful|attractive|awesome|cool|stylish|impressive|look good)\b/i, term: 'Good-looking / nice',
    why: 'Visual quality is a matter of taste. Without references we cannot tell what will be accepted.',
    question: 'Can you share 2–3 designs, colours or brands you like (and any you dislike)?' },
  { key: 'professional', re: /\b(professional|premium|high[- ]quality|world[- ]class)\b/i, term: 'Professional / premium',
    why: 'These describe a feeling, not a requirement. They cannot be used as acceptance criteria.',
    question: 'Which competitors or brands set the quality bar you want to reach?' },
  { key: 'creative', re: /\b(creative|unique|innovative|catchy)\b/i, term: 'Creative / unique',
    why: 'Creativity is open-ended and cannot be reviewed against a standard.',
    question: 'Are there themes, words or ideas the design should express, and any that it must avoid?' },
  { key: 'scalable', re: /\b(scalable|scale|robust|reliable)\b/i, term: 'Scalable / reliable',
    why: 'Needs numbers: how many users, how much data, how much downtime is acceptable.',
    question: 'How many users do you expect at launch and in one year?' },
  { key: 'responsive', re: /\b(mobile[- ]friendly|responsive|work on phones?)\b/i, term: 'Mobile-friendly',
    why: 'Does not say which devices, screen sizes or browsers must be supported.',
    question: 'Which devices and browsers must be supported?' },
  { key: 'like', re: /\b(?:[Ll]ike|[Ss]imilar to|[Ss]ame as)\s+[A-Z]\w+(?:\.\w+)*/, term: 'Reference to another product',
    why: 'A reference product has many features. We do not know which ones the client actually wants copied.',
    question: 'Which specific features or screens of that product do you want, and which should we skip?' },
  { key: 'etc', re: /\betc\.?\b|\band so on\b|\band more\b|\bthings like that\b/i, term: 'Open-ended list ("etc.")',
    why: 'Implies features that were not written down, which are unknown scope.',
    question: 'Please list every feature you have in mind, even small ones.' },
  { key: 'delegated', re: /\byou (?:decide|choose|know)\b|\bup to you\b|\byour choice\b/i, term: 'Decision left to us',
    why: 'The client has not decided. This is recorded as an open decision, not as a requirement.',
    question: 'Are there any limits or preferences we should know before we decide this for you?' },
];

const PLATFORMS = [
  [/\bmobile app(?:lication)?s?\b/i, 'Mobile app'],
  [/\bandroid\b/i, 'Android'],
  [/\bios\b|\biphone\b/i, 'iOS'],
  [/\be-?commerce(?: (?:site|store|website))?\b|\bonline (?:store|shop)\b/i, 'E-commerce store'],
  [/\blanding page\b/i, 'Landing page'],
  [/\bweb ?app(?:lication)?\b/i, 'Web application'],
  [/\bweb ?site\b|\bweb page\b/i, 'Website'],
  [/\bportal\b/i, 'Portal'],
  [/\bdashboard\b/i, 'Dashboard'],
  [/\bchatbot\b/i, 'Chatbot'],
  [/\blogo\b/i, 'Logo design'],
  [/\b(?:an? |the )app\b/i, 'App (type not specified)'],
];

const FEATURES = [
  [/\b(?:log ?in|sign ?up|sign ?in|registration|authentication)\b/i, 'User login / registration'],
  [/\bpayments?\b|\bcheckout\b|\bpay with\b/i, 'Online payments'],
  [/\border(?:ing)? online\b|\bplace orders?\b|\bonline orders?\b|\border online\b/i, 'Online ordering'],
  [/\bcart\b/i, 'Shopping cart'],
  [/\b(?:booking|book an? |appointments?|reservations?)\b/i, 'Booking / appointments'],
  [/\bsearch\b/i, 'Search'],
  [/\badmin (?:panel|dashboard|login)\b/i, 'Admin panel'],
  [/\bnotifications?\b/i, 'Notifications'],
  [/\b(?:chat|messaging|messages)\b/i, 'Chat / messaging'],
  [/\b(?:upload|file sharing)\b/i, 'File upload'],
  [/\b(?:reports?|analytics)\b/i, 'Reports / analytics'],
  [/\b(?:blog|cms)\b/i, 'Blog / content management'],
  [/\bcontact form\b/i, 'Contact form'],
  [/\b(?:multi-?lingual|multiple languages)\b/i, 'Multiple languages'],
  [/\b(?:map|location tracking|gps)\b/i, 'Maps / location'],
  [/\b(?:reviews?|ratings?)\b/i, 'Reviews / ratings'],
  [/\bsubscriptions?\b/i, 'Subscriptions'],
  [/\bnewsletter\b/i, 'Newsletter'],
];

const TECH = /\b(react(?: native)?|angular|vue|next\.?js|wordpress|shopify|wix|django|flask|fastapi|node(?:\.?js)?|laravel|flutter|firebase|aws|php|python|java|kotlin|swift|mongodb|mysql|postgres(?:ql)?|razorpay|stripe|paypal)\b/i;

const BUDGET = new RegExp(
  '(?:₹|rs\\.?\\s?|inr\\s?|\\$|usd\\s?|€)\\s?\\d[\\d,]*(?:\\.\\d+)?\\s?(?:k|lakhs?|lacs?|crores?|m)?|\\b\\d[\\d,]*\\s?(?:rupees|dollars|inr|usd|lakhs?)',
  'i'
);

const DEADLINE = new RegExp(
  `\\b(?:by|before|within|in|on)\\s+(?:\\d+\\s+(?:days?|weeks?|months?)|(?:next|this)\\s+(?:week|month|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|(?:${MONTHS})[a-z]*\\s+\\d{1,2}|\\d{1,2}(?:st|nd|rd|th)?\\s+(?:${MONTHS})[a-z]*|end of\\s+\\w+)|\\b\\d{1,2}[/-]\\d{1,2}[/-]\\d{2,4}\\b`,
  'i'
);

const AUDIENCE = /\btarget audience\b|\bfor (?:my |our |the |local )?(?:students?|customers?|patients?|clients?|farmers|teachers|employees|small businesses|kids|parents|sellers|vendors|doctors|tailors?|shoppers|restaurants?|gym members)\b/i;

const GREETING_PREFIX = /^(?:hi|hello|hey|dear [\w ]+|good (?:morning|afternoon|evening))\b[\s,!.:-]*/i;
const PLEASANTRY = /^(?:thanks?(?: you)?|thank you|regards|best regards|cheers|please do the needful|looking forward)\b[\w\s,!.-]{0,40}$/i;

export function splitSentences(text) {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.replace(/^[\s\-•*\d.)]+/, '').trim())
    .filter(Boolean);
}

function findAnchors(sentence) {
  const out = [];
  const add = (category, label, match) => out.push({ category, label, match });

  for (const [re, name] of PLATFORMS) {
    const m = sentence.match(re);
    if (m) add('Platform', `Platform: ${name}`, m[0]);
  }
  for (const [re, name] of FEATURES) {
    const m = sentence.match(re);
    if (m) add('Feature', `Feature: ${name}`, m[0]);
  }
  const t = sentence.match(TECH);
  if (t) add('Technology', `Technology: ${t[0]}`, t[0]);
  const b = sentence.match(BUDGET);
  if (b) add('Budget', `Budget: ${b[0].trim()}`, b[0]);
  const d = sentence.match(DEADLINE);
  if (d) add('Timeline', `Timeline: ${d[0].trim()}`, d[0]);
  const a = sentence.match(AUDIENCE);
  if (a) add('Audience', `Audience: ${a[0].trim()}`, a[0]);
  return out;
}

const PRIORITY_ORDER = { High: 0, Medium: 1, Low: 2 };

const TOPICS = [
  { id: 'scope', topic: 'Core features & scope', priority: 'High',
    reason: 'Defines what gets built. Every estimate and the timeline depend on it.',
    question: 'List the must-have features for the first release.', present: (c) => c.features.length > 0 },
  { id: 'platform', topic: 'Platform / product type', priority: 'High',
    reason: 'Decides the tech stack, design effort and cost.',
    question: 'Should this be a website, web app, mobile app, or more than one?', present: (c) => c.platforms.length > 0 },
  { id: 'budget', topic: 'Budget', priority: 'High',
    reason: 'Limits scope and technology choices. Without it the quote may be rejected.',
    question: 'What budget range is approved for this project?', present: (c) => c.budget },
  { id: 'deadline', topic: 'Deadline / launch date', priority: 'High',
    reason: 'Drives team size, phasing and what can fit into the release.',
    question: 'Is there a fixed launch date or milestone we must meet?', present: (c) => c.deadline },
  { id: 'audience', topic: 'Target audience', priority: 'Medium',
    reason: 'Shapes design, language and which features matter.',
    question: 'Who will use this, and roughly how many of them?', present: (c) => c.audience },
  { id: 'success', topic: 'Success measures', priority: 'Medium',
    reason: 'Without measurable goals, "done" cannot be verified.',
    question: 'How will you measure success (sign-ups, sales, load time, etc.)?', re: /\b(kpi|goals?|objectives?|success|increase|reduce|conversion|\d+\s?%)\b/i },
  { id: 'content', topic: 'Content & assets', priority: 'Medium',
    reason: 'Late content is a common cause of delayed launches.',
    question: 'Who will provide text, images and product details, and are they ready?', re: /\b(content|copy|images?|photos?|videos?|text)\b/i },
  { id: 'branding', topic: 'Branding & design references', priority: 'Medium',
    reason: 'Affects design effort and the number of revision rounds.',
    question: 'Do you have a logo, brand colours and fonts, or should we create them?', re: /\b(brand(?:ing)?|logo|colou?rs?|fonts?|theme|style ?guide)\b/i },
  { id: 'hosting', topic: 'Domain & hosting', priority: 'Medium',
    reason: 'Affects infrastructure cost and delivery steps.',
    question: 'Do you already own a domain and hosting, or should we arrange them?', re: /\b(host(?:ing)?|domain|server|deploy(?:ment)?)\b/i },
  { id: 'integrations', topic: 'Third-party integrations', priority: 'Low',
    reason: 'Each external service (payments, email, CRM) adds scope.',
    question: 'Which external tools (payment gateway, email, WhatsApp, CRM) must it connect to?', re: /\b(integrat\w*|api|whatsapp|razorpay|stripe|paypal|crm|google analytics|zapier)\b/i },
  { id: 'maintenance', topic: 'Post-launch support', priority: 'Low',
    reason: 'Defines the ongoing commitment after delivery.',
    question: 'Do you need maintenance and support after launch, and for how long?', re: /\b(maintenance|support|warranty|training)\b/i },
];

const AMBIGUITY_TOPICS = {
  secure: { topic: 'Security requirements', priority: 'High',
    reason: 'Client asked for "secure" but gave no detail. Security work can change scope and cost a lot.',
    question: 'What must be protected (logins, payments, personal data) and are there compliance needs?' },
  fast: { topic: 'Performance targets', priority: 'Medium',
    reason: 'Client asked for "fast" without a measurable target.',
    question: 'What load or response time is acceptable?' },
  responsive: { topic: 'Supported devices & browsers', priority: 'Medium',
    reason: 'Device support changes testing effort and design work.',
    question: 'Which devices and browsers must be supported?' },
};

function titleCase(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

export function analyzeDemo(text) {
  const original = text;
  const sentences = splitSentences(text);

  const confirmed = [];
  const seen = new Set();
  const unclear = [];
  const ambiguousFound = new Map();
  const ctx = { platforms: [], features: [], budget: null, deadline: null, audience: null, tech: [] };
  const statedGoals = [];

  for (const raw of sentences) {
    const sentence = raw.replace(GREETING_PREFIX, '').trim();
    if (!sentence || PLEASANTRY.test(sentence)) continue;

    const anchors = findAnchors(sentence);
    for (const a of anchors) {
      if (a.category === 'Platform') ctx.platforms.push(a.label);
      if (a.category === 'Feature') ctx.features.push(a.label);
      if (a.category === 'Budget') ctx.budget = a.label;
      if (a.category === 'Timeline') ctx.deadline = a.label;
      if (a.category === 'Audience') ctx.audience = a.label;
      if (a.category === 'Technology') ctx.tech.push(a.label);
      if (!seen.has(a.label)) {
        seen.add(a.label);
        confirmed.push({ id: uid('c'), label: a.label, category: a.category, evidence: sentence, match: a.match });
      }
    }

    const hits = AMBIGUOUS.filter((x) => x.re.test(sentence));
    for (const h of hits) {
      if (!ambiguousFound.has(h.key)) {
        const m = sentence.match(h.re);
        ambiguousFound.set(h.key, { ...h, id: uid('a'), matched: m ? m[0] : h.term, sentence });
      }
    }

    if (hits.length) {
      unclear.push({
        id: uid('u'),
        statement: sentence,
        why: hits.map((h) => h.why).join(' '),
        needs: hits.map((h) => h.question),
      });
    } else if (anchors.length === 0 && sentence.split(/\s+/).length >= 3) {
      unclear.push({
        id: uid('u'),
        statement: sentence,
        why: 'This sentence does not state a concrete, checkable requirement.',
        needs: ['Ask the client what specifically they mean and how it would be verified.'],
      });
    }

    if (/\b(goals?|objectives?|aim|so that|in order to|increase|reduce|grow)\b/i.test(sentence)) statedGoals.push(sentence);
  }

  // Missing decisions
  const missing = [];
  for (const t of TOPICS) {
    const present = t.present ? t.present(ctx) : t.re.test(text);
    if (!present) missing.push({ id: uid('m'), topic: t.topic, priority: t.priority, reason: t.reason, question: t.question });
  }
  for (const [key, t] of Object.entries(AMBIGUITY_TOPICS)) {
    if (ambiguousFound.has(key)) missing.push({ id: uid('m'), ...t });
  }
  if (ambiguousFound.has('modern') || ambiguousFound.has('good') || ambiguousFound.has('professional')) {
    missing.push({ id: uid('m'), topic: 'Design direction & references', priority: 'Medium',
      reason: 'Style words were used without examples, so design approval is hard to predict.',
      question: 'Can you share 2–3 designs you like and any you dislike?' });
  }
  if (ambiguousFound.has('delegated')) {
    missing.push({ id: uid('m'), topic: 'Items left for us to decide', priority: 'Medium',
      reason: 'The client delegated decisions. They should still approve them before work begins.',
      question: 'Which decisions are you happy to leave to us, and which need your approval?' });
  }
  missing.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);

  // Ambiguity list (for section D)
  const ambiguous = [...ambiguousFound.values()].map((a) => ({
    id: a.id, term: a.term, matched: a.matched, why: a.why, question: a.question, sentence: a.sentence,
  }));

  // Questions
  const questions = [];
  const qSeen = new Set();
  const pushQ = (question, topic) => {
    if (qSeen.has(question)) return;
    qSeen.add(question);
    questions.push({ id: uid('q'), question, topic });
  };
  missing.forEach((m) => pushQ(m.question, m.topic));
  ambiguous.forEach((a) => pushQ(a.question, `"${a.matched}"`));
  questions.splice(12); // keep the list sendable: missing decisions come first, so High priority survives

  // Deliverables
  const deliverables = [];
  const addD = (textStr, status) => deliverables.push({ id: uid('d'), text: textStr, status, done: false });
  [...new Set(ctx.platforms)].forEach((p) => addD(`Working ${p.replace('Platform: ', '')}`, 'confirmed'));
  [...new Set(ctx.features)].forEach((f) => addD(`Implement: ${f.replace('Feature: ', '')}`, 'confirmed'));
  if (!deliverables.length) addD('Written scope sign-off from the client', 'to-confirm');
  addD('Written scope & acceptance criteria approved by client', 'to-confirm');
  addD('Source code and handover notes', 'to-confirm');
  addD('Basic testing before delivery', 'to-confirm');
  addD('Deployment / go-live', 'to-confirm');

  // Brief (every unconfirmed item says To Be Confirmed)
  const bullets = (arr) => arr.map((x) => `• ${x}`).join('\n');
  const platformNames = [...new Set(ctx.platforms.map((p) => p.replace('Platform: ', '')))];
  const featureNames = [...new Set(ctx.features.map((f) => f.replace('Feature: ', '')))];
  const ambTerms = ambiguous.map((a) => `"${a.matched}"`);

  const brief = {
    overview: platformNames.length
      ? `The client has asked for: ${platformNames.join(', ')}.\nPurpose, audience and detailed requirements: ${TBC}.`
      : `${TBC}. The request does not say what should be built.`,
    objectives: statedGoals.length
      ? bullets(statedGoals.map((g) => `Client stated: "${g}"`)) + `\nMeasurable success criteria: ${TBC}.`
      : `${TBC}. No goals or success measures were stated.`,
    scope: confirmed.length ? bullets(confirmed.map((c) => c.label)) : `${TBC}. Nothing in the request is specific enough to confirm.`,
    functional: featureNames.length ? bullets(featureNames) + `\nFull feature list: ${TBC}.` : `${TBC}.`,
    nonFunctional: ambiguous.length
      ? bullets(ambiguous.map((a) => `${a.term}: ${TBC} (client wrote "${a.matched}")`))
      : `${TBC}.`,
    constraints: [
      `Budget: ${ctx.budget ? ctx.budget.replace('Budget: ', '') : TBC}`,
      `Technology: ${ctx.tech.length ? ctx.tech.map((t) => t.replace('Technology: ', '')).join(', ') : TBC}`,
      `Platforms / devices: ${platformNames.length ? platformNames.join(', ') : TBC}`,
    ].map((x) => `• ${x}`).join('\n'),
    deliverables: bullets(deliverables.map((d) => (d.status === 'confirmed' ? d.text : `${d.text} (${TBC})`))),
    timeline: ctx.deadline ? `${ctx.deadline.replace('Timeline: ', '')}\nMilestones: ${TBC}.` : `${TBC}.${ambiguousFound.has('asap') ? ' Client used urgency words but gave no date.' : ''}`,
    acceptance: `${TBC}.${ambTerms.length ? ` Measurable targets are needed for: ${ambTerms.join(', ')}.` : ''}`,
    open: missing.length ? bullets(missing.map((m) => `[${m.priority}] ${m.topic}`)) : 'No open decisions detected.',
  };

  return {
    mode: 'demo',
    original,
    confirmed,
    unclear,
    missing,
    ambiguous,
    questions,
    deliverables,
    brief,
  };
}

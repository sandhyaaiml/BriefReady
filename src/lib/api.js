import { analyzeDemo } from './analyzer.js';

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Backend contract (FastAPI + Pydantic):
 *   POST {baseUrl}/api/analyze   body: { "request": string }
 *   200 -> same shape as analyzeDemo():
 *     { confirmed:[{id,label,category,evidence,match?}],
 *       unclear:[{id,statement,why,needs:[string]}],
 *       missing:[{id,topic,priority:"High|Medium|Low",reason,question}],
 *       ambiguous:[{id,term,matched,why,question}],
 *       questions:[{id,question,topic}],
 *       deliverables:[{id,text,status:"confirmed|to-confirm",done}],
 *       brief:{overview,objectives,scope,functional,nonFunctional,constraints,deliverables,timeline,acceptance,open} }
 *   GET {baseUrl}/health -> 200
 */
export async function analyzeRequest(text, { baseUrl } = {}) {
  if (!baseUrl) {
    await delay(700);
    return analyzeDemo(text);
  }
  const res = await fetch(`${baseUrl.replace(/\/$/, '')}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ request: text }),
  });
  if (!res.ok) throw new Error(`Server returned ${res.status}`);
  const data = await res.json();
  return { ...data, mode: 'backend' };
}

export async function testConnection(baseUrl) {
  const res = await fetch(`${baseUrl.replace(/\/$/, '')}/health`);
  if (!res.ok) throw new Error(`Server returned ${res.status}`);
  return true;
}

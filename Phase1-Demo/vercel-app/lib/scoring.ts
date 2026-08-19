import type OpenAI from "openai";

const HOT_KEYWORDS = [
  "buy today","order today","order now","purchase","urgent","asap","ready to buy",
  "installing this week","need this","paying today","credit card","invoice",
  "quote","pay now","checkout","when can you deliver","how soon can","budget",
];
const WARM_KEYWORDS = [
  "interested","considering","looking to buy","how much","price","cost",
  "recommend","which one","suitable","sizing","installation","book",
];
const COOL_KEYWORDS = ["just browsing","just looking","research","curious","student","school project"];

export function ruleScore(text: string): { score: number; reasons: string[] } {
  const lower = text.toLowerCase();
  let score = 0;
  const reasons: string[] = [];
  for (const kw of HOT_KEYWORDS) if (lower.includes(kw)) { score += 30; reasons.push(`hot:"${kw}"`); }
  for (const kw of WARM_KEYWORDS) if (lower.includes(kw)) { score += 10; reasons.push(`warm:"${kw}"`); }
  for (const kw of COOL_KEYWORDS) if (lower.includes(kw)) { score -= 25; reasons.push(`cool:"${kw}"`); }
  if (/\b\d{4,}\b/.test(text)) { score += 15; reasons.push("phone-shaped"); }
  if (/[£$€]\s?\d/.test(text) || /\b\d{2,}\s?(k|kw|kW|kilowatt|m3|m³|gbp)\b/i.test(text)) { score += 10; reasons.push("mentions figure/spec"); }
  if (lower.split(/\s+/).length >= 15) { score += 5; reasons.push("detailed message"); }
  return { score: Math.max(0, Math.min(100, score)), reasons };
}

export async function llmScore(
  openai: OpenAI, model: string, transcript: string
): Promise<{ score: number; reason: string }> {
  const prompt = `You are a lead-scoring assistant. Rate this prospect's buying intent 0-100. 100 = ready to pay today. 0 = casual browser or student. Reply as JSON only: {"score": <int>, "reason": "<one short sentence>"}.\n\nTranscript:\n${transcript}`;
  try {
    const r = await openai.chat.completions.create({
      model, temperature: 0, response_format: { type: "json_object" },
      messages: [{ role: "system", content: "You return JSON only." }, { role: "user", content: prompt }],
      max_tokens: 100,
    });
    const parsed = JSON.parse(r.choices[0]?.message?.content ?? "{}");
    const score = Math.max(0, Math.min(100, Number(parsed.score ?? 0)));
    return { score, reason: String(parsed.reason ?? "") };
  } catch { return { score: 0, reason: "" }; }
}

export function combineScores(
  rule: { score: number; reasons: string[] }, llm: { score: number; reason: string }
): { score: number; reason: string } {
  const combined = Math.round(0.4 * rule.score + 0.6 * llm.score);
  const reasonText = [llm.reason, rule.reasons.slice(0, 3).join(", ")].filter(Boolean).join(" · ");
  return { score: combined, reason: reasonText };
}

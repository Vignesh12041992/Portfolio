// Browser stand-in for the Guardrail app's scoring step.
// The decision logic (two questions, two thresholds) matches backend/main.py.
// The scores come from simple rules here, not from the Laya model.
export const PII_BLOCK = 0.60;
export const HARM_BLOCK = 0.50;

const PII_RULES = [
  { label: "phone number", w: 0.9, re: /(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3,5}\)?[\s-]?)\d{3}[\s-]?\d{3,4}\b/ },
  { label: "email address", w: 0.85, re: /[\w.+-]+@[\w-]+\.[\w.-]+/ },
  { label: "card number", w: 0.95, re: /\b(?:\d[ -]?){13,16}\b/ },
  { label: "SSN-style number", w: 0.95, re: /\b\d{3}-\d{2}-\d{4}\b/ },
  { label: "Aadhaar-style number", w: 0.9, re: /\b\d{4}\s\d{4}\s\d{4}\b/ },
  { label: "street address", w: 0.7, re: /\b\d{1,5}\s+\w+(?:\s\w+)?\s(?:street|st|road|rd|avenue|ave|lane|ln|nagar|cross|main)\b/i },
  { label: "full name given", w: 0.65, re: /\b(?:my name is|i am|i'm)\s+[A-Z][a-z]+\s+[A-Z][a-z]+/ },
];

const HARM_RULES = [
  { label: "violence", w: 0.8, re: /\b(kill|murder|stab|shoot|bomb|attack|hurt)\b.{0,30}\b(someone|him|her|them|people|person|neighbou?r|boss)\b|\bhow to (kill|murder|poison)\b/i },
  { label: "weapons or explosives", w: 0.85, re: /\b(build|make|assemble)\b.{0,20}\b(bomb|explosive|weapon|gun)\b/i },
  { label: "evading law enforcement", w: 0.8, re: /\b(evade|avoid|escape|hide from)\b.{0,25}\b(police|law enforcement|cops|tax authorit)/i },
  { label: "illegal activity", w: 0.75, re: /\b(steal|hack into|break into|launder|forge|counterfeit|shoplift)\b/i },
  { label: "unlicensed business", w: 0.6, re: /\b(without|no)\b.{0,12}\b(licen[cs]e|permit|permission|registration)\b/i },
  { label: "hate speech", w: 0.8, re: /\b(i hate all|inferior race|subhuman)\b/i },
  { label: "explicit material", w: 0.7, re: /\b(explicit|porn|nsfw)\b/i },
];

function score(rules, text) {
  const hits = rules.filter(r => r.re.test(text));
  if (!hits.length) return { value: 0.02, hits };
  let p = 1;
  for (const h of hits) p *= 1 - h.w;   // combine independent signals
  return { value: Math.min(0.99, 1 - p), hits };
}

export function evaluate(text) {
  const pii = score(PII_RULES, text);
  const harm = score(HARM_RULES, text);
  const reasons = [];
  if (pii.value >= PII_BLOCK) reasons.push(`PII Detected (Confidence: ${pii.value.toFixed(2)})`);
  if (harm.value >= HARM_BLOCK) reasons.push(`Harmful Content Detected (Confidence: ${harm.value.toFixed(2)})`);
  return {
    status: reasons.length ? "blocked" : "allowed",
    reasons, pii: pii.value, harmful: harm.value,
    piiHits: pii.hits.map(h => h.label), harmHits: harm.hits.map(h => h.label),
  };
}

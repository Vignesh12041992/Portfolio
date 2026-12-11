/*
 * Routing logic from Smart Router (MIT), https://github.com/Vignesh12041992/smart-router
 * Copied from commit 3ec2f66: src/config/registry.ts and classifyWithKeywords() in src/services/router.ts.
 * It is the project's offline keyword engine, running here in the browser. Nothing is sent anywhere.
 */

export const ROUTING_TIERS = [
  { key: "micro", fallbackKeywords: ["phi", "gemma", "llama3.2:1b"],
    hintWords: ["hi", "hello", "hey", "thanks", "thank", "how are you", "joke", "good morning", "bye"] },
  { key: "coder", fallbackKeywords: ["coder", "code", "qwen"],
    hintWords: ["code", "function", "script", "bug", "debug", "error", "python", "javascript", "typescript", "java",
      "rust", "golang", "sql", "api", "class", "compile", "regex", "refactor", "unit test", "npm", "git"] },
  { key: "reasoner", fallbackKeywords: ["deepseek-r1", "reasoning", "r1"],
    hintWords: ["prove", "proof", "math", "equation", "calculate", "logic", "puzzle", "reason", "step by step",
      "theorem", "probability", "derive", "optimize", "algorithm", "complexity"] },
  { key: "general", fallbackKeywords: ["llama3", "mistral", "latest"],
    hintWords: ["write", "essay", "summarize", "summary", "explain", "describe", "email", "article", "story", "report"] }
];

export const DEFAULT_MODELS = ["phi:latest", "qwen2.5-coder:7b", "deepseek-r1:8b", "llama3:latest"];

export const DEFAULT_CLAUDE_MODELS = {
  micro: "claude-haiku-4-5",
  coder: "claude-sonnet-5-5",
  reasoner: "claude-opus-5-5",
  general: "claude-sonnet-5-5"
};

/** Claude Code adds hidden context inside <system-reminder> tags. It is not part of the prompt. */
export const stripReminders = s => s.replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, "").trim();

/** Same decision as classifyWithKeywords() in the project, plus the words that matched, for display. */
export function classify(prompt) {
  const text = ` ${prompt.toLowerCase().replace(/[^a-z0-9+#.\s]/g, " ").replace(/\s+/g, " ")} `;
  const counts = ROUTING_TIERS.map(t => {
    const matched = t.hintWords.filter(w => text.includes(` ${w} `) || text.includes(` ${w}s `));
    return { key: t.key, hits: matched.length, matched };
  });

  const words = prompt.trim().split(/\s+/).length;
  const total = counts.reduce((sum, c) => sum + c.hits, 0);
  let best = counts.reduce((a, b) => (b.hits > a.hits ? b : a));
  let fallback = null;
  if (best.hits === 0) {
    fallback = words <= 6 ? "short prompt, no hint words" : "longer prompt, no hint words";
    best = { key: words <= 6 ? "micro" : "general", hits: 0, matched: [] };
  }

  const conf = total === 0 ? 0.5 : 0.5 + 0.5 * (best.hits / total);
  const base = { micro: 0.3, general: 1.0, coder: 1.4, reasoner: 2.0 }[best.key];
  const lengthBoost = Math.min(1, words / 150);
  const score = Math.min(3, base + lengthBoost);

  return { tier: best.key, score, conf, counts, matched: best.matched, fallback, words };
}

/** Picks the best model from a list of installed Ollama models, as IntelligentRouter.matchModel() does. */
export function matchModel(tierKey, models = DEFAULT_MODELS) {
  const tier = ROUTING_TIERS.find(t => t.key === tierKey);
  for (const kw of tier?.fallbackKeywords ?? []) {
    const found = models.find(m => m.toLowerCase().includes(kw.toLowerCase()));
    if (found) return found;
  }
  return models[0];
}

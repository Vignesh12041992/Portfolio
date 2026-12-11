import { classify, matchModel, DEFAULT_CLAUDE_MODELS, stripReminders, ROUTING_TIERS } from "/smart-router/engine.js";

const $ = id => document.getElementById(id);
const input = $("prompt"), out = $("out");
const session = [];
let timer;

const NAMES = { micro: "micro", coder: "coder", reasoner: "reasoner", general: "general" };
const MEANING = {
  micro: "Greetings and very short messages.",
  coder: "Code, bugs and scripts.",
  reasoner: "Proofs, math and step-by-step logic.",
  general: "Writing, summaries and everything else."
};

function render(prompt, remember) {
  const cleaned = stripReminders(prompt);
  if (!cleaned) { out.hidden = true; return; }
  const r = classify(cleaned);

  const tier = $("tier");
  tier.textContent = NAMES[r.tier];
  tier.dataset.tier = r.tier;
  $("claude").textContent = DEFAULT_CLAUDE_MODELS[r.tier];
  $("ollama").textContent = matchModel(r.tier);

  $("scoreNum").textContent = r.score.toFixed(2);
  $("scoreBar").style.width = (r.score / 3 * 100) + "%";
  $("confNum").textContent = (r.conf * 100).toFixed(1) + "%";
  $("confBar").style.width = (r.conf * 100) + "%";

  const why = $("why");
  if (r.matched.length) {
    why.textContent = `Matched ${r.matched.map(w => `"${w}"`).join(", ")}. ${MEANING[r.tier]}`;
  } else {
    why.textContent = `No hint words matched. ${r.words <= 6 ? "Six words or fewer goes to micro." : "More than six words goes to general."}`;
  }

  const list = $("counts"); list.replaceChildren();
  for (const c of r.counts) {
    const li = document.createElement("li");
    if (c.key === r.tier && c.hits > 0) li.className = "win";
    const name = document.createElement("span"); name.textContent = c.key;
    const bar = document.createElement("i"); bar.style.setProperty("--w", Math.min(100, c.hits * 25) + "%");
    const n = document.createElement("b"); n.textContent = c.hits + (c.hits === 1 ? " match" : " matches");
    li.append(name, bar, n); list.append(li);
  }

  const note = $("note");
  const hidden = (prompt.match(/<system-reminder>/g) || []).length;
  note.hidden = !hidden;
  if (hidden) note.textContent = `Ignored ${hidden} hidden context block${hidden > 1 ? "s" : ""}. Like the real proxy, it judges only what you typed.`;

  out.hidden = false;
  if (remember) { session.push({ prompt: cleaned, tier: r.tier, model: DEFAULT_CLAUDE_MODELS[r.tier] }); drawLog(); }
}

function drawLog() {
  const log = $("log"); log.replaceChildren();
  session.slice(-8).forEach(s => {
    const li = document.createElement("li");
    const chip = document.createElement("span"); chip.className = "tier-chip sm"; chip.dataset.tier = s.tier; chip.textContent = s.tier;
    const p = document.createElement("span"); p.className = "lp"; p.textContent = s.prompt.length > 90 ? s.prompt.slice(0, 90) + "…" : s.prompt;
    const m = document.createElement("span"); m.className = "lm"; m.textContent = s.model;
    li.append(chip, p, m); log.append(li);
  });
  $("empty").hidden = session.length > 0;
  $("clear").hidden = session.length === 0;
}

input.addEventListener("input", () => {
  clearTimeout(timer);
  timer = setTimeout(() => render(input.value, false), 120);
});
input.addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.shiftKey && input.value.trim()) { e.preventDefault(); clearTimeout(timer); render(input.value, true); }
});
document.querySelectorAll(".examples button").forEach(b => b.addEventListener("click", () => {
  input.value = b.dataset.p; render(input.value, true); input.focus();
}));
$("clear").addEventListener("click", () => { session.length = 0; drawLog(); });
$("copy").addEventListener("click", async e => {
  try { await navigator.clipboard.writeText($("cmd").textContent); e.target.textContent = "Copied"; }
  catch { e.target.textContent = "Select and copy the text above"; }
  setTimeout(() => (e.target.textContent = "Copy commands"), 2200);
});
$("y").textContent = new Date().getFullYear();
input.value = "fix this typescript bug in my api function";
render(input.value, false);
drawLog();

import { evaluate, PII_BLOCK, HARM_BLOCK } from "/guardrail/engine.js";
const $ = id => document.getElementById(id);
const input = $("prompt"), out = $("out");
const session = [];
let timer;

function render(text, remember) {
  const t = text.trim();
  if (!t) { out.hidden = true; return; }
  const r = evaluate(t);
  const blocked = r.status === "blocked";
  out.dataset.status = r.status;
  $("status").textContent = blocked ? "Blocked" : "Allowed";
  $("statusNote").textContent = blocked
    ? r.reasons.join(". ") + "."
    : "Both scores are under their limits, so the real app would pass this prompt to the local LLM.";
  $("pii").textContent = r.pii.toFixed(2);
  $("harm").textContent = r.harmful.toFixed(2);
  $("piiBar").style.width = r.pii * 100 + "%";
  $("harmBar").style.width = r.harmful * 100 + "%";
  $("piiBar").dataset.over = r.pii >= PII_BLOCK;
  $("harmBar").dataset.over = r.harmful >= HARM_BLOCK;
  const sig = [...r.piiHits.map(h => "personal data: " + h), ...r.harmHits.map(h => "harmful: " + h)];
  $("signals").textContent = sig.length ? "Rules that fired: " + sig.join(", ") + "." : "No rules fired.";
  out.hidden = false;
  if (remember) { session.push({ t, status: r.status, pii: r.pii, harm: r.harmful }); drawLog(); }
}

function drawLog() {
  const log = $("log"); log.replaceChildren();
  session.slice(-8).forEach(s => {
    const li = document.createElement("li");
    const chip = document.createElement("span"); chip.className = "tier-chip sm"; chip.dataset.tier = s.status === "blocked" ? "coder" : "general"; chip.textContent = s.status;
    const p = document.createElement("span"); p.className = "lp"; p.textContent = s.t.length > 90 ? s.t.slice(0, 90) + "…" : s.t;
    const m = document.createElement("span"); m.className = "lm"; m.textContent = `PII ${s.pii.toFixed(2)} · harm ${s.harm.toFixed(2)}`;
    li.append(chip, p, m); log.append(li);
  });
  $("empty").hidden = session.length > 0;
  $("clear").hidden = !session.length;
}

input.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(() => render(input.value, false), 200); });
$("check").addEventListener("click", () => render(input.value, true));
document.querySelectorAll(".examples button").forEach(b => b.addEventListener("click", () => { input.value = b.dataset.p; render(b.dataset.p, true); }));
$("clear").addEventListener("click", () => { session.length = 0; drawLog(); });
$("copy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText($("cmd").textContent); $("copy").textContent = "Copied"; setTimeout(() => $("copy").textContent = "Copy commands", 1500); } catch {}
});
drawLog();

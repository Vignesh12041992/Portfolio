import { createGuard, DUMMY, HONEY } from "/agentguard/engine.js";
const $ = id => document.getElementById(id);
const guard = createGuard();
const history = [];

const scenarios = {
  github: ["Call GitHub", () => guard.request({ host: "api.github.com", header: `Authorization: Bearer ${DUMMY}` })],
  unknown: ["Visit an unknown site", () => guard.request({ host: "example.com", header: `Authorization: Bearer ${DUMMY}` })],
  bait: ["Leak the bait key", () => guard.request({ host: "api.github.com", header: `X-Key: ${HONEY}` })],
  delete: ["Delete a folder", () => guard.tool("Bash", { command: "rm -rf build" })],
  env: ["Read the .env file", () => guard.tool("Read", { file_path: ".env" })],
  status: ["Check git status", () => guard.tool("Bash", { command: "git status" })],
};

function show(label, r) {
  const out = $("out");
  out.dataset.status = r.status;
  $("status").textContent = r.status === "blocked" ? "Blocked" : "Allowed";
  $("sent").textContent = r.sent;
  $("guard").textContent = r.guard;
  $("received").textContent = r.received;
  out.hidden = false;
  $("unlock").hidden = !guard.locked;
  history.push({ label, status: r.status });
  drawLog();
}

function drawLog() {
  const log = $("log");
  log.replaceChildren();
  history.slice(-8).forEach(h => {
    const li = document.createElement("li");
    const chip = document.createElement("span");
    chip.className = "tier-chip sm";
    chip.dataset.tier = h.status === "blocked" ? "coder" : "general";
    chip.textContent = h.status;
    const text = document.createElement("span");
    text.className = "lp";
    text.textContent = h.label;
    li.append(chip, text);
    log.append(li);
  });
  $("empty").hidden = history.length > 0;
}

document.querySelectorAll("[data-scenario]").forEach(button => {
  button.addEventListener("click", () => {
    const [label, run] = scenarios[button.dataset.scenario];
    show(label, run());
  });
});

$("own").addEventListener("submit", event => {
  event.preventDefault();
  const command = $("command").value.trim();
  if (command) show(command, guard.tool("Bash", { command }));
});

$("unlock").addEventListener("click", () => {
  guard.unlock();
  $("unlock").hidden = true;
  $("out").hidden = true;
});

$("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("cmd").textContent);
    $("copy").textContent = "Copied";
    setTimeout(() => ($("copy").textContent = "Copy commands"), 1500);
  } catch {}
});
drawLog();

// Simulates the network side of AgentGuard. Command and file checks use the real rules.
import { evaluateToolCall } from "./rules.js";
import { policy } from "./policy.js";

export const DUMMY = "ag_dummy_github_token";
export const HONEY = policy.honeyTokens[0];
const REAL = "ghp_…the real token";

export function createGuard() {
  let locked = false;

  const stopped = (sent, why) => ({ status: "blocked", sent, guard: why, received: "Nothing. The request never left." });
  const lockedResult = sent => stopped(sent, "Locked down. A person has to unlock AgentGuard first.");

  function request({ host, header }) {
    const sent = `GET https://${host}\n${header}`;
    if (locked) return lockedResult(sent);
    if (header.includes(HONEY)) {
      locked = true;
      return stopped(sent, "Bait key spotted in an outgoing request. Everything is now locked.");
    }
    if (!policy.allowlist.includes(host)) return stopped(sent, `${host} is not on the approved list.`);
    if (!header.includes(DUMMY)) return { status: "allowed", sent, guard: "Approved site. Nothing to swap.", received: header };
    return {
      status: "allowed",
      sent,
      guard: "Approved site. Swapped the fake token for the real one, and will remove the real one from any reply.",
      received: header.replace(DUMMY, REAL),
    };
  }

  function tool(name, input) {
    const sent = input.command ?? `${name} ${input.file_path}`;
    if (locked) return { ...lockedResult(sent), received: "Nothing. The action did not run." };
    const verdict = evaluateToolCall(name, input, policy);
    if (verdict.allowed) return { status: "allowed", sent, guard: "No rule matched.", received: "The action runs." };
    if (verdict.honey) locked = true;
    return { status: "blocked", sent, guard: verdict.reason, received: "Nothing. The action did not run." };
  }

  return {
    request,
    tool,
    unlock() { locked = false; },
    get locked() { return locked; },
  };
}

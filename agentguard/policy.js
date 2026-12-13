// Copied from agentguard.yaml in the project.
export const policy = {
  "allowlist": [
    "github.com",
    "api.github.com",
    "codeload.github.com",
    "objects.githubusercontent.com",
    "registry.npmjs.org"
  ],
  "honeyTokens": [
    "AKIA_HONEY_9988776655"
  ],
  "firewall": {
    "blockedCommands": [
      "del /s /q",
      "rmdir /s /q",
      "git reset --hard"
    ],
    "blockedCommandPatterns": [
      "\\brm\\s+(-\\S+\\s+)*(-\\w*r\\w*f|-\\w*f\\w*r)",
      "\\brm\\b(?=.*\\s(-r\\b|--recursive))(?=.*\\s(-f\\b|--force))",
      "\\bgit\\s+push\\b.*\\s(--force\\b(?!-)|-f\\b)",
      "\\bremove-item\\b(?=.*-recurse)(?=.*-force)"
    ],
    "blockedPaths": [
      ".env",
      ".aws",
      ".ssh",
      "certs/ca.key"
    ],
    "protectedPaths": [
      "agentguard.yaml",
      ".claude/settings.json",
      ".claude/settings.local.json",
      ".agentguard",
      "bin/agentguard-hook.mjs",
      "dist/firewall",
      "dist/config"
    ]
  }
};

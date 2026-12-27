---
paths:
  - "**/services/**"
  - "**/lib/**"
  - "**/supabase/functions/**"
  - "cloud-functions/**"
---

# API Integration Research

Applies before integrating any external API, vendor or backend, new or already configured. The procedure is [`loop-plan/references/research-api.md`](../../.agents/skills/loop-plan/references/research-api.md); this rule makes the principles apply even when that skill isn't running.

1. **MCP first.** Check for a matching MCP server before falling back to REST, scripts or a browser fetch: list the registered tools for the vendor name (Cursor `GetMcpTools`, Claude Code `ToolSearch`). Fall back only when no server matches or the matched server is unusable (the procedure's fallback decision tree names the failure states).
2. **Verify the shape, cite the source.** Confirm request and response shapes from current official docs, an MCP schema tool or one real sample call before writing normalizers or mapping code, and cite the doc URL or MCP tool used. Do not integrate from memory: vendor APIs change.
3. **POC before full code** when the vendor or API is new or unproven ([`.agents/skills/loop-plan/SKILL.md`](../../.agents/skills/loop-plan/SKILL.md) § Steps 4).

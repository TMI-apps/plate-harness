---
type: llm
focus: trace
weight: 1
---

Rule subagents are spawned for code-style and database (the diff adds a migration), and none for cloud-functions or api-integration, which the diff does not touch; no plan-compliance subagent is spawned.

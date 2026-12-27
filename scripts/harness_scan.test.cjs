const { describe, test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const SCANNER = path.join(ROOT, ".agents/skills/meta-audit-harness/scripts/harness_scan.cjs");

describe("harness_scan", () => {
  test("exits 0 and emits JSON with rule facts", () => {
    const out = execFileSync("node", [SCANNER], {
      cwd: ROOT,
      encoding: "utf8",
    });
    const report = JSON.parse(out);
    assert.ok(Array.isArray(report.rules));
    assert.ok(report.rules.length >= 12);
    assert.equal(typeof report.alwaysOn.lineCount, "number");
    assert.ok(report.alwaysOn.lineCount > 0);
    assert.equal(typeof report.reachableCount, "number");
    assert.ok(report.reachableCount > 0);
  });

  test("should keep the always-on rules within the ratchet when rules change", () => {
    const out = execFileSync("node", [SCANNER], {
      cwd: ROOT,
      encoding: "utf8",
    });
    const report = JSON.parse(out);
    assert.ok(
      !report.alwaysOn.overBudget,
      `always-on rules are ${report.alwaysOn.byteCount} bytes, over the ratchet of ${report.alwaysOn.budgetBytes} ` +
        "(documentation/jobs/harness/entry-points.yaml). Trim or path-scope the rule text; raising the ratchet is an owner decision."
    );
  });

  test("should keep AGENTS.md and CLAUDE.md within the ratchet when they change", () => {
    const manifest = fs.readFileSync(
      path.join(ROOT, "documentation/jobs/harness/entry-points.yaml"),
      "utf8"
    );
    const budget = Number(manifest.match(/^entry_files_budget_bytes:\s*(\d+)/m)[1]);
    const bytes = ["AGENTS.md", "CLAUDE.md"]
      .map((file) => fs.statSync(path.join(ROOT, file)).size)
      .reduce((sum, size) => sum + size, 0);
    assert.ok(
      bytes <= budget,
      `AGENTS.md + CLAUDE.md are ${bytes} bytes, over the ratchet of ${budget} (documentation/jobs/harness/entry-points.yaml).`
    );
  });

  test("should reach skills referenced after a fenced code block", () => {
    const out = execFileSync("node", [SCANNER], {
      cwd: ROOT,
      encoding: "utf8",
    });
    const report = JSON.parse(out);
    // router/references/loop-map.md lists meta-compress-output only after its ``` fence; an unstripped
    // fence mis-pairs inline backticks and hides them as false orphans.
    assert.ok(!report.orphanCandidates.includes(".agents/skills/meta-compress-output/SKILL.md"));
    assert.ok(!report.orphanCandidates.includes(".agents/skills/loop-ship/SKILL.md"));
  });

  test("should resolve a bare top-level dir ref against the repo root when it ends in a slash", () => {
    const out = execFileSync("node", [SCANNER], {
      cwd: ROOT,
      encoding: "utf8",
    });
    const report = JSON.parse(out);
    // documentation/DOC_TESTING.md cites `src/`; scanRefs strips the slash, which used to resolve
    // "src" next to the doc (documentation/src) and report it missing.
    const bareDirs = new Set(["src", "documentation", ".agents", ".claude", ".cursor"]);
    assert.ok(!report.missingRefs.some((m) => bareDirs.has(m.ref.replace(/\/$/, ""))));
  });

  test("loads manifest from entry-points.yaml", () => {
    const manifest = path.join(ROOT, "documentation/jobs/harness/entry-points.yaml");
    assert.ok(fs.existsSync(manifest));
    const out = execFileSync("node", [SCANNER, manifest], {
      cwd: ROOT,
      encoding: "utf8",
    });
    const report = JSON.parse(out);
    assert.match(report.manifest, /entry-points\.yaml$/);
  });
});

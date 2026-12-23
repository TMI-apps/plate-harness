const { describe, test } = require("node:test");
const assert = require("node:assert/strict");
const { pickCoveringRun, parseArgs } = require("./ci-wait.cjs");

/** Runs newest first, as `gh run list` returns them. */
const runs = [
  { databaseId: 5, headSha: "e", status: "in_progress", conclusion: "", displayTitle: "lap E" },
  { databaseId: 4, headSha: "d", status: "completed", conclusion: "success", displayTitle: "lap D" },
  { databaseId: 3, headSha: "c", status: "completed", conclusion: "cancelled", displayTitle: "lap C" },
  { databaseId: 2, headSha: "b", status: "completed", conclusion: "success", displayTitle: "lap B" },
];

describe("ci-wait pickCoveringRun", () => {
  test("should ignore a cancelled run when it contains the commit", () => {
    const picked = pickCoveringRun(runs, (head) => ["c", "d", "e"].includes(head));
    assert.equal(picked.run.databaseId, 4);
  });

  test("should ignore a green run when it does not contain the commit", () => {
    const picked = pickCoveringRun(runs, (head) => ["c", "e"].includes(head));
    assert.equal(picked, null);
  });

  test("should pick the first covering success when several runs contain the commit", () => {
    const picked = pickCoveringRun(runs, () => true);
    assert.equal(picked.verdict, "success");
    assert.equal(picked.run.databaseId, 2);
  });

  test("should fail when the first covering run failed", () => {
    const withFailure = [
      runs[1],
      { databaseId: 3, headSha: "c", status: "completed", conclusion: "failure", displayTitle: "lap C" },
    ];
    const picked = pickCoveringRun(withFailure, () => true);
    assert.equal(picked.verdict, "failure");
    assert.equal(picked.run.databaseId, 3);
  });

  test("should wait when the only covering run is still in progress", () => {
    assert.equal(pickCoveringRun(runs, (head) => head === "e"), null);
  });
});

describe("ci-wait parseArgs", () => {
  test("should apply defaults when only a sha is given", () => {
    assert.deepEqual(parseArgs(["abc"]), { sha: "abc", branch: "develop", workflow: "ci.yml", timeoutMin: 40, intervalSec: 60 });
  });

  test("should read flags when they are given", () => {
    const opts = parseArgs(["abc", "--timeout-min", "5", "--branch", "main"]);
    assert.equal(opts.timeoutMin, 5);
    assert.equal(opts.branch, "main");
  });
});

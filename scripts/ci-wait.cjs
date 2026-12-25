#!/usr/bin/env node
/**
 * Waits for the first finished, non-cancelled CI run on a branch whose head contains a commit.
 * Model B forks push laps straight to `develop`, and ci.yml cancels a running push run when the
 * next push lands (concurrency: cancel-in-progress). A cancelled run says nothing about a commit;
 * the next run that contains it does. Mode rules: .claude/rules/git-workflow.md § Mode behavior
 * table → CI watcher (ci-wait D1).
 *
 * Usage:
 *   node scripts/ci-wait.cjs <sha> [--branch develop] [--workflow ci.yml] [--timeout-min 40] [--interval-sec 60]
 *   exit 0 → a covering run succeeded · exit 1 → a covering run failed · exit 2 → timed out
 */

const { execFileSync } = require("child_process");

const DEFAULTS = { branch: "develop", workflow: "ci.yml", timeoutMin: 40, intervalSec: 60 };
const RUN_FIELDS = "databaseId,headSha,status,conclusion,displayTitle";

/**
 * Picks the run that settles `sha`: the oldest completed, non-cancelled run whose head contains it.
 * `gh run list` returns newest first, so this walks the list from the end.
 * @param {Array<{databaseId: number, headSha: string, status: string, conclusion: string, displayTitle: string}>} runs
 * @param {(headSha: string) => boolean} contains whether a run head contains the commit
 * @returns {{verdict: "success" | "failure", run: object} | null} null while nothing settles it yet
 */
function pickCoveringRun(runs, contains) {
  for (const run of [...runs].reverse()) {
    if (run.status !== "completed") continue;
    if (run.conclusion === "cancelled" || run.conclusion === "skipped") continue;
    if (!contains(run.headSha)) continue;
    return { verdict: run.conclusion === "success" ? "success" : "failure", run };
  }
  return null;
}

/**
 * @param {string[]} argv
 * @returns {{sha: string | undefined, branch: string, workflow: string, timeoutMin: number, intervalSec: number}}
 */
function parseArgs(argv) {
  const opts = { ...DEFAULTS, sha: undefined };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--branch") opts.branch = argv[++i];
    else if (arg === "--workflow") opts.workflow = argv[++i];
    else if (arg === "--timeout-min") opts.timeoutMin = Number(argv[++i]);
    else if (arg === "--interval-sec") opts.intervalSec = Number(argv[++i]);
    else if (!opts.sha) opts.sha = arg;
  }
  return opts;
}

/**
 * @param {string} cmd
 * @param {string[]} args
 * @returns {string}
 */
function run(cmd, args) {
  return execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
}

/**
 * @param {string} sha
 * @param {string} headSha
 * @returns {boolean}
 */
function isAncestor(sha, headSha) {
  try {
    run("git", ["merge-base", "--is-ancestor", sha, headSha]);
    return true;
  } catch {
    return false;
  }
}

/**
 * @param {{databaseId: number, headSha: string}} failed
 * @param {string} sha
 */
function printFailure(failed, sha) {
  try {
    const { jobs } = JSON.parse(run("gh", ["run", "view", String(failed.databaseId), "--json", "jobs"]));
    for (const job of jobs.filter((j) => j.conclusion === "failure")) {
      const steps = (job.steps || []).filter((s) => s.conclusion === "failure").map((s) => s.name);
      console.log(`  failed job: ${job.name}${steps.length ? ` (steps: ${steps.join(", ")})` : ""}`);
    }
  } catch (err) {
    console.log(`  could not read jobs: ${err.message}`);
  }
  console.log(`Commits from ${sha.slice(0, 9)} to the run head (whose lap broke it):`);
  const log = run("git", ["log", "--format=  %h %s", `${sha}~1..${failed.headSha}`]).trim();
  console.log(log || "  (none)");
}

/**
 * @param {number} ms
 * @returns {void}
 */
function sleep(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

/**
 * @param {string[]} argv
 * @returns {number} exit code
 */
function runCli(argv) {
  const opts = parseArgs(argv);
  if (!opts.sha) {
    console.error("usage: pnpm ci:wait <sha> [--branch develop] [--workflow ci.yml] [--timeout-min 40] [--interval-sec 60]");
    return 2;
  }
  const sha = run("git", ["rev-parse", opts.sha]).trim();
  const deadline = Date.now() + opts.timeoutMin * 60_000;
  console.log(`ci-wait: waiting for a finished run on ${opts.branch} that contains ${sha.slice(0, 9)}`);
  for (;;) {
    run("git", ["fetch", "--quiet", "origin", opts.branch]);
    const runs = JSON.parse(
      run("gh", ["run", "list", "--branch", opts.branch, "--workflow", opts.workflow, "--json", RUN_FIELDS, "--limit", "30"]),
    );
    const picked = pickCoveringRun(runs, (head) => isAncestor(sha, head));
    if (picked) {
      const { databaseId, headSha, displayTitle } = picked.run;
      console.log(`ci-wait: ${picked.verdict} — run ${databaseId}, head ${headSha.slice(0, 9)}, "${displayTitle}"`);
      if (picked.verdict === "success") return 0;
      printFailure(picked.run, sha);
      return 1;
    }
    if (Date.now() + opts.intervalSec * 1000 > deadline) {
      console.log(`ci-wait: timed out after ${opts.timeoutMin} min`);
      return 2;
    }
    sleep(opts.intervalSec * 1000);
  }
}

if (require.main === module) {
  process.exit(runCli(process.argv.slice(2)));
}

module.exports = { pickCoveringRun, parseArgs, runCli };

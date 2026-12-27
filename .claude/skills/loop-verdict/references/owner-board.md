# Owner board

One standing private artifact per repo, titled `Owner board · <repo>`, that holds everything the owner owes: **decisions**, **jobs** only the owner can do, and **tests** (every PR at Stop 2), from any session, plain lap or [`loop-orchestrate`](../../loop-orchestrate/SKILL.md) run, away switch on or off (standing-board D1, owner-board D1). Chat carries status only: an ask on the board is never repeated in chat.

**Surface.** Only where the host publishes artifacts (Claude app, claude.ai/code). Elsewhere (Cursor, a terminal) decisions use the question tool, jobs and Stop 2 stay in chat in the [`loop-verdict`](../SKILL.md) format. An answer, verdict or "done" typed in chat always counts, on either surface: finish the card with `outcome: "answered in chat: <label>"`.

## Cards

| `kind` | Tab | Used for | Owner answers with |
|---|---|---|---|
| absent (PR card) | Tests | Stop 2: a green PR with its preview | ✓ / ✗ and a note per step, then **Pass / Change / Drop** |
| `decision` | Decisions | every owner decision: Stop 1 scoping and backlog order, true ties, each stop-list item ([`agent-behavior` rule § When to ask](../../../../.claude/rules/agent-behavior.md)), protected-file consent (yes / no), the lessons gate; a visual decision (§ Visual decisions) | one option, plus an optional note |
| `job` | Decisions | something only the owner can do: set a key, change a setting, grant access | **Done**, or a message when stuck |

**Writing a decision card** (content rules: [`asking.md`](../../loop-refine/references/asking.md)):

- `title` states the decision to make, as a question ("May guests also export CSV?"), never a topic name.
- `context`, in plain words for someone who hasn't followed the thread: what happened, who notices what, why it is the owner's call. No code term left unexplained.
- `options`: 2–4, each `{label, description}` where the description says what changes for users; recommended first, with `recommended: true` on it.
- **Directions card** (how to solve an open problem): same card, built per [`directions-card.md`](../../spec-ideate-directions/references/directions-card.md). Its options go floor first with no `recommended` flag, the agent's pick sits in `recommendation` (shown folded shut under the options), and "None fits" and "Explore first" close the list. A page copied before `recommendation` existed leaves the fold out; the card still works.

**Writing a job card:** `title` names the end state ("Add the Resend API key"); `why` in one line; `steps: [{do, link, value, expect}]`, numbered on the page: the exact link built from the ids you know (project ref, account id, Worker name), the value to enter, what they should see. Never invent a path; when unsure a deep link exists, give the project's dashboard URL and name the page ([`onboarding.md`](../../loop-backlog/references/onboarding.md) § Core behavior). Never a secret's value: the owner pastes it on the vendor's page.

After writing a card, carry on with other work; never wait in chat. A lap that can't go on without the answer parks (`agent-behavior` § When to ask, away switch).

## Records

The board is one fixed page ([`owner-board-page.md`](owner-board-page.md)) over the artifact's shared database (`db` capability), read and written with the `ArtifactData` tool. One writer per record, so sessions never overwrite each other (standing-board D2):

| Record | Writer | Holds |
|---|---|---|
| `cards/<id>` | the session that acts on its answer: the lap's own session, or the orchestrator for its threads | one card |
| `entries/<id>` | the page | one owner verdict, answer, done or message |
| `board/summary` | the orchestrator or away stretch that finished | the run summary |

Card ids: `<lap>` for a PR card; `<lap>--<what>` for a decision or job (`csv-export--guest-access`, `csv-export--consent-rule`); a decision with no lap yet uses `backlog--<what>`. Every card carries `id`, `lap` and `round`.

```json
{
  "id": "csv-export",
  "lap": "csv-export",
  "round": 2,
  "title": "Export tasks as CSV",
  "pr": "https://github.com/<owner>/<repo>/pull/42",
  "preview": "https://<preview-host>/",
  "state": "ready",
  "steps": [{ "try": "Open Tasks, tap Export", "see": "a CSV downloads with every task" }],
  "uncovered": "Large backlogs (over 1,000 tasks) not tried",
  "picked": "",
  "replies": [{ "text": "New preview with due dates.", "at": "2026-11-23T10:00:00Z" }],
  "handled": ["e-1732350000000-a1b2"],
  "at": "2026-11-23T10:00:00Z"
}
```

```json
{ "id": "csv-export--guest-access", "lap": "csv-export", "round": 1, "kind": "decision", "state": "ready",
  "title": "May guests also export their tasks as CSV?",
  "context": "Export works for signed-in users. Guests keep tasks only on their device, so …",
  "options": [{ "label": "Signed-in only", "description": "Guests see no Export button", "recommended": true },
              { "label": "Guests too", "description": "Guests can download what is on their device" }],
  "replies": [], "handled": [], "at": "…" }
```

- `state`: `ready` (waiting on the owner) · `changing` while a Change is being built · `merging` after a Pass · `done` (then `outcome`: `merged`, `dropped`, `answered: <label>`, `done`, `answered in chat: <label>` or `moot: <one line>`, and `watch` when merged without a test). The page hides done cards.
- `round` goes up with every new preview, question or step list. An entry for an older round is stale.
- `entries/<id>`: `{card, lap, round, kind, at}` plus, by `kind`: `verdict` (`verdict`: `pass` · `change` · `drop`; `text`; `results`: the step ticks), `answer` (`answer`: the option's label or a visual pick's summary; `choice` for a visual pick; `text`), `done` (`text`) or `message` (`text`).
- `board/summary`: `{run, at, built, toTest: [titles], questions: [titles], merged: [{title, pr, watch}]}`.
- **Doorbell.** A database write wakes no session, but a comment sent to Claude wakes every session watching the board. With each entry the page sends one comment on that card (`comments.sendToClaude`) carrying the card, kind, round, entry `id` and note (test-board D10).

## Steps (any session with a card)

1. **Find** the board: `Artifact` list, title `Owner board · <repo>` (the GitHub repo name); the URL is not stored in the repo (owner-board D2). None: copy the page from [`owner-board-page.md`](owner-board-page.md) with the shell command there into `<scratchpad>/owner-board/index.html`, set its `<title>` to that title, and publish it once with `capabilities: {db: {}, comments: {}, downloads: true}` and icon `checklist`. List again; if two exist, use the older. The creating session offers once to pin it to the sidebar. The page is never published again, only data is written.
2. **Watch** it while you have an open card: `ArtifactComments` `watch` with its `url`; stop when your last card is done.
3. **Write a card** with `ArtifactData` `set` on `cards/<id>` (`if_version` once it exists). A new preview, question or step list raises `round`, replaces the content and sets `state: "ready"`. When the facts behind an open card change, `update` it in place (a new round if the options change). A card made moot is finished with `outcome: "moot: <why>"`. Under `loop-orchestrate`, threads send their asks to the orchestrator, which writes the cards.
4. **Read answers at the start of every turn or wake-up**, doorbell or not, while you have open cards: `ArtifactData` `query` on `entries` with `card` in your open card ids. A doorbell for someone else's card: end the turn. For each entry whose `id` isn't in its card's `handled`:
   - **Verdict for the current round:** act as in chat (`loop-verdict` steps 3–5; under `loop-orchestrate`, its step 4). A Change, or a ✗ on any step, becomes a fix round on the same PR or a backlog task.
   - **Verdict or answer for an older round:** don't act; reply that it was for an earlier version.
   - **Answer:** on a visual card, check `choice` first (§ Visual decisions); an invalid one gets a reply asking again. Otherwise act as on the same answer in chat, and log it in the lap's `DECISIONS.md` with the board URL.
   - **Done** on a job: verify the end state the card names; on success finish the card, otherwise reply with what you saw and keep it open.
   - **Message:** answer with a reply, relaying to the thread when only it can answer.
   Then one `update` of the card: `state`, a one-line reply, the `id`s added to `handled`. Reply to the doorbell thread in one line and resolve it.
5. **Finish the card** on merge, drop, answer or done: `state: "done"` with `outcome`, and delete its handled `entries`.
6. **Summarize** (orchestrator run or away stretch, when nothing is left to build): `set` `board/summary`.

## Open line

A turn that owes the owner anything ends in chat with one line, counted over `cards` with `state: "ready"`: decision and job cards are decisions, PR cards are tests:

```text
Open: <X> decisions, <Y> tests · <board url>
```

A finished orchestrator run or away stretch puts `Run finished · Merged: <n> · ` in front (afk-board D3). Nothing else about an open card goes to chat.

## Export

The Tests tab has **Export open tests (.md)** (`downloads` capability). The file starts with `Run each test; report per test passed/failed with what you saw.`, then per open PR card its title, preview link and numbered steps with what to see, so the owner can hand it to a browser agent. The results come back like any answer: the owner ticks them on the board or pastes the report in chat.

## Visual decisions

For a decision whose options differ in how something looks or is laid out ([`asking.md`](../../loop-refine/references/asking.md) § Visual decisions). The visual's form is free; only the return path is fixed (visual-question D1–D4, standing-board D3).

**Card:** `kind: "decision"`, `title`, `context`, `choices: [{ "key": "hair", "values": ["short", "long"] }, …]` (recommended value first; side-by-side mockups are one key, `option`, with one value per mockup) and `visual`: the page's complete HTML (under 200 KB).

**Visual page:** calls `TBPick.button(el, () => ({ choice, answer }))` on its pick button(s): `choice` maps every declared key to one of its values, `answer` is a one-line summary; `TBPick.disarm()` after the owner changes a part. The board injects `TBPick` and shows the page in a sandboxed frame with no access to the board, network or `claude.use`. Two taps send the pick; the board validates it, writes the `answer` entry with `choice` and rings the doorbell.

**On the answer:** `choice` must have exactly the declared keys, each with a declared value. Log it in the lap's `DECISIONS.md` as an owner answer with `choice` and the board URL. The visual in the picked state is the build target ([`ready-check.md`](../../loop-refine/references/ready-check.md) check 6): leave it on the done card; a new round sets a new `visual`.

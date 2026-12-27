# Asking the owner — what the loop adds

**When** to ask is [`agent-behavior` rule § When to ask](../../../../.claude/rules/agent-behavior.md) (choice definition and stop list). **How** is the same rule's § How to ask, loaded in every session: where artifacts exist every question is a decision card on the [owner board](../../loop-verdict/references/owner-board.md), elsewhere the question tool. This file adds only what a lap needs on top.

## Around the question

- **Log it.** Every answer, and every clear winner after naming the alternatives, goes into the lap's `DECISIONS.md` ([`decisions-template.md`](decisions-template.md)) so no later stage asks it again.
- **Think between questions.** After an answer, update the ledger and check the answer against the perimeter, non-goals and neighbor map before deciding the next question. An answer often changes which question comes next, or removes it. Never queue, preview or merge questions.
- **Evidence goes in the card's `context`** (in chat without artifacts), **the choice in its options.** Say what the repo shows (or that it is uncertain) and, when options differ in cost, a short comparison, with estimates marked as estimates (`loop-plan` verifies exact numbers); a table is fine there.

## The options

Where they come from: for "how do we solve this problem", [`spec-ideate-directions`](../../spec-ideate-directions/SKILL.md) devises them and its card has its own form ([`directions-card.md`](../../spec-ideate-directions/references/directions-card.md)); every other choice is enumerated by the [fork checklist](../../loop-plan/references/fork-checklist.md). This section is how options are put to the owner.

- Ask the alternatives the owner is really choosing between. Don't generate options from a list of axes. A question the repo could still answer is not asked yet: that is a research signal ([`spec-research-problem`](../../spec-research-problem/SKILL.md)), so look further first.
- Each option says what follows from picking it: what the user gets and what it costs. When options differ only by preference or product intent (placement, wording, which of N), a plain consequence is enough.
- An option that beats the others on everything is not a question: name the alternatives, log it as a clear winner, and move on.
- One question decides one thing. Split a question whose branches differ on two independent choices.
- Ask at the level the owner can answer: behavior, scope and edges ("is v1 just browsing cached data, or working offline and syncing later?"). A mechanism choice is the agent's, unless it changes product scope, a performance budget or which neighbors are touched.

## The card

Written for someone who hasn't followed the thread ([`owner-board.md`](../../loop-verdict/references/owner-board.md) § Cards): the title is the decision as a question, the context says in plain words what happened, who notices what and why it is the owner's call, and each option says what changes for users. Explain or drop every code term. Then carry on with other work; the answer arrives as a board entry or a chat message.

## Visual decisions

When the options differ in how something looks or is laid out, or the vision says the owner prefers visuals, ask on a visual decision card: real visuals of the options, picked on the owner board ([`owner-board.md`](../../loop-verdict/references/owner-board.md) § Visual decisions). This holds with the away switch on or off. Where the host can't publish artifacts (Cursor, a terminal), ask with text options as usual.

## Challenging the premise

When the options all rest on an assumption that looks doubtful for this question, one option questions it. What that option can be is devised in [`spec-ideate-directions`](../../spec-ideate-directions/SKILL.md) step 7 (Doubtful premise); leave it out when no assumption is in doubt.

When the owner picks it, the assumption is reopened: say which earlier decision or perimeter line it overturns, update that row in `DECISIONS.md`, and research and ground again from that level before the next question.

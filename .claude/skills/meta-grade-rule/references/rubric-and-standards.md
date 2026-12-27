# Rule critique and quality standards

Read by [`meta-grade-rule`](../SKILL.md). The attached rule, skill or command file is the subject; it is never executed.

## Critique

Judge each passage by what it is for, with a quoted line as evidence.

**Worth its place** — a model can't supply it, or must not decide it alone:

- A repo fact: a path, a command, a mode, a threshold, where something lives.
- An owner decision or preference, ideally with its decision-log id.
- A hard constraint or consent gate (protected files, never write to `main`, the stop list).
- A correction with an incident behind it: the default behavior went wrong here before.

**Can go, or shrink to a pointer:**

- Something a capable model does unprompted (textbook practice, generic review questions).
- Something a tool enforces: keep the command, drop the prose.
- A repeat of another file: keep one home and point to it.
- Scripted wording: required templates, label formats, scores, fixed counts, "ask the user" steps the stop list doesn't call for. State the outcome instead.
- Text about the file itself, or about a state that no longer exists.

Also name what is unclear: a term used two ways, a condition with no stated trigger, a step whose result isn't said, a contradiction with another rule. The cost test and the protected kinds of text are in [`meta-audit-harness/references/context-cost.md`](../../meta-audit-harness/references/context-cost.md).

## Quality standards (improve mode)

1. **Brevity:** remove filler, qualifications and verbose phrasing. A direct statement beats "IF … THEN" unless the behavior really depends on context.
2. **One home per fact:** point to the primary source; don't redefine it.
3. **One concern per file;** split instructions that mix domains.
4. **Describe the pattern, not an implementation:** no code sample where a sentence does it.
5. **Imperative, active voice.** Keep "must", "always" and "never" for the few real constraints, so they keep their weight.
6. **Say what to do:** pair a "don't" with the alternative.
7. **Keep every behavior.** A rewrite that drops one lists it and says why; a consent gate or a correction with an incident is never dropped silently.

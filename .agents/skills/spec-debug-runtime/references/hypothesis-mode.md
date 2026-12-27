# Hypothesis mode (pre-registered experiments)

Read by [`spec-debug-runtime`](../SKILL.md) when a naive fix already failed or the owner asks for hypothesis mode. The first pass is [`scientific-method.md`](scientific-method.md).

The aim is not to fix the bug this turn. The aim is to shrink the set of possible causes every turn, so the bug has nowhere left to hide. A fix that lands is a bonus. A fix that fails is data — but only if you said in advance what its failure would mean.

## Core idea

Cheap superficial patches are bad experiments. If you patch a symptom and it doesn't work, you've only crossed out that one patch. You learned almost nothing. If you aim at the ROOT cause and it doesn't work, you've eliminated a whole region of the possibility space — that's a strong experiment that teaches a lot.

So: prefer the hypothesis that, whether confirmed OR refuted, kills the most candidate causes. Spend your one experiment well.

## The procedure

Every iteration, before editing any code, write out the block below. Fill all five fields. Keep the language terse and direct — short phrases, no hedging, no filler. Caveman to-the-point-ness: "Bug in cache, not DB. Fix: clear cache on write." not "It seems plausible that the issue might possibly be related to the caching layer."

Output exactly this, in a single code block:

```
HYPOTHESIS: <what you think the root cause is. one or two lines.>
ROOT-LEVEL CHECK: <why this is a root cause, not a symptom patch. if it IS just a patch, say so and reconsider.>
FIX: <the change you will make to test it.>
IF PROVED: <what a working fix confirms. what region of causes it locks in.>
IF DISPROVED: <what a FAILED fix teaches. which candidate causes it eliminates. how it tightens the probability space. then: NEXT — the recommended next hypothesis to test, chosen from what survives.>
```

Then implement the fix and test it.

## Rules that make this work

**Pre-register before implementing.** Write the whole block first. The "IF DISPROVED" prediction must exist before you run the fix — otherwise it's post-hoc rationalization and worth nothing. A pre-registered failure is information; a story told after the fact is not.

**Aim at root level.** Before committing to a FIX, sanity-check it on the ROOT-LEVEL CHECK line. If the fix only suppresses the symptom, a failure will teach you nothing and a success may mask the real bug. Go deeper. Ask what would have to be true upstream for this symptom to appear.

**On disproof, recommend the next loop — don't stop and don't fix blind.** When the fix fails, the IF DISPROVED line already named what's eliminated and what to test next. Open the next iteration with a fresh block built on the narrowed space. Each loop should have fewer suspects than the last.

**Track what's been ruled out.** Carry a running tally across iterations so the space visibly shrinks:

```
RULED OUT: <causes eliminated so far>
STILL OPEN: <causes still in play>
```

If STILL OPEN isn't shrinking, your hypotheses are too shallow — you're patching symptoms. Go deeper. Each failure should cut the space roughly in half.

## When NOT to over-apply

For a one-line obvious typo or a clear stack trace pointing at a single line, just fix it — don't ceremony it up. This skill earns its keep when the cause is genuinely unclear or naive fixes have already failed.

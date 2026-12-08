// A round's question timed only while it's on screen: a word known at a
// glance, answered on coming back from a minute in another app, was graded
// slow (學習中, back in 4 days, not out of the way for weeks; proven 11-18).
import test from 'node:test';
import assert from 'node:assert/strict';
import { resumePaper } from '../public/lib/contest.mjs';
import { grade, stateOf } from '../public/lib/words.mjs';

test("a round's question doesn't count the time out of sight", () => {
  // The question shown at 0, away from 1 s to 61 s, answered at 62 s: 2 s on it.
  const r = { kind: 'round', shownAt: 0, awayAt: 1_000 };
  resumePaper(r, 61_000);
  const ms = 62_000 - r.shownAt;
  assert.equal(ms, 2_000);
  const known = grade(null, true, { type: 'meaning', ms, check: true, now: 62_000 });
  assert.equal(stateOf(known.p), 'mastered', 'known at a glance: out of the way');
  const slow = grade(null, true, { type: 'meaning', ms: 62_000, check: true, now: 62_000 });
  assert.equal(stateOf(slow.p), 'learning', '(what the minute away made it)');
});

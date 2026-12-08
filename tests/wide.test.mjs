import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Wide screens (Jay 2026-11-06, iPad: "Words on iPad UI is shit"): 今天 and 進度
// were three phone columns, two nearly empty beside one long stack, and 單字's
// word beside the list scrolled away with the list's first screen. These hold
// the fix; a phone upright keeps its one column.
const read = f => readFileSync(new URL(`../public/${f}`, import.meta.url), 'utf8');
const css = read('styles.css');

test('a phone upright keeps its one column: the lead band and the flow only on q-wide', () => {
  // (Every wide rule sits under :root.q-wide / q-w3, or on classes only drawn wide.)
  for (const line of css.split('\n').filter(l => /wide-lead|tab-flow/.test(l) && /\{/.test(l))) {
    assert.ok(/q-wide|q-w3|^\.wide-lead|^\.tab-panel \.wide-lead/.test(line.trim()), line);
  }
});


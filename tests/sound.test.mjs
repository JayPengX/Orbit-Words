// The speaker never stays silent (Jay 2026-11-05): a slow or failed
// recording, or a sound context iOS stopped, hands the word to the device's
// voice; with no voice either, the person is told.
import test from 'node:test';
import assert from 'node:assert/strict';
import { sayWord, CLIP_MS } from '../public/lib/sound.mjs';

const never = () => new Promise(() => {});
const base = over => {
  const seen = [];
  return {
    seen,
    args: {
      clip: () => Promise.resolve('buf'),
      start: () => (seen.push('clip'), true),
      voice: () => (seen.push('voice'), true),
      notice: why => seen.push(`notice:${why}`),
      ms: 30,
      ...over
    }
  };
};

test('the recording plays when it comes in time', async () => {
  const { seen, args } = base();
  assert.equal(await sayWord(args), 'clip');
  assert.deepEqual(seen, ['clip']);
});

test('a recording stuck on a slow connection: the voice says it', async () => {
  const { seen, args } = base({ clip: never });
  assert.equal(await sayWord(args), 'voice');
  assert.deepEqual(seen, ['voice']);
  assert.ok(CLIP_MS > 0 && CLIP_MS <= 3000, 'a tap waits at most 3 s for the recording');
});

test('a failed recording: the voice says it', async () => {
  const { seen, args } = base({ clip: () => Promise.reject(new Error('clip 404')) });
  assert.equal(await sayWord(args), 'voice');
  assert.deepEqual(seen, ['voice']);
});

test('a context that will not run (iOS stopped it): the voice, not silence', async () => {
  const { seen, args } = base({ start: async () => false });
  assert.equal(await sayWord(args), 'voice');
  assert.deepEqual(seen, ['voice']);
});

test('no recording and no voice: the person is told why', async () => {
  const { seen, args } = base({ clip: never, voice: () => false });
  assert.equal(await sayWord(args), 'none');
  assert.deepEqual(seen, ['notice:slow']);
  const b = base({ start: () => false, voice: () => false });
  await sayWord(b.args);
  assert.deepEqual(b.seen, ['notice:context']);
});

test('a newer tap takes over: the older one says nothing', async () => {
  const { seen, args } = base({ clip: never, current: () => false });
  assert.equal(await sayWord(args), 'stale');
  assert.deepEqual(seen, []);
});


// Jay 12-13: on silent the speaker played nothing (the session was 'ambient', which the silent switch
// mutes); he chose it to play anyway. Loud ('playback') while a word is said, 'ambient' again after.
test('a word is said loud, with the silent switch on, then the session is quiet again', async () => {
  const { loud, LOUD, QUIET } = await import('../public/lib/sound.mjs');
  const session = { type: QUIET };
  const back = loud(session);
  assert.equal(session.type, LOUD, 'playback while the word is said: the silent switch doesn\'t mute it');
  assert.equal(LOUD, 'playback');
  back();
  assert.equal(session.type, QUIET, 'ambient again: music goes on');
  session.type = LOUD;
  back();
  assert.equal(session.type, LOUD, 'once only');
});

test("an older word's end never quiets a newer word", async () => {
  const { loud, LOUD } = await import('../public/lib/sound.mjs');
  const session = { type: 'ambient' };
  let asked = 1;
  const first = loud(session, () => asked === 1);
  asked = 2;
  const second = loud(session, () => asked === 2);
  first();
  assert.equal(session.type, LOUD, 'the second word still loud');
  second();
  assert.equal(session.type, 'ambient');
  assert.doesNotThrow(() => loud(null)(), 'no audio session (not Safari): nothing to do');
});

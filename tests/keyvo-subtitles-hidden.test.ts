// Keyvo 2026-11-14 (Subtitles) and 2026-11-16 (Lip Sync, Product Photo Editor, Product Video Editor, Motion Transfer):
// every creator tool is hidden from customers. Code, routes and APIs stay; flipping the flags in
// frontend/src/lib/toolbox/creator-availability.ts reopens them (see docs/engineering/keyvo-upstream-deviations.md).
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CREATOR_TOOL_AVAILABILITY,
  CREATOR_TOOL_IDS,
  getReleasedCreatorToolIds,
  isCreatorPublicPathAvailable,
  isCreatorToolPublic,
} from '../frontend/src/lib/toolbox/creator-availability';

test('no creator tool is released', () => {
  assert.equal(CREATOR_TOOL_IDS.length, 6);
  for (const id of CREATOR_TOOL_IDS) {
    assert.equal(CREATOR_TOOL_AVAILABILITY[id].publicReleased, false, id);
    assert.equal(isCreatorToolPublic(id), false, id);
  }
  assert.deepEqual(getReleasedCreatorToolIds(), []);
});

test('no creator marketing path is offered to sitemap or discovery', () => {
  for (const id of CREATOR_TOOL_IDS) assert.equal(isCreatorPublicPathAvailable(`/tools/${id}`), false, id);
  // Unrelated tool paths and the hub itself are not affected by this gate.
  assert.equal(isCreatorPublicPathAvailable('/tools/upscale'), true);
  assert.equal(isCreatorPublicPathAvailable('/tools'), true);
});

test('the /app/tools directory lists no creator card and no hidden finishing tool', async () => {
  const { toolDirectory } = await import('../frontend/src/components/tools/tool-directory');
  for (const locale of ['zh', 'en']) {
    for (const filter of ['all', 'image', 'video', 'audio'] as const) {
      const ids = toolDirectory(locale, filter).map(item => item.id);
      for (const id of CREATOR_TOOL_IDS) assert.equal((ids as string[]).includes(id), false, `${locale}/${filter}/${id}`);
    }
  }
});

test('library and media hand-offs offer no creator destination', async () => {
  const { discoverableMediaToolDestinations } = await import('../frontend/lib/media-handoff');
  for (const kind of ['image', 'video', 'audio'] as const) {
    const offered = discoverableMediaToolDestinations({ kind } as never) as readonly string[];
    for (const id of CREATOR_TOOL_IDS) assert.equal(offered.includes(id), false, `${kind}/${id}`);
  }
});

test('marketing navigation lists no creator tool', async () => {
  const { MARKETING_NAV_TOOLS } = await import('../frontend/config/navigation');
  for (const id of CREATOR_TOOL_IDS) assert.equal(MARKETING_NAV_TOOLS.some(item => item.key === id), false, id);
});

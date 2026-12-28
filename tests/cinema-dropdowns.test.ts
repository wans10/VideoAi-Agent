import './helpers/keyvo-unfiltered-catalog'; // MUST stay the first import: this file pins upstream's V3 menus (off on Keyvo) with every surface reopened.
import './helpers/keyvo-compare-links-open';
import './helpers/keyvo-mcp-full-ui';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { groupAppMenu } from '../frontend/components/app/app-menu-directory';
import { APP_ACTIVITIES, getAppMenuItems, getAppNavigationSelection } from '../frontend/components/app/app-navigation';
import { cinemaHeader } from '../frontend/config/cinema-navigation';
import { listRuntimeModels } from '../frontend/config/model-runtime';
import { CALIFORNIA_CURSOR_FILM } from '../frontend/config/california-cursor-film';
import { marketingHeaderNavigation } from '../frontend/config/public-marketing-navigation';

test('public Tools and the workspace open the same editors in the same order', () => {
  const editors = APP_ACTIVITIES.map(({ id, href }) => [id, href]);
  const tools = marketingHeaderNavigation.dropdowns.tools!;
  // Voice over is offered inside the workspace only; Keyvo's public menus never link to the audio editor.
  const publicEditors = editors.filter(([id]) => id !== 'audio');
  assert.deepEqual(editors.map(([id]) => id), ['video', 'image', 'audio']);
  assert.deepEqual(tools.items.slice(0, 2).map(({ key, href }) => [key, href]), publicEditors);
  assert.ok(tools.items.every(({ href }) => href !== '/app/audio'));
  for (const locale of ['en', 'fr', 'es'] as const) {
    const create = cinemaHeader(locale).dropdowns.tools!.panel!.columns[0];
    assert.deepEqual(create.items.slice(0, 2).map(({ key, href }) => [key, href]), publicEditors);
    assert.ok(create.items.every(({ href }) => href !== '/app/audio'));
  }
  for (const toolsEnabled of [false, true]) {
    const { create } = groupAppMenu(getAppMenuItems(toolsEnabled));
    assert.deepEqual(create.map(({ id, href }) => [id, href]), editors);
    for (const { id, href } of create) {
      assert.deepEqual(getAppNavigationSelection(href, toolsEnabled), { primary: 'create', activity: id });
    }
  }
});

for (const locale of ['en', 'fr', 'es'] as const) {
  test(`${locale}: editorial dropdowns preserve every published item, including badges and locale-specific comparisons`, () => {
    const { dropdowns } = cinemaHeader(locale);
    // Without the best-for guides (Models) and a published assistant (Connect) these two keep their plain list.
    for (const key of ['models', 'connect']) {
      const menu = dropdowns[key]!, before = marketingHeaderNavigation.dropdowns[key]!;
      const entries = (from: typeof menu) => [...from.items, ...from.sections?.flatMap(section => section.items) ?? []];
      assert.equal(menu.panel, undefined, key);
      for (const item of entries(before)) {
        const target = entries(menu).filter(entry => entry.key === item.key);
        assert.equal(target.length, 1, `${key}/${item.key}`);
        assert.deepEqual(target[0].href, item.href);
        if (item.badge) assert.equal(target[0].badge, item.badge);
      }
    }
    for (const key of ['examples', 'compare', 'tools']) {
      const menu = dropdowns[key]!;
      const panel = menu.panel;
      assert.ok(panel, key);
      assert.equal(panel.columns.length, key === 'examples' ? 2 : 3);
      assert.ok(panel.columns.every(column => column.title && column.items.length));
      const links = [...panel.columns.flatMap(column => column.items), ...panel.shortcuts, panel.feature];
      const original = [...menu.items, ...menu.sections?.flatMap(section => section.items) ?? []];
      for (const item of original) {
        if (item.key === 'all-examples') {
          assert.deepEqual(item.href, menu.allHref);
          continue;
        }
        const target = links.filter(link => link.key === item.key);
        assert.equal(target.length, 1, `${key}/${item.key}`);
        assert.deepEqual(target[0].href, item.href);
        if (item.badge) assert.equal(target[0].badge, item.badge);
      }
      for (const ele of links) {
        if (ele.logo?.startsWith('/')) assert.ok(existsSync('frontend/public' + ele.logo), ele.logo);
      }
      assert.equal(marketingHeaderNavigation.dropdowns[key]?.panel, undefined);
    }
    const { models, examples, tools, compare, connect } = dropdowns;
    const launches = ['kling-v4-5-preview', 'seedance-2-6', 'seedance-2-6-flash'].filter(id => {
      const policy = listRuntimeModels().find(model => model.id === id)?.publication.model;
      return policy?.published && policy.indexable;
    });
    assert.deepEqual(models!.items.slice(0, launches.length + 5).map(i => i.key),
      [...launches, 'magi-2', 'seedance-2-5', 'happywan', 'wan-3', 'kling-v4']);
    assert.ok(models!.items.some(i => i.key === 'gpt-image-2-6-flare'));
    assert.deepEqual(examples!.panel!.shortcuts, []);
    assert.doesNotMatch(JSON.stringify([models, examples, tools]), /best-for/, 'Keyvo answers the best-for guides with 404');
    assert.equal(examples!.panel!.feature.href, CALIFORNIA_CURSOR_FILM.watchHref);
    assert.equal(compare!.panel!.feature.href, '/benchmarks#scorecards');
    assert.equal(compare!.panel!.columns.slice(0, 2).flatMap(c => c.items).length, 16); // Upstream's 17th pair needs Seedance 2.5 Flash, unpublished on Keyvo.
    assert.equal(compare!.panel!.columns[0].items[0].key, 'kling-v4-5-preview-vs-seedance-2-6');
    assert.equal(compare!.panel!.columns[1].items[0].key, 'kling-v4-vs-kling-v4-5-preview');
    const [create, , resources] = tools!.panel!.columns;
    assert.deepEqual(create.items.slice(0, 3).map(item => item.href), ['/app', '/app/image', '/app/studio']);
    assert.ok(create.items.some(i => i.href === '/ai-video-prompt-generator'));
    assert.deepEqual(resources.items.map(item => item.key), ['get-started']);
    assert.deepEqual(connect!.items, []);
  });
}

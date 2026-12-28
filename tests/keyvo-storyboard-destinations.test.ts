import assert from 'node:assert/strict';
import test from 'node:test';
import { isKeyvoHiddenModel, isKeyvoStoryboardGuideHidden } from '../frontend/config/keyvo-model-visibility';
import { isKeyvoUnavailablePublicHref } from '../frontend/config/keyvo-public-links';
import { MARKETING_NAV_TOOLS } from '../frontend/config/navigation';
import {
  DEFAULT_STORYBOARD_DESTINATION, getStoryboardDestination, STORYBOARD_DESTINATIONS, STORYBOARD_OPENING_OFFERED, storyboardPreset,
} from '../frontend/lib/storyboard-destinations';
import { storyboardStudyLink, STORYBOARD_FILMS } from '../frontend/lib/storyboard-examples';
import { STORYBOARD_IMAGE_ENGINE_ID } from '../frontend/src/lib/storyboard-pricing';

test('the storyboard video list offers only models a Keyvo customer can open in Create', () => {
  assert.deepEqual(STORYBOARD_DESTINATIONS.map((destination) => destination.id), [
    'seedance-2-5', 'seedance-2-5-flash', 'happywan', 'happywan-prime', 'wan-3', 'wan-3-prime',
    'kling-v4', 'kling-v4-flash', 'kling-o3-pro', 'kling-o3-standard', 'kling-o3-4k',
  ]);
  for (const { id } of STORYBOARD_DESTINATIONS) assert.equal(isKeyvoHiddenModel(id), false, id);
  assert.equal(DEFAULT_STORYBOARD_DESTINATION.id, 'seedance-2-5');
  assert.equal(STORYBOARD_OPENING_OFFERED, false, 'Kling 4.5 Preview is not offered');
  // Links and saved sessions that name a hidden model fall back to "choose later"; the old generic key opens Seedance 2.5.
  for (const id of ['seedance-2-6', 'seedance-2-0', 'kling-v4-5-preview']) assert.equal(storyboardPreset(id), undefined, id);
  assert.equal(getStoryboardDestination('seedance')?.id, 'seedance-2-5');
  assert.equal(getStoryboardDestination('kling')?.id, 'kling-o3-pro');
});

test('the public Storyboard guide stays closed while its image engine is administrator-only', () => {
  assert.equal(isKeyvoStoryboardGuideHidden(), isKeyvoHiddenModel(STORYBOARD_IMAGE_ENGINE_ID));
  assert.equal(isKeyvoStoryboardGuideHidden(), true);
  assert.equal(isKeyvoUnavailablePublicHref('/tools/storyboard'), true);
  assert.equal(isKeyvoUnavailablePublicHref('/app/tools/storyboard'), false);
  assert.equal(MARKETING_NAV_TOOLS.some((item) => item.key === 'storyboard'), false);
  assert.equal(storyboardStudyLink('zh', STORYBOARD_FILMS[0].path), null);
});

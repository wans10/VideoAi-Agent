import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { storyboardCuts } from '../frontend/lib/storyboard-timing';
import { getStoryboardOutputConfig } from '../frontend/src/components/tools/storyboard/_lib/storyboard-templates';
import { planningContext } from '../frontend/src/components/tools/storyboard/_lib/storyboard-milo';
import { getBaseEngines } from '../frontend/src/lib/engines';
import { promptAssistanceRequestSchema } from '../frontend/src/lib/prompt-assistance/contract';
import { STORYBOARD_IMAGE_ENGINE_ID } from '../frontend/src/lib/storyboard-pricing';
import { createAgentModelCatalogDeps, listPublicAgentCatalogEngines } from '../frontend/src/server/agent-api/model-catalog';
import { buildPromptAssistanceContext } from '../frontend/src/server/prompt-assistance/context';

const engines = getBaseEngines();
const catalog = { ...createAgentModelCatalogDeps(), listEngines: async () => engines, isModeExecutable: () => true, isEngineExecutable: () => true };

test('Milo helps a customer inside the Storyboard tool without publishing its engine anywhere else', async () => {
  assert.equal(engines.some((engine) => engine.id === STORYBOARD_IMAGE_ENGINE_ID), false);
  const scene = { count: 6, cuts: storyboardCuts(6), orientation: 'landscape', layout: 'visual',
    scene: 'A courier on the run', action: 'The train starts to move', dialogue: 'Wait!', notes: 'Red bag' } as const;
  const { live } = planningContext('owner', scene, getStoryboardOutputConfig('hd', 'landscape', 'visual', 6), []);
  const request = promptAssistanceRequestSchema.parse({ sessionId: randomUUID(), requestId: randomUUID(), draftRevision: 0,
    locale: 'en', message: 'Polish this shot list', draft: { ...live, text: '1. Run', target: 'prompt' } });
  const context = await buildPromptAssistanceContext('owner', request, { catalog });
  assert.equal(context.model.id, STORYBOARD_IMAGE_ENGINE_ID);
  const { workflow: _workflow, storyboard: _storyboard, ...draft } = request.draft;
  await assert.rejects(buildPromptAssistanceContext('owner', { ...request, draft }, { catalog }), /MODEL_UNAVAILABLE/);
  const published = await listPublicAgentCatalogEngines(catalog, { exactId: STORYBOARD_IMAGE_ENGINE_ID, includeExecutableLegacy: true });
  assert.equal(published.some((entry) => entry.engine.id === STORYBOARD_IMAGE_ENGINE_ID), false);
});

test('the estimate and the paid route open the engine from the same storyboard billing source', () => {
  for (const route of ['estimate', 'generate']) {
    const source = readFileSync(`frontend/app/api/images/${route}/route.ts`, 'utf8');
    assert.match(source, /isKeyvoEngineRefusedForRequest\([^{]+, req, \{\s+storyboard: isStoryboardBillingSource\(body\?\.source\),\s+\}\)/, route);
  }
});

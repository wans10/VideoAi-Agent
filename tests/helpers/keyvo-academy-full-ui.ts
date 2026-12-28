// Keyvo hides the upstream Academy (KEYVO_ACADEMY_HIDDEN) together with the MCP, audio and Recast surfaces and the
// models it links to. Upstream Academy contracts run with all of them open. Import this helper before any config module.
process.env.KEYVO_ACADEMY_FULL_UI = '1';
process.env.KEYVO_MODEL_VISIBILITY = 'off';
process.env.KEYVO_MCP_FULL_UI = '1';
process.env.KEYVO_AUDIO_FULL_UI = '1';
process.env.KEYVO_RECAST_FULL_UI = '1';

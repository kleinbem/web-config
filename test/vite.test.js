import assert from 'node:assert/strict';
import { test } from 'node:test';
import { defineWebConfig } from '../src/vite.js';

/**
 * Flattens Vite's nested PluginOption arrays into named plugin objects.
 * @param {any} plugins
 * @returns {Array<{ name?: string }>}
 */
function flattenPlugins(plugins) {
	const out = [];
	for (const item of plugins ?? []) {
		if (Array.isArray(item)) out.push(...flattenPlugins(item));
		else if (item && typeof item === 'object') out.push(item);
	}
	return out;
}

test('defineWebConfig includes init-check plugin by default and omits it when initCheck is false', () => {
	const withCheck = flattenPlugins(defineWebConfig().plugins);
	assert.ok(withCheck.some((p) => p.name === 'web-config:init-check'));

	const withoutCheck = flattenPlugins(defineWebConfig({ initCheck: false }).plugins);
	assert.ok(!withoutCheck.some((p) => p.name === 'web-config:init-check'));
});

test('defineWebConfig merges server, custom plugins, and vite overrides', () => {
	const customPlugin = { name: 'test:custom-plugin' };
	const cfg = defineWebConfig({
		server: { port: 4173 },
		plugins: [customPlugin],
		vite: {
			preview: { port: 4174 },
			define: { __APP_FLAG__: 'true' }
		}
	});

	assert.equal(cfg.server?.port, 4173);
	assert.equal(cfg.preview?.port, 4174);
	assert.equal(cfg.define?.__APP_FLAG__, 'true');
	assert.ok(flattenPlugins(cfg.plugins).some((p) => p.name === 'test:custom-plugin'));
});

test('defineWebConfig accepts a custom adapter object and explicit version config', () => {
	const customAdapter = {
		name: 'custom-adapter',
		adapt() {}
	};
	const cfg = defineWebConfig({
		adapter: customAdapter,
		version: { name: 'v1.2.3' },
		initCheck: false
	});
	assert.ok(Array.isArray(cfg.plugins) && cfg.plugins.length > 0);
});

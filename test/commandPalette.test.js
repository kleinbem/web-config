import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filterCommandItems, resolveCommandUrl } from '../src/commandPalette.js';

const ITEMS = [
	{
		id: 'grafana',
		title: 'Grafana',
		subtitle: 'Metrics and dashboards',
		category: 'Observability',
		meta: 'nixos-nvme',
		keywords: ['prometheus', 'alerts']
	},
	{
		id: 'attic',
		title: 'Attic Cache',
		subtitle: 'Binary store',
		category: 'Nix',
		meta: 'nasbook'
	}
];

test('filterCommandItems matches title, subtitle, category, meta, and keywords case-insensitively', () => {
	assert.equal(filterCommandItems(ITEMS, '   ').length, 2);
	assert.deepEqual(
		filterCommandItems(ITEMS, 'GRAF').map((i) => i.id),
		['grafana']
	);
	assert.deepEqual(
		filterCommandItems(ITEMS, 'binary').map((i) => i.id),
		['attic']
	);
	assert.deepEqual(
		filterCommandItems(ITEMS, 'observability').map((i) => i.id),
		['grafana']
	);
	assert.deepEqual(
		filterCommandItems(ITEMS, 'NASBOOK').map((i) => i.id),
		['attic']
	);
	assert.deepEqual(
		filterCommandItems(ITEMS, 'PROMETHEUS').map((i) => i.id),
		['grafana']
	);
	assert.deepEqual(filterCommandItems(ITEMS, 'nonexistent'), []);
});

test('resolveCommandUrl allows http, https, and safe relative URLs', () => {
	assert.deepEqual(resolveCommandUrl('https://kleinbem.dev/blog'), {
		kind: 'external',
		href: 'https://kleinbem.dev/blog'
	});
	assert.deepEqual(resolveCommandUrl('  http://localhost:8080/health  '), {
		kind: 'external',
		href: 'http://localhost:8080/health'
	});
	assert.deepEqual(resolveCommandUrl('/settings'), {
		kind: 'internal',
		href: '/settings'
	});
	assert.deepEqual(resolveCommandUrl('/docs', true), {
		kind: 'external',
		href: '/docs'
	});
	assert.deepEqual(resolveCommandUrl('./local'), { kind: 'internal', href: './local' });
	assert.deepEqual(resolveCommandUrl('../up'), { kind: 'internal', href: '../up' });
	assert.deepEqual(resolveCommandUrl('#section'), { kind: 'internal', href: '#section' });
	assert.deepEqual(resolveCommandUrl('?tab=1'), { kind: 'internal', href: '?tab=1' });
});

test('resolveCommandUrl rejects dangerous schemes, protocol-relative URLs, and control chars', () => {
	for (const bad of [
		'',
		'   ',
		'javascript:alert(1)',
		'JAVASCRIPT:alert(1)',
		'  javascript:void(0)',
		'data:text/html,<script>alert(1)</script>',
		'vbscript:msgbox(1)',
		'file:///etc/passwd',
		'//evil.example/phish',
		'/\\evil.example/phish',
		'\\\\evil.example/phish',
		'/bad\nheader',
		'https://evil.example/\x00null',
		'bare-relative-without-slash'
	]) {
		assert.equal(resolveCommandUrl(bad), null, `expected ${JSON.stringify(bad)} to be rejected`);
	}
	assert.equal(resolveCommandUrl(undefined), null);
	assert.equal(resolveCommandUrl(null), null);
});

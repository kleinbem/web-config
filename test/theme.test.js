import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

/**
 * Parses `rgb(r, g, b)` / `rgba(r, g, b, a)` / `#rrggbb` into `{ rgb, alpha }`.
 * @param {string} raw
 * @returns {{ rgb: [number, number, number]; alpha: number }}
 */
function parseColor(raw) {
	const s = raw.trim();
	if (s.startsWith('#')) {
		const hex = s.slice(1);
		return {
			rgb: [
				parseInt(hex.slice(0, 2), 16),
				parseInt(hex.slice(2, 4), 16),
				parseInt(hex.slice(4, 6), 16)
			],
			alpha: 1
		};
	}
	const m = s.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/);
	if (!m) throw new Error(`Unsupported color in src/theme.css: ${raw}`);
	return {
		rgb: [Number(m[1]), Number(m[2]), Number(m[3])],
		alpha: m[4] === undefined ? 1 : Number(m[4])
	};
}

/**
 * Splits `light-dark(a, b)` respecting nested parentheses (e.g. `rgba(...)`).
 * @param {string} expr
 * @returns {[string, string]}
 */
function splitLightDark(expr) {
	const inner = expr.slice('light-dark('.length, -1);
	let depth = 0;
	for (let i = 0; i < inner.length; i++) {
		if (inner[i] === '(') depth++;
		else if (inner[i] === ')') depth--;
		else if (inner[i] === ',' && depth === 0) {
			return [inner.slice(0, i).trim(), inner.slice(i + 1).trim()];
		}
	}
	throw new Error(`Malformed light-dark(): ${expr}`);
}

/** @param {[number, number, number]} fg @param {[number, number, number]} bg @param {number} alpha */
function composite(fg, bg, alpha) {
	return /** @type {[number, number, number]} */ (
		fg.map((c, i) => Math.round(c * alpha + bg[i] * (1 - alpha)))
	);
}

/** @param {[number, number, number]} rgb */
function relativeLuminance(rgb) {
	const [r, g, b] = rgb.map((v) => {
		const n = v / 255;
		return n <= 0.03928 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** @param {[number, number, number]} a @param {[number, number, number]} b */
function contrastRatio(a, b) {
	const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
}

test('all semantic foreground/background token pairs in src/theme.css meet WCAG AA (>= 4.5:1)', () => {
	const css = readFileSync(new URL('../src/theme.css', import.meta.url), 'utf8');
	/** @type {{ light: Record<string, { rgb: [number, number, number]; alpha: number }>; dark: Record<string, { rgb: [number, number, number]; alpha: number }> }} */
	const tokens = { light: {}, dark: {} };

	for (const match of css.matchAll(/(--color-[a-z-]+)\s*:\s*(light-dark\([^;]+\));/g)) {
		const [, name, expr] = match;
		if (expr.includes('color-mix(')) continue;
		const [lightRaw, darkRaw] = splitLightDark(expr);
		tokens.light[name] = parseColor(lightRaw);
		tokens.dark[name] = parseColor(darkRaw);
	}

	const pairs = [
		['--color-heading', '--color-bg'],
		['--color-fg', '--color-bg'],
		['--color-muted', '--color-bg'],
		['--color-fg', '--color-surface'],
		['--color-muted', '--color-surface'],
		['--color-fg', '--color-surface-high'],
		['--color-muted', '--color-surface-high'],
		['--color-accent-fg', '--color-accent'],
		['--color-accent-soft-fg', '--color-accent-soft'],
		['--color-accent-soft-fg', '--color-bg'],
		['--color-accent-soft-fg', '--color-surface'],
		['--color-status-success', '--color-status-success-soft'],
		['--color-status-warning', '--color-status-warning-soft'],
		['--color-status-danger', '--color-status-danger-soft'],
		['--color-status-info', '--color-status-info-soft'],
		['--color-status-ai', '--color-status-ai-soft']
	];

	for (const mode of /** @type {const} */ (['light', 'dark'])) {
		const baseBg = tokens[mode]['--color-bg'].rgb;
		for (const [fgName, bgName] of pairs) {
			const fg = tokens[mode][fgName];
			const bg = tokens[mode][bgName];
			assert.ok(fg, `missing ${fgName} in ${mode}`);
			assert.ok(bg, `missing ${bgName} in ${mode}`);
			const bgRgb = bg.alpha < 1 ? composite(bg.rgb, baseBg, bg.alpha) : bg.rgb;
			const fgRgb = fg.alpha < 1 ? composite(fg.rgb, bgRgb, fg.alpha) : fg.rgb;
			const ratio = contrastRatio(fgRgb, bgRgb);
			assert.ok(
				ratio >= 4.5,
				`${mode}: ${fgName} on ${bgName} contrast ${ratio.toFixed(2)}:1 < 4.5:1`
			);
		}
	}
});

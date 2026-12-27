/**
 * Pure filtering and URL-safety helpers for CommandPalette.
 * Kept free of Svelte runtime imports so node:test runs directly against them.
 */

/**
 * Filters command items by case-insensitive substring match against title,
 * subtitle, category, meta, and keywords.
 *
 * @template {{ title?: string; subtitle?: string; category?: string; meta?: string; keywords?: string[] }} T
 * @param {readonly T[]} items
 * @param {string} query
 * @returns {T[]}
 */
export function filterCommandItems(items, query) {
	const q = query.trim().toLowerCase();
	if (!q) return [...items];
	return items.filter((item) => {
		if (item.title?.toLowerCase().includes(q)) return true;
		if (item.subtitle?.toLowerCase().includes(q)) return true;
		if (item.category?.toLowerCase().includes(q)) return true;
		if (item.meta?.toLowerCase().includes(q)) return true;
		return item.keywords?.some((k) => k.toLowerCase().includes(q)) ?? false;
	});
}

const HTTP_SCHEME = /^https?:\/\//i;
const SAFE_RELATIVE = /^(\/(?![/\\])|\.{1,2}\/|[#?])/;
const BASE_ORIGIN = 'https://example.invalid';
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;

/**
 * Validates a command item's navigation URL and classifies it as external or internal.
 * Rejects dangerous schemes (javascript:, data:, vbscript:, file:), protocol-relative
 * URLs (//host), and control characters.
 *
 * @param {string | undefined | null} rawUrl
 * @param {boolean} [external=false]
 * @returns {{ kind: 'external' | 'internal'; href: string } | null}
 */
export function resolveCommandUrl(rawUrl, external = false) {
	if (typeof rawUrl !== 'string') return null;
	const href = rawUrl.trim();
	if (!href || CONTROL_CHARS.test(href)) return null;

	if (HTTP_SCHEME.test(href)) {
		try {
			const parsed = new URL(href);
			if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
			return { kind: 'external', href: parsed.href };
		} catch {
			return null;
		}
	}

	if (SAFE_RELATIVE.test(href)) {
		try {
			const resolved = new URL(href, BASE_ORIGIN);
			if (resolved.origin !== BASE_ORIGIN) return null;
			return { kind: external ? 'external' : 'internal', href };
		} catch {
			return null;
		}
	}

	return null;
}

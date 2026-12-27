/**
 * Roving-tabindex keyboard navigation helpers shared by segmented radio groups
 * (`ThemeToggle` and `FontSizeToggle`).
 */

/**
 * Computes the next selected index for Arrow/Home/End keys in a radio group,
 * or returns `-1` when `key` is not a navigation key or `length <= 0`.
 *
 * @param {string} key
 * @param {number} currentIndex
 * @param {number} length
 * @returns {number}
 */
export function moveRadioIndex(key, currentIndex, length) {
	if (length <= 0) return -1;
	const safeIndex = currentIndex >= 0 && currentIndex < length ? currentIndex : 0;
	if (key === 'ArrowRight' || key === 'ArrowDown') return (safeIndex + 1) % length;
	if (key === 'ArrowLeft' || key === 'ArrowUp') return (safeIndex - 1 + length) % length;
	if (key === 'Home') return 0;
	if (key === 'End') return length - 1;
	return -1;
}

/**
 * Handles roving-tabindex radio group navigation and focuses the newly active radio button.
 *
 * @template {string} T
 * @param {KeyboardEvent & { currentTarget: HTMLElement }} e
 * @param {readonly T[]} values
 * @param {T} current
 * @param {(value: T) => void} choose
 */
export function handleRadioKeydown(e, values, current, choose) {
	const next = moveRadioIndex(e.key, values.indexOf(current), values.length);
	if (next < 0) return;
	e.preventDefault();
	choose(values[next]);
	/** @type {HTMLElement | undefined} */ (e.currentTarget.querySelectorAll('[role="radio"]')[next])?.focus();
}

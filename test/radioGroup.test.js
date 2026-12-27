import assert from 'node:assert/strict';
import { test } from 'node:test';
import { moveRadioIndex } from '../src/radioGroup.js';

test('moveRadioIndex wraps forward and backward across Arrow keys', () => {
	assert.equal(moveRadioIndex('ArrowRight', 0, 3), 1);
	assert.equal(moveRadioIndex('ArrowDown', 2, 3), 0);
	assert.equal(moveRadioIndex('ArrowLeft', 0, 3), 2);
	assert.equal(moveRadioIndex('ArrowUp', 1, 3), 0);
});

test('moveRadioIndex jumps to ends on Home/End and ignores other keys', () => {
	assert.equal(moveRadioIndex('Home', 2, 3), 0);
	assert.equal(moveRadioIndex('End', 0, 3), 2);
	assert.equal(moveRadioIndex('Enter', 1, 3), -1);
	assert.equal(moveRadioIndex('Tab', 1, 3), -1);
	assert.equal(moveRadioIndex('ArrowRight', 0, 0), -1);
});

test('moveRadioIndex recovers cleanly if currentIndex is out of range', () => {
	assert.equal(moveRadioIndex('ArrowRight', -1, 3), 1);
	assert.equal(moveRadioIndex('ArrowLeft', 99, 3), 2);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PRODUCTS,
  calculateBundlePreview,
  calculateCartTotals,
  clampSliderPercent,
  getNextIndex,
  getPrevIndex,
  toggleBundleSelection,
} from './products';

test('carousel index wraps forward and backward cleanly', () => {
  assert.equal(getNextIndex(0, PRODUCTS.length), 1);
  assert.equal(getNextIndex(4, PRODUCTS.length), 0);
  assert.equal(getPrevIndex(0, PRODUCTS.length), 4);
  assert.equal(getPrevIndex(2, PRODUCTS.length), 1);
});

test('bundle selection enforces 3-item cap and calculates 15% discount', () => {
  let sel = toggleBundleSelection([], 'vitamin-c');
  sel = toggleBundleSelection(sel, 'hyaluronic');
  sel = toggleBundleSelection(sel, 'retinol');
  assert.deepEqual(sel, ['vitamin-c', 'hyaluronic', 'retinol']);

  const preview = calculateBundlePreview(sel);
  assert.equal(preview.isComplete, true);
  assert.equal(preview.rawTotal, 34 + 29 + 38); // 101
  assert.equal(preview.discountAmount, 15.15);
  assert.equal(preview.finalTotal, 85.85);

  // Selecting a 4th item rotates the oldest out so bundle remains 3 items
  const rotated = toggleBundleSelection(sel, 'niacinamide');
  assert.deepEqual(rotated, ['hyaluronic', 'retinol', 'niacinamide']);
});

test('cart totals apply 15% discount when 3 or more units are in the bag', () => {
  const twoItems = calculateCartTotals([
    { productId: 'vitamin-c', quantity: 1 },
    { productId: 'hyaluronic', quantity: 1 },
  ]);
  assert.equal(twoItems.totalUnits, 2);
  assert.equal(twoItems.discountApplied, false);
  assert.equal(twoItems.total, 63);

  const threeItems = calculateCartTotals([
    { productId: 'vitamin-c', quantity: 1 },
    { productId: 'hyaluronic', quantity: 1 },
    { productId: 'retinol', quantity: 1 },
  ]);
  assert.equal(threeItems.totalUnits, 3);
  assert.equal(threeItems.discountApplied, true);
  assert.equal(threeItems.subtotal, 101);
  assert.equal(threeItems.discountAmount, 15.15);
  assert.equal(threeItems.total, 85.85);
});

test('before/after comparison slider clamps safely within bounds', () => {
  assert.equal(clampSliderPercent(-15), 4);
  assert.equal(clampSliderPercent(120), 96);
  assert.equal(clampSliderPercent(49.6), 50);
  assert.equal(clampSliderPercent(Number.NaN), 50);
});

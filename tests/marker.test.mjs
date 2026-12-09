import { test } from 'node:test';
import assert from 'node:assert';
import { markerPose, MARKER } from '../src/marker.js';

test('the target marker floats over the car and grows with distance, within limits', () => {
  const near = markerPose(10, 5, 10, 0, 0), far = markerPose(400, 0, 0, 0, 0);
  assert.equal(near.x, 10); assert.equal(near.z, 5);
  assert.ok(near.y >= MARKER.height - MARKER.bob);
  assert.equal(near.scale, MARKER.baseScale);
  assert.ok(far.scale > near.scale && far.scale <= MARKER.maxScale);
  assert.ok(Math.abs(far.dist - 400) < 1e-9);
});

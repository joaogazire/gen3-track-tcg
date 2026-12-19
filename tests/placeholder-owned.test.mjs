import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { isOwned, ownedIds } = require("../src/totals.js");

test("isOwned: placeholder marcado não conta como carta na coleção", () => {
  assert.equal(isOwned({ collected: true }), true);
  assert.equal(isOwned({ collected: true, placeholder: true }), false);
  assert.equal(isOwned({ collected: false }), false);
  assert.equal(isOwned({ collected: false, placeholder: true }), false);
});

test("ownedIds: só as cartas de verdade", () => {
  const cards = [{ id: 1, collected: true }, { id: 2, collected: true, placeholder: true }, { id: 3, collected: false }];
  assert.deepEqual([...ownedIds(cards)], [1]);
});

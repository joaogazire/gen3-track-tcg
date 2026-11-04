import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { sumPrices, splitTotals } = require("../src/totals.js");

const prices = { a: { amount: 10, currency: "BRL" }, b: { amount: 5.5, currency: "BRL" }, c: { amount: 3, currency: "USD" } };
const priceFor = (card) => prices[card.id] || null;

test("sumPrices soma só cartas com preço", () => {
  const r = sumPrices([{ id: "a" }, { id: "b" }, { id: "zz" }], priceFor);
  assert.deepEqual(r, { sum: 15.5, currency: "BRL", any: true, count: 2 });
});

test("sumPrices ignora moeda diferente da primeira", () => {
  const r = sumPrices([{ id: "a" }, { id: "c" }], priceFor);
  assert.equal(r.sum, 10);
  assert.equal(r.currency, "BRL");
});

test("sumPrices vazio", () => {
  assert.deepEqual(sumPrices([], priceFor), { sum: 0, currency: "BRL", any: false, count: 0 });
});

test("splitTotals: placeholders são subconjunto do total principal", () => {
  const cards = [
    { id: "a", collected: true },
    { id: "b", collected: true, placeholder: true },
    { id: "c", collected: false, placeholder: true },
    { id: "zz", collected: true, placeholder: true },
  ];
  const { total, placeholders } = splitTotals(cards.filter((c) => c.collected), priceFor);
  assert.equal(total.sum, 15.5);
  assert.equal(placeholders.sum, 5.5);
  assert.equal(placeholders.count, 2); // b e zz (zz sem preço, mas é placeholder)
});

test("splitTotals sem placeholders", () => {
  const { placeholders } = splitTotals([{ id: "a", collected: true }], priceFor);
  assert.equal(placeholders.count, 0);
});

test("placeholders seguem a moeda do total principal (sem câmbio)", () => {
  const precos = { a: { amount: 10, currency: "BRL" }, b: { amount: 5, currency: "USD" }, c: { amount: 3, currency: "BRL" } };
  const cartas = [{ id: "a" }, { id: "b", placeholder: true }, { id: "c", placeholder: true }];
  const { total, placeholders } = splitTotals(cartas, (c) => precos[c.id]);
  assert.equal(total.currency, "BRL");
  assert.equal(total.sum, 13);
  assert.equal(placeholders.currency, "BRL");
  assert.equal(placeholders.sum, 3);
  assert.equal(placeholders.count, 2);
});

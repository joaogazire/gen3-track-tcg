// Somas e posse das cartas (puras, sem DOM) — usadas por script.js e testadas em
// tests/placeholder-total.test.mjs com `node --test`.
(function (root) {
  // Soma os preços das cartas. Moedas diferentes da primeira com preço não se
  // somam (sem câmbio a carta fica fora até ter taxa).
  // `forceCurrency`: só soma cartas nessa moeda (o bloco dos placeholders usa a
  // moeda do total principal, para continuar sendo um subconjunto dele).
  function sumPrices(cards, priceFor, forceCurrency) {
    let sum = 0;
    let currency = forceCurrency || "BRL";
    let any = Boolean(forceCurrency);
    let count = 0;
    cards.forEach((card) => {
      const price = priceFor(card);
      if (!price) return;
      if (!any) currency = price.currency;
      else if (price.currency !== currency) return;
      sum += price.amount;
      any = true;
      count += 1;
    });
    if (forceCurrency && count === 0) any = false;
    return { sum, currency, any, count };
  }

  // `counted` = cartas que entram no total principal. Os placeholders são um
  // SUBCONJUNTO dele (continuam somando no total); `count` é quantas cartas
  // placeholder existem (com ou sem preço) — 0 esconde o bloco.
  function splitTotals(counted, priceFor) {
    const total = sumPrices(counted, priceFor);
    const phCards = counted.filter((card) => card.placeholder);
    const placeholders = sumPrices(phCards, priceFor, total.any ? total.currency : undefined);
    placeholders.count = phCards.length;
    return { total, placeholders };
  }

  // Carta "na coleção" para progresso e filtro de faltantes: placeholder só
  // segura o lugar, então não conta (mas continua somando no total em R$).
  function isOwned(card) {
    return Boolean(card.collected && !card.placeholder);
  }

  function ownedIds(cards) {
    return new Set(cards.filter(isOwned).map((card) => card.id));
  }

  const api = { sumPrices, splitTotals, isOwned, ownedIds };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.EmeraldTotals = api;
})(typeof globalThis !== "undefined" ? globalThis : this);

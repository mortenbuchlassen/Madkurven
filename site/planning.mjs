import { choosePrice, formatAmount, itemName, meals, products } from './meals.mjs?v=2';

export const mealById = Object.fromEntries(meals.map(meal => [meal.id, meal]));

export function ingredientsFor(plan, slot) {
  const amounts = { ...mealById[plan.ids[slot]].ingredients };
  for (const link of plan.links) {
    if (link.slot === slot) amounts[link.key] += mealById[link.to].ingredients[link.key];
    if (link.slot + 1 === slot) delete amounts[link.key];
  }
  return amounts;
}

export function ingredientId(plan, slot, key) {
  return [plan.id, slot, plan.ids[slot], key].join(':');
}

export function ingredientRow(plan, slot, key, amount) {
  return {
    id: ingredientId(plan, slot, key),
    name: itemName(key),
    amount: formatAmount(key, amount),
    quantity: amount,
    productKey: key,
    section: products[key].section,
    meal: mealById[plan.ids[slot]].name,
    bought: false,
  };
}

export function rowReference(row) {
  const [planId, position, mealId, key, extra] = row.id.split(':');
  const slot = Number(position);
  if (!row.meal || (extra && extra !== 'ekstra') || !mealById[mealId] || !Object.hasOwn(products, key) || !Number.isInteger(slot) || slot < 0 || slot > 4) return null;
  return { planId, slot, mealId, key };
}

function rowQuantity(row, plan, ref) {
  if (Number.isFinite(row.quantity) && !row.customized) return row.quantity;
  if (row.customized || plan.ids[ref.slot] !== ref.mealId) return null;
  const amount = ingredientsFor(plan, ref.slot)[ref.key];
  return amount && row.amount === formatAmount(ref.key, amount) ? amount : null;
}

function totalsFor(plan) {
  const quantities = {};
  for (const mealId of plan.ids) {
    for (const [key, quantity] of Object.entries(mealById[mealId].ingredients)) {
      if (!plan.pantry.includes(key)) quantities[key] = (quantities[key] || 0) + quantity;
    }
  }
  return quantities;
}

function onlyOffers(product) {
  return { ...product, prices: product.prices.filter(price => price.advertised) };
}

function eligibleOffers(catalog, date, today) {
  return catalog.map(product => ({
    ...product,
    prices: product.prices.filter(price => price.advertised && price.from <= date && date <= price.through && today <= price.through),
  }));
}

export function planQuote(plan, key, amount) {
  const chosen = plan.appliedOffers?.[key];
  if (chosen) {
    const quote = choosePrice(key, amount, plan.date, [onlyOffers(chosen)]);
    if (quote.advertised) return quote;
  }
  return choosePrice(key, amount, plan.date, plan.offerSnapshot || []);
}

export function quotedPlan(plan) {
  return Object.fromEntries(Object.entries(totalsFor(plan)).map(([key, amount]) => [key, planQuote(plan, key, amount)]));
}

export function newOffers(plan, catalog, today) {
  const eligible = eligibleOffers(catalog, plan.date, today);
  return Object.entries(totalsFor(plan)).flatMap(([key, amount]) => {
    const quote = choosePrice(key, amount, plan.date, eligible);
    if (!quote.advertised) return [];
    const current = planQuote(plan, key, amount);
    if (current.advertised && quote.productId === current.productId &&
        quote.price === current.price && quote.pack === current.pack && quote.total === current.total) return [];
    return [{ key, quote, product: eligible.find(product => product.id === quote.productId) }];
  });
}

export function packageGroups(items, plans, today) {
  const plansById = new Map(plans.map(plan => [plan.id, plan]));
  const groups = new Map();
  const quotes = new Map(plans.map(plan => [plan.id, quotedPlan(plan)]));
  for (const row of items) {
    if (row.bought) continue;
    const ref = rowReference(row);
    const plan = ref && plansById.get(ref.planId);
    if (!plan) continue;
    const amount = rowQuantity(row, plan, ref);
    if (!amount) continue;
    const { key } = ref;
    const quoted = quotes.get(plan.id)[key] || planQuote(plan, key, amount);
    const quote = quoted.through && quoted.through < today ? choosePrice(key, amount, today, []) : quoted;
    const valid = quote.advertised;
    const signature = [row.section, key, valid ? quote.productId : (quote.estimate ? 'estimate' : quote.productId), quote.pack,
      valid ? quote.from : '', valid ? quote.through : ''].join(':');
    if (!groups.has(signature)) groups.set(signature, { key, quote, amount: 0, ids: [], valid });
    const group = groups.get(signature);
    group.amount += amount;
    group.ids.push(row.id);
  }
  const packages = new Map();
  for (const { key, quote, amount, ids, valid } of groups.values()) {
    packages.set(ids[0], {
      key,
      count: Math.ceil(amount / quote.pack),
      size: quote.pack,
      amount,
      product: valid ? quote.name : null,
      entries: ids.length,
    });
  }
  return packages;
}

function plannedRows(plan) {
  return plan.ids.flatMap((_, slot) => Object.entries(ingredientsFor(plan, slot))
    .filter(([key]) => !plan.pantry.includes(key))
    .map(([key, amount]) => ingredientRow(plan, slot, key, amount)));
}

export function planChanges(before, after, items) {
  const oldRows = new Map(plannedRows(before).map(row => [row.id, row]));
  const nextRows = new Map(plannedRows(after).map(row => [row.id, row]));
  const removals = [];
  const retained = [];
  const credits = new Map();
  const already = new Set(items.map(row => row.id));

  for (const row of items) {
    const ref = rowReference(row);
    if (ref?.planId !== before.id) continue;
    const sourceId = row.id.replace(/:ekstra$/, '');
    const previous = oldRows.get(sourceId);
    // Older versions allowed users to send a pantry item to the list explicitly.
    if (!previous && before.ids[ref.slot] !== ref.mealId) continue;
    const next = nextRows.get(sourceId);
    if (next && (previous?.quantity ?? rowQuantity(row, before, ref)) === next.quantity) continue;
    if (row.bought || row.customized || rowQuantity(row, before, ref) === null) {
      retained.push(row);
      const amount = rowQuantity(row, before, ref);
      if (row.bought && amount) credits.set(ref.key, (credits.get(ref.key) || 0) + amount);
    } else {
      removals.push(row);
      already.delete(row.id);
    }
  }

  const additions = [];
  for (const row of nextRows.values()) {
    const previous = oldRows.get(row.id);
    if (previous?.quantity === row.quantity || (already.has(row.id) && !items.some(existing => existing.id === row.id && existing.bought))) continue;
    const key = row.productKey;
    const credit = credits.get(key) || 0;
    const quantity = Math.max(0, row.quantity - credit);
    if (credit) credits.set(key, Math.max(0, credit - row.quantity));
    if (!quantity) continue;
    // Keep an already checked-off row and add only the outstanding amount alongside it.
    if (already.has(row.id)) row.id += ':ekstra';
    additions.push({ ...row, quantity, amount: formatAmount(key, quantity) });
  }
  return { removals, additions, retained };
}

export function samePlanContent(left, right) {
  return Boolean(left && right && JSON.stringify(left.ids) === JSON.stringify(right.ids) && JSON.stringify(left.links) === JSON.stringify(right.links));
}

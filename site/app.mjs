import { route, days, products, meals, pairs, staples, dateKey, monday, generate, planTotals, formatAmount, itemName, matchesProduct } from './meals.mjs?v=2';
import { units, suggest, categoryFor, amountDefault } from './groceries.mjs?v=2';
import { ingredientsFor, ingredientId, ingredientRow, mealById, newOffers, packageGroups, planChanges,
  quotedPlan, samePlanContent } from './planning.mjs';

const $ = selector => document.querySelector(selector);
const syncUrl = (window.MADKURVEN_SYNC_URL || '').replace(/\/$/, '');
const localKey = 'madkurven:v1';
const db = { items: [], route: [...route], plans: [] };
let state = readLocal();
let token = '';
let revision = 0;
let ready = false;
let writes = Promise.resolve();
let pending = 0;
let catalog = [];
let catalogLoaded = false;
let catalogCheckedAt = 0;
let activePlan = state.plans[0]?.id;
let tab = 'list';
let toastTimer;
const expanded = new Set();
const ingredientSelection = new Map();
const today = dateKey(new Date());
const weekdays = new Intl.DateTimeFormat('da', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const currency = new Intl.NumberFormat('da', { style: 'currency', currency: 'DKK', maximumFractionDigits: 2 });


function readLocal() {
  try {
    return JSON.parse(localStorage.getItem(localKey)) || structuredClone(db);
  } catch {
    return structuredClone(db);
  }
}

function escape(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function toast(message, error = false) {
  clearTimeout(toastTimer);
  $('#notice').innerHTML = message ? '<p class="notice' + (error ? ' error' : '') + '">' + escape(message) + '</p>' : '';
  if (message && !error) toastTimer = setTimeout(() => toast(''), 4500);
}

async function request(method, payload, key = token) {
  const response = await fetch(syncUrl + '/household', {
    method,
    headers: { Authorization: 'Bearer ' + key, ...(payload ? { 'Content-Type': 'application/json' } : {}) },
    body: payload ? JSON.stringify(payload) : undefined,
    cache: 'no-store',
    signal: AbortSignal.timeout(9000),
  });
  const result = await response.json();
  if (!response.ok) throw Object.assign(new Error('Synkronisering mislykkedes.'), { status: response.status });
  return result;
}

async function remoteRefresh() {
  const result = await request('GET');
  if (result.revision > revision && pending === 0) {
    revision = result.revision;
    state = result.contents;
    render();
  }
}

function commit(operation) {
  if (!token && !pending) {
    state = operation(state);
    try {
      localStorage.setItem(localKey, JSON.stringify(state));
    } catch {
      toast('Browseren kunne ikke gemme dine ændringer.', true);
    }
    render();
    return Promise.resolve(true);
  }
  pending++;
  const job = writes.then(async () => {
    if (!token) return false;
    for (let retry = 0; retry < 4; retry++) {
      const current = await request('GET');
      const contents = operation(current.contents);
      try {
        const saved = await request('PUT', { revision: current.revision, contents });
        revision = saved.revision;
        state = contents;
        render();
        return true;
      } catch (error) {
        if (error.status !== 409) throw error;
      }
    }
    throw new Error('Sedlen blev ændret flere gange samtidig.');
  });
  writes = job.catch(() => false);
  return job.catch(() => {
    toast('Ændringen blev ikke gemt. Tjek forbindelsen, og prøv igen.', true);
    return false;
  }).finally(() => pending--);
}

function show(next, focus = true) {
  tab = next;
  for (const section of document.querySelectorAll('main section')) section.hidden = section.id !== next;
  for (const button of document.querySelectorAll('nav button')) {
    if (button.dataset.tab === next) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
  render();
  if (focus) $('main > section:not([hidden]) h1').focus();
  if (next === 'plans') loadCatalog();
}

function categories(selected = 'Øvrigt') {
  return state.route.map(section => '<option' + (section === selected ? ' selected' : '') + '>' + escape(section) + '</option>').join('');
}

function renderList() {
  const section = $('#item-section').value || 'Øvrigt';
  $('#item-section').innerHTML = categories(section);
  const remaining = state.items.filter(item => !item.bought).length;
  $('#list-summary').textContent = remaining + (remaining === 1 ? ' vare tilbage · ' : ' varer tilbage · ') + (token ? 'Fælles seddel' : 'På denne enhed');
  $('#clear').disabled = remaining === state.items.length;
  renderQuickItems();
  const packages = packageGroups(state.items, state.plans, today);
  const groups = state.route.map(category => {
    const items = state.items.filter(item => (state.route.includes(item.section) ? item.section : 'Øvrigt') === category);
    if (!items.length) return '';
    return '<div class="grocery-group"><h2>' + escape(category) + '</h2><ul>' + items.map(item =>
      '<li class="' + (item.bought ? 'bought' : '') + '"><label class="grocery-check"><input type="checkbox" data-bought="' + escape(item.id) + '"' +
      (item.bought ? ' checked' : '') + '><span><strong>' + escape(item.name) + '</strong>' +
      (item.meal ? '<small>' + escape(item.meal) + '</small>' : '') + '</span></label>' +
      '<span class="grocery-amount">' + escape(item.amount) + '</span><button type="button" class="quiet" data-edit="' +
      escape(item.id) + '" aria-label="Redigér ' + escape(item.name) + '">⋯</button>' +
      packageLabel(packages.get(item.id)) + '</li>').join('') + '</ul></div>';
  }).join('');
  $('#grocery-items').innerHTML = groups || '<p class="empty">Tilføj en vare ovenfor, eller vælg ingredienser fra en madplan.</p>';
}

function weekLabel(date) {
  const start = new Date(date + 'T12:00:00Z');
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 4);
  return weekdays.format(start) + '–' + weekdays.format(end) + ' ' + end.getUTCFullYear();
}

function renderHistory() {
  $('#history-items').innerHTML = state.plans.map(plan => '<div class="card history-row"><div><h2>' +
    escape(weekLabel(plan.date)) + '</h2><p class="note">' + escape(plan.ids.map(id => mealById[id].name).join(' · ')) +
    '</p></div><button type="button" class="secondary" data-open-plan="' + escape(plan.id) + '">Åbn</button></div>').join('') ||
    '<p class="empty">Dine madplaner vises her, når du har lavet den første.</p>';
}

function renderRoute() {
  $('#route-items').innerHTML = state.route.map((category, index) => '<li><span>' + escape(category) +
    '</span><button type="button" class="quiet" data-route="' + index + ':-1" aria-label="Flyt ' + escape(category) + ' op"' +
    (index === 0 ? ' disabled' : '') + '>↑</button><button type="button" class="quiet" data-route="' + index +
    ':1" aria-label="Flyt ' + escape(category) + ' ned"' + (index === state.route.length - 1 ? ' disabled' : '') + '>↓</button></li>').join('');
}

function packageLabel(group) {
  if (!group) return '';
  const count = group.count + (group.count === 1 ? ' pakke à ' : ' pakker à ');
  const portions = group.entries > 1 ? ' · ' + formatAmount(group.key, group.amount) + ' i alt til ' + group.entries + ' linjer' : '';
  return '<small class="package-summary">Køb ' + escape(count + formatAmount(group.key, group.size) + portions) +
    (group.product ? ' · ' + escape(group.product) : '') + '</small>';
}

function favorites(current) {
  const values = current.recentItems || current.items.filter(row => !row.meal).map((row, index) => ({
    name: row.name, section: row.section, amount: row.amount || '', count: 1, lastUsed: index,
  }));
  const counts = new Map();
  for (const value of values) {
    const key = value.name.toLocaleLowerCase('da-DK');
    const previous = counts.get(key);
    counts.set(key, { ...value, count: value.count + (previous?.count || 0) });
  }
  return [...counts.values()].sort((a, b) => b.count - a.count || b.lastUsed - a.lastUsed);
}

function renderQuickItems() {
  const section = $('#quick-items');
  const recent = favorites(state).slice(0, 6);
  section.hidden = !recent.length;
  section.innerHTML = recent.length ? '<h2>Tilføj igen</h2><div class="actions">' + recent.map((value, index) =>
    '<button type="button" class="secondary" data-quick-item="' + index + '">' + escape(value.name) +
    (value.amount ? ' · ' + escape(value.amount) : '') + '</button>').join('') + '</div>' : '';
}

function addManualItem(name, section, amount) {
  const item = { id: crypto.randomUUID(), name, section, amount, bought: false };
  const lastUsed = Date.now();
  return commit(current => {
    const recent = favorites(current);
    const key = name.toLocaleLowerCase('da-DK');
    const sameName = value => value.name.toLocaleLowerCase('da-DK') === key;
    const previous = recent.find(sameName);
    recent.unshift({ name, section, amount, lastUsed, count: (previous?.count || 0) + 1 });
    return { ...current, items: [...current.items, item], recentItems: recent.filter((value, index) => index === 0 || !sameName(value)).slice(0, 40) };
  });
}

function renderMeal(plan, meal, slot, totals) {
  const reserves = plan.links.find(link => link.slot === slot);
  const reuses = plan.links.find(link => link.slot + 1 === slot);
  const ingredients = Object.entries(ingredientsFor(plan, slot));
  const savedAmount = reserves && formatAmount(reserves.key, mealById[reserves.to].ingredients[reserves.key]);
  const html = ingredients.map(([key, amount]) => {
    const price = totals[key];
    const labels = [];
    if (plan.pantry.includes(key)) labels.push('Hjemme');
    if (state.items.some(item => item.id === ingredientId(plan, slot, key))) labels.push('På sedlen');
    if (price?.advertised) {
      labels.push('Tilbud · ' + currency.format(price.price) + ' pr. pakke');
      if (price.organic) labels.push('Økologisk');
      if (price.freeRange) labels.push('Friland');
    }
    const checked = ingredientSelection.get(ingredientId(plan, slot, key));
    return '<li><label><input type="checkbox" data-ingredient="' + key + '"' + (checked ? ' checked' : '') +
      '><span>' + escape(itemName(key)) + ' · ' + escape(formatAmount(key, amount)) + '</span><small>' + escape(labels.join(' · ')) + '</small></label></li>';
  }).join('');
  const steps = [...meal.steps];
  if (reuses) {
    if (meal.id === 'frittata') steps[0] = 'Skær de gemte kartofler i tern. Pisk æggene med salt.';
    else steps[reuses.replaceStep ?? 0] = reuses.use;
  }
  if (reserves?.key === 'mince') steps[0] += ' Brun kødet til begge retter nu.';
  if (reserves?.key === 'chicken') steps[1] += ' Tilbered også kyllingen til i morgen.';
  if (reserves && !['mince', 'chicken'].includes(reserves.key)) {
    steps[0] = 'Brug hele den angivne mængde af ' + products[reserves.key].name.toLowerCase() + ' til de to retter. ' + steps[0];
  }
  return '<details class="meal" data-slot="' + slot + '"' + (expanded.has(slot) ? ' open' : '') +
    '><summary><span class="meal-day">' + days[slot] + '</span><strong>' + escape(meal.name) + '</strong>' +
    (meal.veg ? '<span class="tag">Vegetarisk</span>' : '') + (reuses ? '<span class="tag">Bruger rester</span>' : '') +
    '<span class="note">' + meal.time + ' min.</span></summary><div class="meal-body">' +
    (reserves ? '<p class="recipe-note">' + escape(reserves.store) + ' Sæt ' + escape(savedAmount) + ' af til i morgen.</p>' : '') +
    (reuses ? '<p class="recipe-note">' + escape(reuses.use) + ' Brug ' + escape(formatAmount(reuses.key, meal.ingredients[reuses.key])) +
      ' fra ' + escape(days[reuses.slot].toLowerCase()) + '.</p>' : '') +
    '<h3>Ingredienser</h3><ul class="ingredients">' + html + '</ul><h3>Sådan gør du</h3><ol>' +
    steps.map(step => '<li>' + escape(step) + '</li>').join('') + '</ol><div class="actions">' +
    '<button class="primary" type="button" data-add-meal="' + slot + '">Tilføj valgte varer</button>' +
    '<button class="secondary" type="button" data-replace="' + slot + '">Skift ret</button>' +
    (reserves || reuses ? '<button class="quiet" type="button" data-unlink="' + (reserves || reuses).slot + '">Planlæg uden rester</button>' : '') +
    '</div></div></details>';
}

function renderPlan() {
  const plan = state.plans.find(item => item.id === activePlan);
  if (!plan) {
    $('#plan-result').innerHTML = '<div class="empty" style="margin-top: 20px">Vælg en uge og de basisvarer, I har hjemme.</div>';
    return;
  }
  const totals = quotedPlan(plan);
  const suggested = newOffers(plan, catalog, today);
  const quotes = Object.values(totals);
  const total = quotes.reduce((sum, price) => sum + price.total, 0);
  const hasOffers = quotes.some(quote => quote.advertised);
  const estimated = quotes.filter(price => price.estimate).length;
  const lines = Object.entries(totals).map(([key, quote]) => '<li>' + escape(quote.estimate ? itemName(key) : quote.name) + ' · ' +
    quote.count + ' × ' + escape(formatAmount(key, quote.pack)) + ' · ' + currency.format(quote.total) +
    (quote.estimate ? ' (skøn)' : quote.advertised ? ' (tilbud' + (quote.extraCount ? ', ' + quote.extraCount + ' til normalpris' : '') + ')' : ' (normalpris)') + '</li>').join('');
  $('#plan-result').innerHTML = '<article class="week"><div class="week-head"><div><h2>' + escape(weekLabel(plan.date)) +
    '</h2><p class="note">' + (hasOffers ? 'Tilbud gældende mandag i den valgte uge' :
    catalogLoaded ? 'REMA-varer uden registrerede tilbud for ugen' : 'Tilbud er ikke indlæst') +
    '</p></div><div class="week-total"><strong>' + (estimated ? 'Ca. ' : '') + currency.format(total) +
    '</strong><p class="note">Hele pakker' + (estimated ? ' · ' + estimated + ' varer med prisskøn' : '') + '</p></div></div>' +
    (suggested.length ? '<div class="offer-panel"><p>' + suggested.length +
      (suggested.length === 1 ? ' nyt tilbud matcher din madplan.' : ' nye tilbud matcher din madplan.') +
      '</p><button class="secondary" type="button" data-review-offers>Se nye tilbud</button></div>' : '') +
    '<details><summary>Se prisoverslag pr. vare</summary><ul>' + lines + '</ul></details>' +
    plan.ids.map((id, slot) => renderMeal(plan, mealById[id], slot, totals)).join('') + '</article>';
}

function render() {
  if (!ready) return;
  if (tab === 'list') renderList();
  if (tab === 'plans') renderPlan();
  if (tab === 'history') renderHistory();
  if (tab === 'route') renderRoute();
}

function modal(title, content) {
  $('#dialog-content').innerHTML = '<h2 id="modal-title">' + escape(title) + '</h2>' + content;
  if (!$('#modal').open) $('#modal').showModal();
}

function dismissModal() {
  $('#modal').close();
}

function itemEditor(id) {
  const item = state.items.find(value => value.id === id);
  if (!item) return;
  modal('Redigér vare', '<form id="edit-item"><div class="dialog-fields"><label for="edit-name">Vare</label><input id="edit-name" name="name" required maxlength="100" value="' +
    escape(item.name) + '"><label for="edit-amount">Mængde</label><input id="edit-amount" name="amount" maxlength="40" value="' +
    escape(item.amount) + '"><label for="edit-section">Afdeling</label><select name="section" id="edit-section">' + categories(item.section) +
    '</select></div><div class="actions"><button type="submit" class="primary">Gem</button><button type="button" data-delete-item class="secondary">Fjern vare</button>' +
    '<button type="button" data-close class="quiet">Luk</button></div></form>');
  $('#edit-item').addEventListener('submit', event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    data.name = data.name.trim();
    if (!data.name) return;
    dismissModal();
    commit(current => ({ ...current, items: current.items.map(row => row.id === id ? { ...row, ...data, ...(row.meal ? { customized: true } : {}) } : row) }));
  });
  $('[data-delete-item]').addEventListener('click', () => {
    dismissModal();
    commit(current => ({ ...current, items: current.items.filter(row => row.id !== id) }));
  });
}

function updateMeal(slot, mode) {
  const plan = state.plans.find(value => value.id === activePlan);
  if (!plan) return;
  const pair = plan.links.find(link => [link.slot, link.slot + 1].includes(slot));
  const original = mealById[plan.ids[slot]];
  const options = meals.filter(meal => meal.veg === original.veg && !plan.ids.includes(meal.id));
  const catalogForWeek = catalog.length ? catalog : (plan.offerSnapshot || []);
  const score = meal => Object.entries(meal.ingredients).reduce((sum, [key]) => {
    const one = planTotals({ ...plan, ids: [meal.id] }, catalogForWeek)[key];
    return sum + (one?.advertised ? 1 : 0);
  }, 0);
  const replacement = options.sort((a, b) => score(b) - score(a) || Math.random() - 0.5)[0];
  const next = structuredClone(plan);
  if (mode === 'pair' && pair) {
    const two = pairs.filter(candidate => candidate.from !== pair.from || candidate.to !== pair.to)
      .find(candidate => [candidate.from, candidate.to].every((id, i) => mealById[id].veg === mealById[plan.ids[pair.slot + i]].veg &&
        !plan.ids.some((existing, position) => existing === id && position !== pair.slot && position !== pair.slot + 1)));
    if (two) {
      next.ids.splice(pair.slot, 2, two.from, two.to);
      next.links = [{ ...two, slot: pair.slot }];
    } else {
      next.ids[slot] = replacement.id;
      const other = pair.slot === slot ? slot + 1 : slot - 1;
      const partner = meals.find(meal => meal.veg === mealById[plan.ids[other]].veg && meal.id !== replacement.id && !plan.ids.includes(meal.id));
      next.ids[other] = partner.id;
      next.links = [];
    }
  } else {
    next.ids[slot] = replacement.id;
    if (pair) next.links = next.links.filter(link => link.slot !== pair.slot);
  }
  reviewPlanChange(plan, next);
}

function reviewPlanChange(before, after) {
  const change = planChanges(before, after, state.items);
  const changes = before.ids.flatMap((id, slot) => id === after.ids[slot] ? [] :
    ['<li><strong>' + days[slot] + '</strong> · ' + escape(mealById[id].name) + ' bliver til ' +
      escape(mealById[after.ids[slot]].name) + '</li>']);
  const listPreview = (rows, action, checked) => '<div class="change-list">' + rows.map((row, index) =>
    '<label><input type="checkbox" name="' + action + '" value="' + index + '"' + (checked ? ' checked' : '') +
    '><span>' + escape(row.name) + ' · ' + escape(row.amount) + '<small>' + escape(row.meal) + '</small></span></label>').join('') + '</div>';
  const linkedItems = change.removals.length > 0 || change.retained.length > 0;
  modal(changes.length ? 'Godkend retsskift' : 'Planlæg uden rester',
    (changes.length ? '<ul>' + changes.join('') + '</ul>' :
      '<p>Mængderne fordeles på de to retter, så de kan tilberedes hver for sig.</p>') +
    '<form id="plan-change"><p>Vælg, hvad der skal opdateres på indkøbssedlen.</p>' +
    (change.removals.length ? '<h3>Fjern fra sedlen</h3>' + listPreview(change.removals, 'remove', true) : '') +
    (change.additions.length ? '<h3>Tilføj til sedlen</h3>' + listPreview(change.additions, 'add', linkedItems) : '') +
    (change.retained.length ? '<p class="note">Varer, der er købt eller redigeret manuelt, bliver på sedlen.</p>' : '') +
    '<div class="actions"><button type="submit" class="primary">Gem ændringer</button>' +
    (change.removals.length || change.additions.length ? '<button type="button" class="secondary" id="save-plan-only">Gem kun madplanen</button>' : '') +
    '<button type="button" class="quiet" data-close>Annullér</button></div></form>');

  const save = async includeList => {
    const form = $('#plan-change');
    const data = new FormData(form);
    const remove = includeList ? data.getAll('remove').map(index => change.removals[Number(index)]) : [];
    const add = includeList ? data.getAll('add').map(index => change.additions[Number(index)]) : [];
    let conflict = false;
    for (const button of form.querySelectorAll('button')) button.disabled = true;
    const saved = await commit(current => {
      const currentPlan = current.plans.find(plan => plan.id === before.id);
      const currentChanges = currentPlan && planChanges(currentPlan, after, current.items);
      const canRemove = remove.every(row => currentChanges?.removals.some(value =>
        row.id === value.id && row.name === value.name && row.amount === value.amount && row.section === value.section));
      const canAdd = add.every(row => currentChanges?.additions.some(value => row.id === value.id && row.quantity === value.quantity));
      conflict = !samePlanContent(currentPlan, before) || !canRemove || !canAdd;
      if (conflict) return current;
      const removed = new Set(remove.map(row => row.id));
      const kept = current.items.filter(row => !removed.has(row.id));
      return {
        ...current,
        items: [...kept, ...add.filter(row => !kept.some(value => value.id === row.id))],
        plans: current.plans.map(value => value.id === before.id ? { ...value, ids: after.ids, links: after.links } : value),
      };
    });
    if (saved) {
      dismissModal();
      toast(conflict ? 'Madplanen eller sedlen er ændret. Åbn ændringen igen.' :
        includeList && (remove.length || add.length) ? 'Madplanen og indkøbssedlen er opdateret.' : 'Madplanen er opdateret.', conflict);
    } else {
      for (const button of form.querySelectorAll('button')) button.disabled = false;
    }
  };

  $('#plan-change').addEventListener('submit', event => { event.preventDefault(); save(true); });
  $('#save-plan-only')?.addEventListener('click', () => save(false));
}

function unlinkLeftovers(slot) {
  const plan = state.plans.find(value => value.id === activePlan);
  if (!plan) return;
  reviewPlanChange(plan, { ...plan, links: plan.links.filter(link => link.slot !== slot) });
}

function reviewOffers() {
  const plan = state.plans.find(value => value.id === activePlan);
  if (!plan) return;
  const offers = newOffers(plan, catalog, today);
  if (!offers.length) return;
  modal('Nye tilbud til madplanen',
    '<form id="offer-selection"><p>Vælg de tilbud, I vil bruge til de retter, der allerede er i planen.</p><div class="change-list">' +
    offers.map(({ key, quote }) => '<label><input type="checkbox" name="offer" value="' + escape(key) +
      '><span><strong>' + escape(itemName(key)) + '</strong><small>' + escape(quote.name) + ' · ' +
      escape(formatAmount(key, quote.pack)) + ' · ' + currency.format(quote.price) + ' pr. pakke' +
      (quote.organic ? ' · Økologisk' : '') + (quote.freeRange ? ' · Friland' : '') + '</small></span></label>').join('') + '</div>' +
    '<div class="actions"><button type="submit" class="primary">Brug valgte tilbud</button>' +
    '<button type="button" class="quiet" data-close>Luk</button></div></form>');

  $('#offer-selection').addEventListener('submit', async event => {
    event.preventDefault();
    const keys = new Set(new FormData(event.target).getAll('offer'));
    if (!keys.size) return;
    let applied = false;
    const saved = await commit(current => {
      const currentPlan = current.plans.find(value => value.id === plan.id);
      const available = currentPlan ? newOffers(currentPlan, catalog, today) : [];
      const selected = available.filter(({ key, quote }) => keys.has(key) &&
        offers.some(value => value.key === key && value.quote.productId === quote.productId &&
          value.quote.price === quote.price && value.quote.pack === quote.pack));
      applied = selected.length === keys.size;
      if (!applied) return current;
      const choices = Object.fromEntries(selected.map(({ key, product }) => [key, product]));
      return { ...current, plans: current.plans.map(value => value.id === plan.id ?
        { ...value, appliedOffers: { ...value.appliedOffers, ...choices } } : value) };
    });
    if (saved) {
      dismissModal();
      toast(applied ? 'De valgte tilbud er tilføjet til madplanens varekøb.' : 'Tilbuddene er ændret. Åbn tilbudslisten igen.', !applied);
    }
  });
}


function replaceMeal(slot) {
  const plan = state.plans.find(value => value.id === activePlan);
  const pair = plan?.links.find(link => [link.slot, link.slot + 1].includes(slot));
  if (!pair) return updateMeal(slot, 'one');
  modal('De to retter deler rester', '<p>' + days[pair.slot + 1] + ' bruger rester fra ' + days[pair.slot].toLowerCase() +
    '. Vælg, hvad der skal ske, når du skifter ret.</p><div class="actions"><button class="primary" type="button" data-swap="one">Skift én ret, og fjern restekoblingen</button>' +
    '<button class="secondary" type="button" data-swap="pair">Skift begge retter</button><button class="quiet" type="button" data-close>Annullér</button></div>');
  for (const button of document.querySelectorAll('[data-swap]')) button.addEventListener('click', () => updateMeal(slot, button.dataset.swap));
}

function addIngredients(slot, details) {
  const keys = [...details.querySelectorAll('[data-ingredient]:checked')].map(input => input.dataset.ingredient);
  if (!keys.length) return toast('Vælg mindst én ingrediens til indkøbssedlen.', true);
  const plan = state.plans.find(value => value.id === activePlan);
  if (!plan) return;
  const amounts = ingredientsFor(plan, slot);
  const added = keys.map(key => ingredientRow(plan, slot, key, amounts[key]));
  keys.forEach(key => ingredientSelection.delete(ingredientId(plan, slot, key)));
  commit(current => ({ ...current, items: [...current.items, ...added.filter(item => !current.items.some(row => row.id === item.id))] }))
    .then(saved => { if (saved) toast('De valgte varer er på indkøbssedlen.'); });
}

async function share() {
  if (!syncUrl) {
    modal('Fælles indkøbsseddel', '<p>Synkronisering er endnu ikke forbundet. Du kan afprøve listen på denne enhed.</p><button class="secondary" type="button" data-close>Luk</button>');
    return;
  }
  if (!token) {
    const key = Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, '0')).join('');
    $('#share').disabled = true;
    try {
      const result = await request('POST', { contents: state }, key);
      revision = result.revision;
      token = key;
      localStorage.setItem(localKey + ':token', token);
      history.replaceState(null, '', '#' + token);
      render();
    } catch {
      toast('Det private link kunne ikke oprettes. Prøv igen.', true);
      return;
    } finally {
      $('#share').disabled = false;
    }
  }
  const url = new URL(location.href);
  url.hash = token;
  modal('Del det private link', '<p>Linket giver adgang til jeres indkøbsseddel og madplaner. Del det med den anden i husstanden.</p>' +
    '<label for="private-link">Privat link</label><input id="private-link" readonly value="' + escape(url.toString()) + '">' +
    '<div class="actions"><button class="primary" type="button" id="copy">Kopiér link</button><button class="quiet" type="button" data-close>Luk</button></div>');
  $('#copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(url);
      $('#copy').textContent = 'Kopieret';
    } catch {
      $('#private-link').select();
    }
  });
}

const nameField = $('#item-name');
const unitField = $('#item-unit');
const amountField = $('#item-amount');
const sectionField = $('#item-section');
const suggestionsList = $('#item-suggestions');
let suggestions = [];
let focusedSuggestion = -1;
let quantityTouched = false;

unitField.innerHTML = Object.keys(units).map(unit => '<option>' + escape(unit) + '</option>').join('');

function closeSuggestions() {
  suggestionsList.hidden = true;
  focusedSuggestion = -1;
  nameField.setAttribute('aria-expanded', 'false');
  nameField.removeAttribute('aria-activedescendant');
}

function renderSuggestions() {
  suggestionsList.innerHTML = suggestions.map((product, index) => '<li role="option" id="suggestion-' + index +
    '" data-suggestion="' + index + '" aria-selected="' + (index === focusedSuggestion) + '"><strong>' + escape(product.name) +
    '</strong><small>' + escape(product.section) + '</small></li>').join('');
  suggestionsList.hidden = suggestions.length === 0;
  nameField.setAttribute('aria-expanded', String(suggestions.length > 0));
  if (focusedSuggestion >= 0) {
    nameField.setAttribute('aria-activedescendant', 'suggestion-' + focusedSuggestion);
    $('#suggestion-' + focusedSuggestion).scrollIntoView({ block: 'nearest' });
  } else {
    nameField.removeAttribute('aria-activedescendant');
  }
}

function updateItemDefaults(product) {
  sectionField.value = product?.section || 'Øvrigt';
  if (!quantityTouched && product?.unit) {
    unitField.value = product.unit;
    amountField.value = '';
  }
}

function selectSuggestion(index) {
  const product = suggestions[index];
  if (!product) return;
  nameField.value = product.name;
  updateItemDefaults(product);
  closeSuggestions();
}

nameField.addEventListener('input', () => {
  focusedSuggestion = -1;
  suggestions = suggest(nameField.value, [...state.items, ...(state.recentItems || [])]);
  updateItemDefaults(categoryFor(nameField.value, suggestions));
  renderSuggestions();
});
nameField.addEventListener('focus', () => {
  suggestions = suggest(nameField.value, [...state.items, ...(state.recentItems || [])]);
  renderSuggestions();
});
nameField.addEventListener('blur', closeSuggestions);
nameField.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeSuggestions();
    return;
  }
  if (suggestions.length && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
    event.preventDefault();
    const direction = event.key === 'ArrowDown' ? 1 : -1;
    const start = focusedSuggestion < 0 && direction < 0 ? 0 : focusedSuggestion;
    focusedSuggestion = (start + direction + suggestions.length) % suggestions.length;
    renderSuggestions();
  }
  if (event.key === 'Enter' && !suggestionsList.hidden && focusedSuggestion >= 0) {
    event.preventDefault();
    selectSuggestion(focusedSuggestion);
  }
});
suggestionsList.addEventListener('pointerdown', event => event.preventDefault());
suggestionsList.addEventListener('click', event => {
  const row = event.target.closest('[data-suggestion]');
  if (row) selectSuggestion(Number(row.dataset.suggestion));
});
amountField.addEventListener('input', () => { quantityTouched = true; });
unitField.addEventListener('change', () => {
  quantityTouched = true;
  if (amountField.value) amountField.value = amountDefault(unitField.value);
});
$('.quantity').addEventListener('click', event => {
  const step = event.target.closest('[data-step]');
  if (!step) return;
  quantityTouched = true;
  const increment = units[unitField.value];
  const current = Number(amountField.value) || 0;
  const next = current + increment * Number(step.dataset.step);
  if (!current && next < 0) return;
  amountField.value = next > 0 ? Number(Math.min(9999, next).toFixed(2)) : '';
});

$('#add-item').addEventListener('submit', event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.target));
  const name = data.name.trim();
  if (!name) return;
  const quantity = data.quantity ? new Intl.NumberFormat('da', { maximumFractionDigits: 2 }).format(Number(data.quantity)) : '';
  const singular = { poser: 'pose', dåser: 'dåse', flasker: 'flaske' };
  const unit = Number(data.quantity) === 1 ? singular[data.unit] || data.unit : data.unit;
  addManualItem(name, data.section, quantity ? quantity + ' ' + unit : '').then(saved => {
    if (saved) {
      event.target.reset();
      sectionField.value = 'Øvrigt';
      quantityTouched = false;
      closeSuggestions();
      nameField.focus();
    }
  });
});

$('#grocery-items').addEventListener('change', event => {
  const id = event.target.dataset.bought;
  const bought = event.target.checked;
  if (id) commit(current => ({ ...current, items: current.items.map(item => item.id === id ? { ...item, bought } : item) }));
});

$('#clear').addEventListener('click', () => {
  const checked = new Set(state.items.filter(item => item.bought).map(item => item.id));
  commit(current => ({ ...current, items: current.items.filter(item => !checked.has(item.id) || !item.bought) }));
});

$('#plan-maker').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.target);
  const date = monday(data.get('date'));
  const id = crypto.randomUUID();
  const previousActive = activePlan;
  const pantry = data.getAll('pantry');
  const offerSnapshot = catalog.filter(item =>
    Object.values(products).some(product => matchesProduct(product, item)) &&
    item.prices.some(price => price.advertised && price.from <= date && price.through >= date));
  activePlan = id;
  expanded.clear();
  ingredientSelection.clear();
  commit(current => {
    const previous = current.plans.slice(0, 4).flatMap(value => value.generatedIds || value.ids);
    const plan = { ...generate(date, pantry, catalog, previous), id, offerSnapshot };
    return { ...current, plans: [plan, ...current.plans] };
  }).then(saved => {
    if (saved) {
      for (const input of $('#pantry').querySelectorAll('input')) input.checked = false;
    } else {
      activePlan = previousActive;
      render();
    }
  });
});

$('#plan-result').addEventListener('change', event => {
  if (!event.target.dataset.ingredient) return;
  const plan = state.plans.find(value => value.id === activePlan);
  const slot = Number(event.target.closest('details').dataset.slot);
  if (plan) ingredientSelection.set(ingredientId(plan, slot, event.target.dataset.ingredient), event.target.checked);
});

$('#plan-result').addEventListener('toggle', event => {
  if (event.target.dataset.slot === undefined || !event.target.isConnected) return;
  const slot = Number(event.target.dataset.slot);
  if (event.target.open) expanded.add(slot);
  else expanded.delete(slot);
}, true);

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const data = button.dataset;
  if (data.tab) show(data.tab);
  if (data.edit) itemEditor(data.edit);
  if (data.close !== undefined) dismissModal();
  if (data.openPlan) {
    activePlan = data.openPlan;
    expanded.clear();
    show('plans');
  }
  if (data.addMeal !== undefined) addIngredients(Number(data.addMeal), button.closest('details'));
  if (data.replace !== undefined) replaceMeal(Number(data.replace));
  if (data.unlink !== undefined) unlinkLeftovers(Number(data.unlink));
  if (data.reviewOffers !== undefined) reviewOffers();
  if (data.quickItem !== undefined) {
    const item = favorites(state)[Number(data.quickItem)];
    if (item) addManualItem(item.name, item.section, item.amount);
  }
  if (data.route) {
    const [index, direction] = data.route.split(':').map(Number);
    const category = state.route[index];
    commit(current => {
      const order = [...current.route];
      const position = order.indexOf(category);
      const next = position + direction;
      if (next < 0 || next >= order.length) return current;
      [order[position], order[next]] = [order[next], order[position]];
      return { ...current, route: order };
    });
  }
});
$('#share').addEventListener('click', share);
$('#home').addEventListener('click', event => { event.preventDefault(); show('list'); });
$('#plan-date').value = today;
$('#pantry').innerHTML = staples.map(key => '<label><input type="checkbox" name="pantry" value="' + key + '"> ' +
  escape(itemName(key)) + '</label>').join('');

function loadCatalog() {
  if (Date.now() - catalogCheckedAt < 5 * 60 * 1000) return;
  catalogCheckedAt = Date.now();
  fetch('./offers.json', { cache: 'no-cache', signal: AbortSignal.timeout(6000) }).then(response => {
    if (!response.ok) throw new Error('Tilbud kunne ikke hentes.');
    return response.json();
  }).then(data => {
    catalog = data.products;
    catalogLoaded = true;
    if (tab === 'plans') render();
  }).catch(() => { catalogCheckedAt = 0; });
}

async function start() {
  loadCatalog();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && tab === 'plans') loadCatalog();
  });
  if (syncUrl) {
    const fromLink = location.hash.slice(1);
    const existing = fromLink || localStorage.getItem(localKey + ':token');
    if (/^[a-f0-9]{64}$/.test(existing || '')) {
      try {
        const result = await request('GET', undefined, existing);
        state = result.contents;
        token = existing;
        revision = result.revision;
        activePlan = state.plans[0]?.id;
        localStorage.setItem(localKey + ':token', token);
        history.replaceState(null, '', '#' + token);
      } catch {
        toast('Det fælles link kunne ikke åbnes. Listen her vises kun på denne enhed.', true);
      }
    }
    setInterval(() => {
      if (token && pending === 0 && !document.hidden) remoteRefresh().catch(() => {});
    }, 5000);
    document.addEventListener('visibilitychange', () => {
      if (token && pending === 0 && !document.hidden) remoteRefresh().catch(() => {});
    });
  }
  ready = true;
  show('list', false);
}

start();

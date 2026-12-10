export const route = ['Frugt og grønt', 'Brød', 'Kolonial', 'Kød og fisk', 'Køl', 'Frost', 'Øvrigt'];
export const days = ['Mandag', 'Tirsdag', 'Onsdag', 'Torsdag', 'Fredag'];
const item = (name, section, unit, pack, price, match) => ({ name, section, unit, pack, price, match });
export const products = {
  potato: item('Kartofler', route[0], 'g', 1000, 17, /^(?:øko\.? )?kartofler$/i),
  carrot: item('Gulerødder', route[0], 'g', 1000, 13, /^(?:øko\.? )?(?:snack )?gulerødder$/i),
  onion: item('Løg', route[0], 'g', 750, 13, /^(?:øko\.? )?(?:gule )?løg$/i),
  pepper: item('Peberfrugt', route[0], 'stk.', 3, 21, /^(?:øko\.? )?(?:snack)?peberfrugt(?:er)?$/i),
  cucumber: item('Agurk', route[0], 'stk.', 1, 11, /^agurk$/i),
  lemon: item('Citron', route[0], 'stk.', 1, 5, /^(?:øko\.? )?citron(?:er)?$/i),
  garlic: item('Hvidløg', route[0], 'stk.', 3, 12),
  wraps: item('Tortillawraps', route[1], 'stk.', 6, 16, /^(?:hvede)?tortilla(?: wraps|s)?$/i),
  rice: item('Ris', route[2], 'g', 1000, 22, /^(?:basmati|jasmin)ris$/i),
  pasta: item('Pasta', route[2], 'g', 500, 12, /^(?:øko\.? )?(?:pasta|penne|fusilli|spaghetti)$/i),
  tomato: item('Hakkede tomater', route[2], 'g', 400, 8, /^(?:øko\.? )?hakkede tomater$/i),
  beans: item('Kidneybønner', route[2], 'g', 240, 9),
  chickpea: item('Kikærter', route[2], 'g', 240, 9),
  lentil: item('Røde linser', route[2], 'g', 400, 19, /^(?:øko\.? )?røde linser$/i),
  coconut: item('Kokosmælk', route[2], 'ml', 400, 13, /^(?:øko\.? )?kokosmælk$/i),
  oil: item('Madolie', route[2], 'ml', 500, 23, /^(?:rapsolie|solsikkeolie|(?:eks\. )?jomfru olivenolie)$/i),
  salt: item('Salt', route[2], 'g', 500, 6),
  paprika: item('Mild paprika', route[2], 'g', 35, 13),
  curry: item('Mild karry', route[2], 'g', 35, 14),
  flour: item('Hvedemel', route[2], 'g', 1000, 11),
  chicken: item('Kyllingebryst', route[3], 'g', 450, 42, /^(?:fersk(?:e)? )?kyllingebryst(?:filet(?:er)?)?$/i),
  mince: item('Hakket oksekød', route[3], 'g', 400, 44, /^hakket oksekød$/i),
  pork: item('Hakket grisekød', route[3], 'g', 500, 31, /^(?:hakket|hk\.) (?:grise|svine)kød(?: [0-9–-]+%)?$/i),
  salmon: item('Laksefilet', route[3], 'g', 400, 65, /^laksefilet(?:er)?$/i),
  whitefish: item('Mørksej- eller rødspættefilet', route[3], 'g', 450, 55, /^(?:fersk )?mørksejfilet(?:er)?$|^(?:danske )?rødspættefilet(?:er)?$/i),
  yogurt: item('Yoghurt naturel', route[4], 'g', 500, 16, /^(?:øko\.? )?yoghurt naturel$/i),
  cheese: item('Revet ost', route[4], 'g', 150, 17, /^revet (?:ost|mozzarella)$/i),
  eggs: item('Æg', route[4], 'stk.', 10, 25, /^(?:øko\.? |økologiske )?(?:skrabeæg|æg)$/i),
  peas: item('Ærter, frost', route[5], 'g', 450, 15, /^(?:økologiske |øko\.? )?(?:fine |grønne )?ærter$/i),
};

const recipe = (id, name, veg, time, ingredients, steps) => ({ id, name, veg, time, ingredients, steps });

export const meals = [
  recipe('chicken-tray', 'Ovnbagt kylling med kartofler', false, 40,
    { chicken: 450, potato: 750, carrot: 300, oil: 25, salt: 3, paprika: 4, yogurt: 120, lemon: 1 },
    ['Skær kartofler og gulerødder i mundrette stykker. Vend dem med olie, paprika og salt.', 'Bag grøntsagerne ved 210 °C i ca. 15 minutter. Læg kyllingen på pladen, og bag videre i ca. 20 minutter, til kyllingen er gennemstegt og grøntsagerne møre.', 'Rør yoghurten med citronsaft, og servér den til.']),
  recipe('chicken-wrap', 'Kyllingewraps med sprødt grønt', false, 25,
    { chicken: 350, wraps: 6, cucumber: 1, carrot: 250, yogurt: 160, paprika: 3, oil: 10, salt: 2 },
    ['Skær kylling i strimler, og steg den i olie med paprika og salt, til den er gennemstegt.', 'Skær agurken i stave, og riv gulerødderne.', 'Varm wraps, og sæt kylling, grønt og yoghurt på bordet, så alle kan fylde deres egen.']),
  recipe('beef-pasta', 'Pasta med mild kødsovs', false, 35,
    { mince: 400, pasta: 400, tomato: 800, carrot: 200, onion: 120, oil: 15, salt: 4, cheese: 70 },
    ['Hak løg og riv gulerødder. Svits i olie, tilsæt kødet, og brun det grundigt.', 'Tilsæt tomater og salt, og lad sovsen simre, mens pastaen koger.', 'Servér pastaen med kødsovs og revet ost.']),
  recipe('salmon', 'Citronlaks med kartofler og ærter', false, 35,
    { salmon: 400, potato: 750, peas: 300, lemon: 1, oil: 15, yogurt: 120, salt: 3 },
    ['Sæt kartoflerne over. Læg laksen i et ovnfast fad med citron, olie og salt.', 'Bag ved 190 °C i ca. 15–20 minutter efter tykkelse, til laksen er gennemtilberedt. Kog ærterne efter pakken.', 'Servér med kartofler, ærter og yoghurt rørt med citron.']),
  recipe('whitefish', 'Ovnbagt hvid fisk med kartofler og ærter', false, 35,
    { whitefish: 450, potato: 750, peas: 300, lemon: 1, oil: 15, yogurt: 120, salt: 3 },
    ['Kog kartoflerne. Vend fisken med olie, salt og citron i et ovnfast fad.', 'Bag ved 190 °C, til fisken er gennemtilberedt og let deler sig i flager. Kog ærterne efter pakken.', 'Servér med kartofler, ærter og yoghurt rørt med citron.']),
  recipe('pork-meatballs', 'Frikadeller med kartofler og agurk', false, 40,
    { pork: 500, potato: 700, eggs: 1, flour: 30, onion: 90, cucumber: 1, oil: 15, salt: 4 },
    ['Sæt kartoflerne over. Rør grisekødet med finthakket løg, æg, mel og salt.', 'Form små frikadeller og steg dem i olie ved middel varme, til de er gennemstegte.', 'Skær agurk i stave og servér med frikadeller og kartofler.']),
  recipe('chicken-rice', 'Mild kylling i karry', false, 30,
    { chicken: 450, rice: 300, coconut: 400, carrot: 250, onion: 100, curry: 5, oil: 10, salt: 3 },
    ['Kog risene efter pakken. Skær kylling, løg og gulerødder.', 'Steg kyllingen med olie og karry. Tilsæt løg, gulerødder, kokosmælk og salt.', 'Lad retten simre, til kyllingen er gennemtilberedt og grøntsagerne møre. Servér med ris.']),
  recipe('beef-tacos', 'Bløde tacos med oksekød og grønt', false, 25,
    { mince: 400, wraps: 6, cucumber: 1, pepper: 2, cheese: 100, oil: 10, paprika: 4, salt: 3 },
    ['Skær agurk og peberfrugt i små stykker.', 'Brun oksekødet grundigt med olie, mild paprika og salt.', 'Varm wraps, og servér med skåle med kød, grønt og ost.']),
  recipe('dahl', 'Mild dahl med ris og yoghurt', true, 35,
    { lentil: 250, rice: 280, coconut: 400, tomato: 400, carrot: 180, onion: 100, curry: 5, oil: 15, salt: 3, yogurt: 120 },
    ['Kog risene efter pakken. Hak løg og riv gulerødder.', 'Svits løg og gulerødder med karry. Tilsæt skyllede linser, tomat, kokosmælk og lidt vand.', 'Lad gryden simre, til linserne er møre. Smag til med salt og servér med ris og yoghurt.']),
  recipe('bean-wrap', 'Sprøde bønnewraps med ost', true, 25,
    { beans: 480, wraps: 6, cheese: 150, pepper: 2, cucumber: 1, yogurt: 120, paprika: 4, oil: 10, salt: 3 },
    ['Skyl bønnerne, og steg dem kort med peberfrugt, olie, paprika og salt. Mos dem let.', 'Fordel fyld og ost på wraps, fold dem og rist på en pande, til osten smelter.', 'Skær i trekanter og servér med agurkestave og yoghurt.']),
  recipe('tomato-pasta', 'Tomatpasta med gulerødder og ost', true, 30,
    { pasta: 400, tomato: 800, carrot: 250, onion: 100, garlic: 0.2, cheese: 120, oil: 15, salt: 3 },
    ['Hak løg og hvidløg, riv gulerødderne og svits i olie.', 'Tilsæt tomater og salt, og lad saucen simre, mens pastaen koger.', 'Vend pastaen med saucen og top med revet ost.']),
  recipe('frittata', 'Kartoffelfrittata med ærter', true, 35,
    { potato: 600, eggs: 8, peas: 200, cheese: 80, oil: 15, salt: 3, cucumber: 1 },
    ['Skær kartofler i små tern og kog dem næsten møre. Pisk æggene med salt.', 'Hæld æg, kartofler og ærter i en oliesmurt form, og drys med ost.', 'Bag ved 190 °C, til æggemassen har sat sig. Servér med agurkestave.']),
  recipe('chickpea', 'Kikærter i mild kokoskarry', true, 30,
    { chickpea: 480, coconut: 400, rice: 280, carrot: 250, onion: 120, curry: 5, oil: 15, salt: 3 },
    ['Kog risene efter pakken. Skær løg og gulerødder.', 'Svits grøntsagerne i olie med mild karry. Tilsæt skyllede kikærter og kokosmælk.', 'Lad gryden simre, til gulerødderne er møre. Smag til med salt og servér med ris.']),
  recipe('pea-pasta', 'Cremet pasta med ærter og citron', true, 25,
    { pasta: 400, peas: 350, yogurt: 200, cheese: 100, lemon: 1, oil: 10, salt: 3 },
    ['Kog pastaen og tilsæt ærterne efter deres anvisning, så de bliver færdige samtidig.', 'Gem lidt kogevand. Rør yoghurt, citron og ost sammen.', 'Tag gryden af varmen. Vend pasta og ærter med saucen, og justér med kogevand og salt.']),
];

export const pairs = [
  { from: 'chicken-tray', to: 'chicken-wrap', key: 'chicken', store: 'Gem kylling til morgendagens wraps.', use: 'Lun den tilberedte kylling grundigt, og brug den i wraps.' },
  { from: 'beef-pasta', to: 'beef-tacos', key: 'mince', store: 'Gem en portion brunet oksekød til morgendagens tacos, før du tilsætter tomaterne.', use: 'Lun det gemte oksekød grundigt med paprika, og brug det i tacos.' },
  { from: 'chicken-tray', to: 'frittata', key: 'potato', store: 'Gem bagte kartofler til morgendagens frittata.', use: 'Brug de bagte kartofler i æggemassen. Start med at piske æggene.' },
];

export const staples = ['oil', 'salt', 'paprika', 'curry', 'flour', 'rice', 'pasta', 'onion', 'garlic', 'lentil', 'tomato', 'beans', 'chickpea', 'coconut'];

export function dateKey(date) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Copenhagen' }).format(date);
}

export function monday(date) {
  const value = new Date(date + 'T12:00:00Z');
  value.setUTCDate(value.getUTCDate() - (value.getUTCDay() + 6) % 7);
  return value.toISOString().slice(0, 10);
}

export function choosePrice(key, amount, date, catalog) {
  const item = products[key];
  const baseCount = Math.ceil(amount / item.pack);
  const base = { name: item.name, total: baseCount * item.price, count: baseCount, pack: item.pack, estimate: true };
  const measure = { g: 'grams', ml: 'milliliters', 'stk.': 'pieces' }[item.unit];
  const matches = [];
  for (const product of catalog) {
    if (!item.match?.test(product.name) || !product[measure]) continue;
    const count = Math.ceil(amount / product[measure]);
    for (const price of product.prices.filter(p => p.from <= date && p.through >= date)) {
      const offerCount = Math.min(count, price.limit ?? count);
      const extraCount = count - offerCount;
      if (extraCount && !Number.isFinite(price.extra)) continue;
      matches.push({ name: product.name, total: offerCount * price.amount + extraCount * (price.extra ?? 0),
        count, pack: product[measure], price: price.amount, estimate: false, advertised: price.advertised, extraCount, extra: price.extra });
    }
  }
  return matches.sort((a, b) => a.total - b.total || Number(b.advertised) - Number(a.advertised))[0] ?? base;
}

export function generate(date, pantry, catalog, previous = []) {
  const patterns = [[0, 2], [1, 3], [2, 4]];
  const options = [];
  const score = meal => Object.entries(meal.ingredients).reduce((sum, [key, amount]) => {
    return sum + (!pantry.includes(key) && choosePrice(key, amount, date, catalog).advertised ? 1 : 0);
  }, previous.includes(meal.id) ? -1.4 : 0);
  for (const pattern of patterns) {
    for (const pair of pairs) {
      const from = meals.find(meal => meal.id === pair.from);
      const to = meals.find(meal => meal.id === pair.to);
      for (let index = 0; index < 4; index++) {
        if (from.veg !== pattern.includes(index) || to.veg !== pattern.includes(index + 1)) continue;
        const selected = [from.id, to.id];
        const ids = days.map((_, slot) => {
          if (slot === index) return from.id;
          if (slot === index + 1) return to.id;
          const meal = meals.filter(candidate => candidate.veg === pattern.includes(slot) && !selected.includes(candidate.id))
            .map(candidate => ({ candidate, score: score(candidate) + Math.random() * 0.6 }))
            .sort((a, b) => b.score - a.score)[0].candidate;
          selected.push(meal.id);
          return meal.id;
        });
        options.push({ ids, links: [{ ...pair, slot: index }], score: ids.reduce((sum, id) => sum + score(meals.find(meal => meal.id === id)), Math.random() * 0.7) });
      }
    }
  }
  const { ids, links } = options.sort((a, b) => b.score - a.score)[0];
  return { id: crypto.randomUUID(), date, pantry, ids, links };
}

export function planTotals(plan, catalog) {
  const needed = {};
  for (const id of plan.ids) {
    for (const [key, amount] of Object.entries(meals.find(meal => meal.id === id).ingredients)) {
      if (!plan.pantry.includes(key)) needed[key] = (needed[key] ?? 0) + amount;
    }
  }
  return Object.fromEntries(Object.entries(needed).map(([key, amount]) => [key, choosePrice(key, amount, plan.date, catalog)]));
}

export function formatAmount(key, amount) {
  if (key === 'garlic' && amount < 1) return 'ca. 2 fed';
  return new Intl.NumberFormat('da', { maximumFractionDigits: 2 }).format(amount) + ' ' + products[key].unit;
}

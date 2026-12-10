import { products, route } from './meals.mjs?v=2';

export const units = {
  'stk.': 1, 'pk.': 1, poser: 1, dåser: 1, flasker: 1,
  g: 100, kg: 0.25, ml: 100, l: 0.25,
};

const productsBySection = [
  'Bananer|Appelsiner|Pærer|Druer|Jordbær|Blåbær|Tomater|Cherrytomater|Salat|Avocado|Blomkål|Squash|Aubergine|Champignon|Forårsløg|Persille|Ingefær|Søde kartofler',
  'Rugbrød|Toastbrød|Hvedebrød|Boller|Burgerboller|Bagels|Knækbrød|Pizzadej',
  'Havregryn|Müsli|Mel|Sukker|Kaffe|Te|Honning|Ketchup|Mayonnaise|Eddike|Olivenolie|Rapsolie|Pesto|Tomatpuré|Majs på dåse|Tun på dåse|Bagepulver|Marmelade|Chokolade',
  'Kylling|Kyllingelår|Hakket kyllingekød|Oksekød|Grisekød|Svinekød|Bacon|Pølser|Koteletter|Torsk|Rødspætte|Laks|Rejer',
  'Letmælk|Sødmælk|Skummetmælk|Minimælk|Smør|Smørbar|Fløde|Cremefraiche|Skyr|Yoghurt|Ost|Mozzarella|Feta|Hytteost|Gær|Pålæg|Skinke|Leverpostej',
  'Frosne bær|Frosne ærter|Frosne grøntsager|Frossen broccoli|Pommes frites|Frossen pizza|Is',
  'Toiletpapir|Køkkenrulle|Opvaskemiddel|Vaskemiddel|Affaldsposer|Tandpasta|Sæbe|Shampoo|Hundefoder|Juice|Sodavand|Danskvand',
];

const usualUnits = new Map([
  ['Mælk', 'l'], ['Letmælk', 'l'], ['Sødmælk', 'l'], ['Skummetmælk', 'l'], ['Minimælk', 'l'],
  ['Juice', 'l'], ['Danskvand', 'flasker'], ['Sodavand', 'flasker'],
  ['Rapsolie', 'flasker'], ['Olivenolie', 'flasker'], ['Sojasauce', 'flasker'],
  ['Kikærter', 'dåser'], ['Kidneybønner', 'dåser'], ['Hakkede tomater', 'dåser'], ['Tomatpuré', 'dåser'],
  ['Majs på dåse', 'dåser'], ['Tun på dåse', 'dåser'], ['Kokosmælk', 'dåser'],
  ['Kartofler', 'kg'], ['Gulerødder', 'kg'], ['Søde kartofler', 'kg'], ['Løg', 'kg'],
  ['Havregryn', 'poser'], ['Ris', 'poser'], ['Kaffe', 'poser'], ['Bananer', 'stk.'],
]);
const aliases = {
  Kartofler: 'kartoffel', Gulerødder: 'gulerod', Æbler: 'æble', Pærer: 'pære',
  'Hakkede tomater': 'tomat konserves', 'Tomater': 'tomat', 'Æg': 'aeg',
};

const normal = value => String(value).toLocaleLowerCase('da-DK')
  .replace(/æ/g, 'ae').replace(/ø/g, 'oe').replace(/å/g, 'aa').normalize('NFD')
  .replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim();

const unique = new Map();
for (const [index, names] of productsBySection.entries()) {
  for (const name of names.split('|')) unique.set(normal(name), { name, section: route[index] });
}
for (const product of Object.values(products)) unique.set(normal(product.name), product);

const vocabulary = [...unique.values()].map(({ name, section, unit }) => ({
  name,
  section,
  unit: usualUnits.get(name) || (unit === 'g' && section === route[3] ? 'g' : unit === 'ml' && section === route[4] ? 'ml' : 'stk.'),
  key: normal(name),
  alias: normal(aliases[name] || ''),
}));

export function amountDefault(unit) {
  return unit === 'g' ? 400 : unit === 'ml' ? 250 : 1;
}

export function suggest(query, existing = []) {
  const key = normal(query);
  if (!key) return [];
  const known = new Map(vocabulary.map(product => [product.key, product]));
  for (const { name, section } of existing) {
    if (name && route.includes(section) && section !== 'Øvrigt' && !known.has(normal(name))) {
      known.set(normal(name), { name, section, unit: 'stk.', key: normal(name), alias: '' });
    }
  }
  return [...known.values()].map(product => {
    const { key: label, alias } = product;
    const relevance = key === label ? 5 : key === alias ? 4 : label.startsWith(key) ? 3 :
      label.split(' ').some(word => word.startsWith(key)) || alias.startsWith(key) ? 2 : label.includes(key) ? 1 : 0;
    return { ...product, relevance };
  }).filter(product => product.relevance)
    .sort((a, b) => b.relevance - a.relevance || a.name.localeCompare(b.name, 'da')).slice(0, 7);
}

export function categoryFor(query, choices) {
  const exact = choices.find(product => product.relevance >= 4);
  if (exact) return exact;
  const key = normal(query);
  if (key.length < 3) return undefined;
  const relevant = choices.filter(product => product.relevance >= 2);
  if (relevant.length && relevant.every(product => product.section === relevant[0].section)) return relevant[0];
  const rules = [
    [/kartoffel|frugt|af?ble|salat|kaal|tomat(?!pur)|gulerod|peberfrugt/, route[0]],
    [/broed|boller|bolle$/, route[1]],
    [/^ris\b|pasta|kaffe|sukker|konserves/, route[2]],
    [/kylling|okse|svine|grise|fisk|laks|bacon|frikadelle|koed/, route[3]],
    [/maelk|yoghurt|ost|skoer|floede|paalaeg/, route[4]],
  ];
  if (/frossen|frosne|frost/.test(key)) return { section: route[5] };
  return rules.map(([match, section]) => match.test(key) ? { section } : null).find(Boolean);
}

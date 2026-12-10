import { readFile, writeFile } from 'node:fs/promises';

const source = 'https://shop.rema1000.dk/avisvarer';
const sources = [source, 'https://shop.rema1000.dk/'];
const inputs = process.argv.slice(2);
const pages = await Promise.allSettled(inputs.length ? inputs.map(file => readFile(file, 'utf8')) :
  sources.map(url => fetch(url, { signal: AbortSignal.timeout(20000) }).then(response => {
    if (!response.ok) throw new Error('REMA svarede med ' + response.status);
    return response.text();
  })));
const products = new Map();
for (const page of pages) {
  if (page.status !== 'fulfilled') continue;
  const payload = page.value.match(/<script[^>]+id="__NUXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)?.[1];
  if (!payload) continue;
  const data = JSON.parse(payload);
  for (const record of data) {
    if (!record?.prices || !record.name || record.is_available_in_all_stores === undefined) continue;
    if (data[record.is_available_in_all_stores] !== true || data[record.is_weight_item] || data[record.is_self_scale_item]) continue;
    const name = data[record.name];
    const description = data[record.underline] || '';
    const labels = (data[record.labels] || []).map(index => data[data[index]?.name]).filter(Boolean);
    const designation = [name, description, ...labels].join(' ');
    const organic = /(?:^|[^\p{L}])(?:øko(?=\W|$)|økologi(?:sk|ske)?)(?=$|[^\p{L}])/iu.test(designation);
    const freeRange = /(?:^|[^\p{L}])friland(?:s(?:gris|kylling|okse|kød|æg))?(?=$|[^\p{L}])/iu.test(designation);
    const size = description.match(/^(\d+(?:[,.]\d+)?)\s*(kg\.?|gr?\.?|liter|ltr\.?|l\.?|ml\.?|stk\.?|cl\.?|dl\.?)(?=\s|\/|$)/i);
    if (!size) continue;
    const amount = Number(size[1].replace(',', '.'));
    const unit = size[2].toLowerCase().replace('.', '');
    const grams = unit === 'kg' ? amount * 1000 : ['gr', 'g'].includes(unit) ? amount : null;
    const milliliters = ['liter', 'ltr', 'l'].includes(unit) ? amount * 1000 : unit === 'dl' ? amount * 100 : unit === 'cl' ? amount * 10 : unit === 'ml' ? amount : null;
    const pieces = unit === 'stk' ? amount : null;
    const prices = data[record.prices].map(index => {
      const price = data[index];
      return {
        amount: data[price.price], limit: data[price.max_quantity], extra: data[price.price_over_max_quantity],
        advertised: data[price.is_advertised] === true,
        from: data[price.starting_at]?.slice(0, 10), through: data[price.ending_at]?.slice(0, 10),
      };
    }).filter(price => Number.isFinite(price.amount) && price.from && price.through);
    if (prices.some(price => price.advertised)) {
      const id = data[record.id];
      products.set(id, { id, name, organic, freeRange, grams, milliliters, pieces, prices });
    }
  }
}
if (!products.size) throw new Error('Ingen gyldige avisvarer fundet. Sidste snapshot bevares.');
await writeFile(new URL('../site/offers.json', import.meta.url), JSON.stringify({
  source, updatedAt: new Date().toISOString(), products: [...products.values()],
}));
console.log(products.size + ' landsdækkende avisvarer med pakkestørrelse.');

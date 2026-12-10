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
  chicken: item('Kyllingebryst', route[3], 'g', 450, 79, /^(?:fersk(?:e)? )?kyllingebryst(?:filet(?:er)?)?$/i),
  mince: item('Hakket oksekød', route[3], 'g', 400, 65, /^(?:hakket|hk\.) oksekød(?: [0-9–-]+%)?$/i),
  pork: item('Hakket grisekød', route[3], 'g', 500, 52, /^(?:hakket|hk\.) (?:grise|svine)kød(?: [0-9–-]+%)?$/i),
  salmon: item('Laksefilet', route[3], 'g', 400, 65, /^laksefilet(?:er)?$/i),
  whitefish: item('Mørksej- eller rødspættefilet', route[3], 'g', 450, 55, /^(?:fersk )?mørksejfilet(?:er)?$|^(?:danske )?rødspættefilet(?:er)?$/i),
  yogurt: item('Yoghurt naturel', route[4], 'g', 500, 16, /^(?:øko\.? )?yoghurt naturel$/i),
  cheese: item('Revet ost', route[4], 'g', 150, 17, /^revet (?:ost|mozzarella)$/i),
  eggs: item('Æg', route[4], 'stk.', 10, 25, /^(?:øko\.? |økologiske )?(?:skrabeæg|æg)$/i),

  cabbage: item('Spidskål', route[0], 'g', 600, 20, /^(?:øko\.? )?spidskål$/i),
  apple: item('Æbler', route[0], 'stk.', 4, 22),
  leek: item('Porrer', route[0], 'stk.', 3, 18),
  broccoli: item('Broccoli', route[0], 'g', 400, 18, /^(?:øko\.? )?broccoli$/i),
  spinach: item('Spinat', route[0], 'g', 200, 19, /^(?:øko\.? )?(?:baby)?spinat$/i),
  pita: item('Pitabrød', route[1], 'stk.', 6, 16),
  rye: item('Rugbrød', route[1], 'g', 500, 18),
  noodles: item('Nudler', route[2], 'g', 300, 16),
  soy: item('Sojasauce', route[2], 'ml', 150, 20),
  milk: item('Mælk', route[4], 'ml', 1000, 15),
  cream: item('Madlavningsfløde', route[4], 'ml', 250, 17),
  peas: item('Ærter, frost', route[5], 'g', 450, 15, /^(?:økologiske |øko\.? )?(?:fine |grønne )?ærter$/i),
};

export const meatKeys = new Set(['chicken', 'mince', 'pork']);
export const itemName = key => meatKeys.has(key) ? 'Økologisk frilandskød · ' + products[key].name.toLowerCase() : products[key].name;

export function matchesProduct(item, product) {
  const name = product.name.replace(/^(?:(?:øko\.?|økologisk(?:e)?|frilands?)\s+)+/iu, '');
  return item.match?.test(name) || item.match?.test(product.name);
}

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
  recipe('fish-tacos', 'Fisketacos med kålsalat', false, 25,
    { whitefish: 450, wraps: 6, cabbage: 300, carrot: 150, yogurt: 160, lemon: 1, oil: 15, salt: 3 },
    ['Skær fiskefileterne i stykker. Steg dem i lidt olie, til fisken er gennemtilberedt.', 'Snit kål, riv gulerødder, og vend det med citron og salt.', 'Varm wraps, og servér med fisk, kålsalat og yoghurt.']),
  recipe('salmon-orzo', 'Cremet pasta med laks og spinat', false, 30,
    { salmon: 400, pasta: 400, spinach: 200, cream: 250, lemon: 1, oil: 10, salt: 3 },
    ['Kog pastaen efter pakken. Skær laksen i store tern.', 'Steg laksen forsigtigt, til den er gennemtilberedt. Hæld fløde og spinat i en anden gryde, og varm saucen igennem.', 'Vend pastaen med saucen, og top med laks og citron.']),
  recipe('pork-wraps', 'Frikadellewraps med æble og kål', false, 30,
    { pork: 400, wraps: 6, cabbage: 300, apple: 1, yogurt: 140, oil: 15, salt: 3 },
    ['Form små frikadeller af grisekød og salt, og steg dem i olie, til de er gennemstegte.', 'Snit kål, skær æblet i tynde både, og rør en enkel dressing af yoghurt og salt.', 'Varm wraps, og fyld dem med frikadeller, kål, æble og dressing.']),
  recipe('chicken-soup', 'Kyllingesuppe med porrer og pasta', false, 35,
    { chicken: 450, leek: 2, carrot: 300, pasta: 240, oil: 10, salt: 4 },
    ['Skær porrer og gulerødder i skiver. Svits i olie, og tilsæt ca. 1 liter vand og salt.', 'Læg kyllingen i suppen, og lad den simre, til kyllingen er gennemtilberedt. Kog pastaen separat.', 'Tag kyllingen op, riv den i stykker, og kom den tilbage i gryden sammen med pastaen.']),
  recipe('cottage-pie', 'Kartoffelfad med oksekød og grønt', false, 50,
    { mince: 400, potato: 850, onion: 120, peas: 220, carrot: 250, tomato: 400, milk: 150, oil: 14, salt: 4 },
    ['Kog kartoflerne møre, og mos dem med mælk og lidt salt.', 'Brun oksekødet med løg og gulerødder. Kom tomat og ærter i, og lad fyldet simre.', 'Fordel fyldet i et fad, dæk med kartoffelmosen og bag ved 210 °C, til toppen er gylden.']),
  recipe('fish-cakes', 'Hjemmelavede fiskefrikadeller og råkost', false, 35,
    { whitefish: 450, eggs: 1, flour: 30, potato: 600, carrot: 300, apple: 1, oil: 16, salt: 3 },
    ['Kog kartoflerne. Hak fisken fint, og rør den sammen med æg, mel og salt.', 'Form små fiskefrikadeller. Steg dem i olie på begge sider, til de er gennemstegte.', 'Riv gulerødder og æble til råkost, og servér med kartofler og fiskefrikadeller.']),
  recipe('pork-noodles', 'Nem nudelpande med grisekød', false, 25,
    { pork: 400, noodles: 300, cabbage: 350, carrot: 200, soy: 25, oil: 15 },
    ['Kog nudlerne efter pakken. Snit kålen, og skær gulerødderne i tynde stave.', 'Brun grisekødet i olie, til det er gennemtilberedt. Tilsæt grønt, og steg videre et par minutter.', 'Vend nudler og soja i, og servér direkte fra panden.']),
  recipe('chicken-pita', 'Pitabrød med kylling og grøn dressing', false, 30,
    { chicken: 450, pita: 6, cucumber: 1, spinach: 120, yogurt: 170, lemon: 1, oil: 15, salt: 3 },
    ['Steg kyllingen gennemstegt i olie og salt, og skær den i skiver.', 'Hak lidt spinat fint, og rør den i yoghurten med citronsaft. Skær resten af grønt til fyld.', 'Lun pitabrødene, og servér med kylling, grønt og dressing.']),
  recipe('beef-patties', 'Hakkebøffer med ovnkartofler og agurkesalat', false, 40,
    { mince: 400, potato: 750, cucumber: 1, yogurt: 160, lemon: 1, oil: 20, salt: 4 },
    ['Skær kartoflerne i både, vend dem med olie og salt, og bag dem ved 210 °C, til de er gyldne.', 'Form kødet til små bøffer, og steg dem, til de er gennemstegte.', 'Skær agurken i tynde skiver, og vend den med yoghurt og citron.']),
  recipe('salmon-bowl', 'Risbowls med laks og sprøde grøntsager', false, 30,
    { salmon: 400, rice: 300, cucumber: 1, peas: 200, carrot: 180, soy: 20, oil: 12 },
    ['Kog ris og ærter efter pakkerne. Skær agurk og gulerod i små stave.', 'Tilbered laksen på panden, til den er gennemtilberedt, og del den i flager.', 'Sæt ris, laks og grøntsager på bordet hver for sig, og smag til med soja.']),
  recipe('veg-bolognese', 'Spaghetti med mild linsebolognese', true, 35,
    { pasta: 400, lentil: 200, tomato: 800, carrot: 220, onion: 120, oil: 15, salt: 4 },
    ['Hak løg og riv gulerødderne. Svits dem i olie.', 'Tilsæt tomat, skyllede linser og lidt vand. Lad det simre, til linserne er møre.', 'Kog pastaen og servér den med linsebolognesen.']),
  recipe('broccoli-bake', 'Broccolifad med pasta og ost', true, 35,
    { broccoli: 500, pasta: 350, milk: 430, cheese: 150, flour: 30, oil: 15, salt: 3 },
    ['Kog pasta og broccolibuketter næsten møre.', 'Pisk mel, mælk og olie sammen i en gryde. Varm op under omrøring, og rør det meste af osten i.', 'Vend med pasta og broccoli i et fad, drys resten af osten over og bag ved 210 °C, til toppen er gylden.']),
  recipe('pita-falafel', 'Pitabrød med ovnfalafler og yoghurtdip', true, 35,
    { pita: 6, chickpea: 480, flour: 50, cucumber: 1, carrot: 180, yogurt: 160, oil: 15, paprika: 3, salt: 3 },
    ['Mos de afdryppede kikærter groft med mel, paprika og salt. Form små, flade falafler.', 'Pensl med olie, og bag ved 210 °C, til de er sprøde på begge sider.', 'Lun brødene, og fyld med falafel, grønt og yoghurt.']),
  recipe('potato-soup', 'Kartoffel-porresuppe med sprødt rugbrød', true, 35,
    { potato: 850, leek: 2, cream: 180, rye: 350, oil: 14, salt: 4 },
    ['Snit porrerne, og steg dem blidt i olie. Tilsæt kartofler i tern, salt og vand, så det dækker.', 'Kog til kartoflerne er møre. Blend suppen, rør fløden i, og varm suppen igennem.', 'Rist rugbrødet, skær det i tern og drys det på ved servering.']),
  recipe('veg-egg-noodles', 'Stegte ægnudler med ærter og gulerødder', true, 25,
    { noodles: 300, eggs: 6, peas: 250, carrot: 250, cabbage: 250, soy: 20, oil: 16 },
    ['Kog nudlerne efter pakken. Skær grøntsagerne tyndt, og steg dem i olie.', 'Skub grøntsagerne til siden, og steg æggene under omrøring, til de har sat sig.', 'Tilsæt nudler, varme ærter og soja, og vend det hele sammen.']),
  recipe('potato-tacos', 'Kartoffeltacos med bønner og sprød kål', true, 35,
    { potato: 600, wraps: 6, beans: 240, cabbage: 300, yogurt: 140, oil: 15, paprika: 4, salt: 3 },
    ['Bag kartoffeltern med olie, paprika og salt ved 210 °C, til de er gyldne og møre.', 'Lun bønnerne, og snit kålen tyndt.', 'Varm wraps, og fyld dem med kartofler, bønner, kål og yoghurt.']),
  recipe('shakshuka', 'Æg i mild tomatsauce med brød', true, 30,
    { eggs: 8, tomato: 800, pepper: 2, onion: 120, pita: 4, paprika: 4, oil: 15, salt: 4 },
    ['Hak løg og peberfrugt, og svits i olie med paprika.', 'Tilsæt tomater og salt, og lad saucen simre, til den tykner. Lav små fordybninger, og slå æggene ud i dem.', 'Læg låg på, og lad æggene sætte sig. Servér med lunt brød.']),
];

export const pairs = [
  { from: 'pork-meatballs', to: 'pork-wraps', key: 'pork', store: 'Gem frikadeller til morgendagens wraps.', use: 'Lun de gemte frikadeller grundigt, og brug dem i wraps.' },
  { from: 'salmon', to: 'salmon-bowl', key: 'salmon', replaceStep: 1, store: 'Gem laks til morgendagens risbowls.', use: 'Lun den tilberedte laks grundigt, og del den i flager.' },
  { from: 'whitefish', to: 'fish-tacos', key: 'whitefish', store: 'Gem hvid fisk til morgendagens tacos.', use: 'Lun den tilberedte fisk grundigt, og del den i stykker.' },
  { from: 'beef-patties', to: 'potato-tacos', key: 'potato', store: 'Gem ovnkartofler til morgendagens tacos.', use: 'Lun de gemte ovnkartofler grundigt med paprika.' },
  { from: 'chicken-soup', to: 'chicken-pita', key: 'chicken', store: 'Gem tilberedt kylling til morgendagens pitabrød.', use: 'Lun den gemte kylling grundigt, og træk den i mindre stykker.' },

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
  const base = { name: itemName(key), total: baseCount * item.price, count: baseCount, pack: item.pack, estimate: true };
  const measure = { g: 'grams', ml: 'milliliters', 'stk.': 'pieces' }[item.unit];
  const matches = [];
  for (const product of catalog) {
    if (!matchesProduct(item, product) || !product[measure]) continue;
    if (meatKeys.has(key) && !(product.organic === true && product.freeRange === true)) continue;
    const count = Math.ceil(amount / product[measure]);
    for (const price of product.prices.filter(p => p.from <= date && p.through >= date)) {
      const offerCount = Math.min(count, price.limit ?? count);
      const extraCount = count - offerCount;
      if (extraCount && !Number.isFinite(price.extra)) continue;
      matches.push({ productId: product.id, from: price.from, through: price.through, name: product.name, total: offerCount * price.amount + extraCount * (price.extra ?? 0),
        count, pack: product[measure], price: price.amount, estimate: false, advertised: price.advertised, extraCount, extra: price.extra, organic: product.organic === true, freeRange: product.freeRange === true });
    }
  }
  const priority = quote => quote.advertised ? Number(quote.organic) + Number(quote.freeRange) : 0;
  return matches.sort((a, b) => priority(b) - priority(a) || a.total - b.total || Number(b.advertised) - Number(a.advertised))[0] ?? base;
}

export function generate(date, pantry, catalog, previous = []) {
  const excluded = new Set(previous);
  const candidates = meals.filter(meal => !excluded.has(meal.id));
  const patterns = [[0, 2], [1, 3], [2, 4]];
  const options = [];
  const score = meal => Object.entries(meal.ingredients).reduce((sum, [key, amount]) => {
    if (pantry.includes(key)) return sum;
    const quote = choosePrice(key, amount, date, catalog);
    return sum + (quote.advertised ? 1 + Number(quote.organic) + Number(quote.freeRange) : 0);
  }, 0);
  const scored = candidates.map(meal => ({ ...meal, score: score(meal) + Math.random() * 0.9 }))
    .sort((a, b) => b.score - a.score);
  const eligible = pairs.filter(pair => [pair.from, pair.to].every(id => candidates.some(meal => meal.id === id)));

  for (const pattern of patterns) {
    for (const pair of [null, ...eligible]) {
      const shifts = pair ? [0, 1, 2, 3] : [-1];
      for (const slot of shifts) {
        const first = pair && scored.find(meal => meal.id === pair.from);
        const second = pair && scored.find(meal => meal.id === pair.to);
        if (pair && (first.veg !== pattern.includes(slot) || second.veg !== pattern.includes(slot + 1))) continue;

        const used = new Set(pair ? [pair.from, pair.to] : []);
        const selected = days.map((_, index) => {
          if (pair && index === slot) return first;
          if (pair && index === slot + 1) return second;
          const next = scored.find(meal => meal.veg === pattern.includes(index) && !used.has(meal.id));
          if (next) used.add(next.id);
          return next;
        });
        if (selected.some(meal => !meal)) continue;

        const links = pair ? [{ ...pair, slot }] : [];
        const total = selected.reduce((sum, meal) => sum + meal.score, pair ? 2 : 0);
        options.push({ ids: selected.map(meal => meal.id), links, score: total });
      }
    }
  }
  const plan = options.sort((a, b) => b.score - a.score)[0];
  if (!plan) throw new RangeError('Der er for få forskellige opskrifter til en ny uge.');
  return { id: crypto.randomUUID(), date, pantry, ids: plan.ids, links: plan.links, generatedIds: plan.ids };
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

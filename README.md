# Madkurven

Mobilvenlig prototype til en husstands indkøbsseddel og madplan med REMA 1000 på Skansevej 4–8 i Hillerød som butik.

## GitHub Pages

Læg projektets indhold i roden af et selvstændigt GitHub-repository med grenen `main`. Vælg **Settings → Pages → Source → GitHub Actions**, og kør workflowet **Udgiv Madkurven**. Det publicerer kun mappen `site`. Arbejdsgangen opdaterer sit tilbudssnapshot ved udgivelse og to gange dagligt, når GitHubs scheduler er aktiv.

Madplanen bruger enkel opskriftslogik med fem hverdage, to vegetariske dage og rester på tværs af to dage. Tilbud matches på produkt, mængde og den valgte uges mandag ud fra REMAs offentlige avisvisning. Kun avisvarer markeret som tilgængelige i alle butikker tages med. Prototypen kender ikke lagerstatus. Priser uden aktuelle kildedata er markeret som skøn. Katalogimporten læser REMAs offentlige sidedata, så en ændring i sidens format kan kræve en justering af importen.

Indkøbssedlen kan bruges selvstændigt. Mængde er valgfri, og genvejene under Tilføj igen husker det senest brugte antal og afdeling. For varer fra en madplan vises antal hele pakker ud fra de relevante linjer, der endnu ikke er afkrydset. Ved ændringer i en ret kan man gennemse listeændringerne eller gemme madplanen alene.

Madplanen bevarer de tilbud, den blev oprettet med. Hvis en senere tilbudsavis dækker den valgte uge, viser appen matchende varer som nye tilbud, der kan tilvælges. Kødtilbud kræver både økologi og friland i varedataene.

## Delt liste

GitHub Pages serverer brugerfladen. En Sites-hostet Cloudflare Worker med D1 gemmer husstandens liste, butiksrækkefølge og madplaner. Den aktive adresse er sat i `site/config.js`. Åbn appen og vælg **Del indkøbsseddel** for at oprette husstandslinket.

### Alternativ drift på egen Cloudflare-konto

1. Opret databasen med `npx wrangler d1 create madkurven` i mappen `backend`. Indsæt dens ID i `backend/wrangler.toml`.
2. Indlæs tabellen fra `backend` med `npx wrangler d1 execute madkurven --remote --file=schema.sql`.
3. Sæt den eksakte GitHub Pages-oprindelse som Worker-variabel `FRONTEND_ORIGIN`, fx `https://mortenbuchlassen.github.io` uden projektsti. Den kan tilføjes i Worker's indstillinger eller under `[vars]` i `wrangler.toml`.
4. Publicér Worker med `npx wrangler deploy`. Sæt dens HTTPS-adresse som `MADKURVEN_SYNC_URL` i `site/config.js` og publicér GitHub Pages igen.
5. Åbn appen og vælg **Del indkøbsseddel**. Appen opretter linket, og det kan åbnes på den anden telefon. Linket er adgangsnøglen. Enhver med hele linket kan læse og redigere husstandens data. Nøglen sendes til Workeren i Authorization-headeren, og databasen gemmer kun dens hash.

Listen synkroniseres ved handlinger, ved retur til appen og med fem sekunders interval, når appen er synlig. Samtidige ændringer bruger versionskontrol og forsøges igen på den nyeste udgave.

## Lokal test

Kør `python3 -m http.server 8080 --directory site` fra projektets rod. Åbn `http://localhost:8080`. Tilbudsimporten kan køres manuelt med `node scripts/catalog.mjs`.

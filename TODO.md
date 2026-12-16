# TODO — projekto vystymo žemėlapis

Šis failas yra aukšto lygio kryptis ir dabartinė būsena, o ne detalus
implementacijos planas. Detalūs reikalavimai saugomi užduotyse, sprendimai —
[`docs/decisions.md`](docs/decisions.md), o reikšminga istorija —
[`CHANGELOG.md`](CHANGELOG.md).

## Dabartinė būsena

- **SW-003 įgyvendinta ir priimta** (`DONE / HUMAN_APPROVED`, 2026-12-13).
  Marijus ir Današas priėmė MVP kaip pirminę veikiančią versiją ir tolesnių
  korekcijų bazę. Sukurta: viešoji svetainė, katalogas, krepšelis, užsakymas,
  pirkėjo paskyra, lojalumo kortelė, individualių užsakymų ir verslo dovanų
  užklausos, administravimo aplinka, autentifikacija, nuotraukų pipeline'as,
  PostgreSQL schema, demonstraciniai duomenys, testai ir dokumentacija.
- **SW-004 praktinė peržiūra baigta korekcijomis.** Reprezentacinė svetainės
  dalis ir el. parduotuvė atskirtos viename kataloge (`isPublished` /
  `isOnline`), įdiegtos hierarchinės kategorijos ir supaprastinti
  `ProductVariant` variantai, panaudota originali `assets/` medžiaga. Įrašas
  kaip nepriimtas perkeltas į
  [`tasks/superseded/SW-004-product-catalogue-separation-variants.md`](tasks/superseded/SW-004-product-catalogue-separation-variants.md).
- **SW-005 įgyvendinta ir priimta** (`DONE / HUMAN_APPROVED`, 2026-12-16).
  Marijaus praktinis priėmimas sėkmingas: pašalinti visi aptarti trūkumai.
  Įgyvendinta: nuotraukų administravimas gaminio formoje (kūrimas ir
  redagavimas, keli failai su peržiūra ir įkėlimu paspaudus „Išsaugoti
  pakeitimus“, pagrindinė nuotrauka, eiliškumas, pakeitimas, trynimas),
  originalų išsaugojimas, 2:1 reprezentacinių nuotraukų atvaizdavimas,
  supaprastinta kortelė (tik nuotrauka ir pavadinimas), vienas „Aprašymas“
  laukas, SEO laukų pašalinimas iš darbuotojo formos, patikimas išsaugojimo
  ciklas (pranešimas „Pakeitimai išsaugoti“, klaidų pakartojimas), reaktyvūs
  administravimo sąrašų filtrai, „Prekės“ terminija, tamsus mobilusis meniu su
  automatiniu užsidarymu. Užduoties įrašas —
  [`tasks/done/SW-005-practical-catalogue-corrections.md`](tasks/done/SW-005-practical-catalogue-corrections.md).
- Aktyvi užduotis: nėra. SW-004 nepriimtas įrašas lieka
  [`tasks/superseded/`](tasks/superseded/SW-004-product-catalogue-separation-variants.md);
  SW-005 rezultatas priimtas kaip galiojanti katalogo ir administravimo būsena.
- Produkto kodas yra `apps/web`, `apps/api`, `packages/contracts`. Architektūra —
  [`docs/architecture.md`](docs/architecture.md); vizualinė kryptis ir paletė —
  [`docs/design.md`](docs/design.md); DEV komandos —
  [`docs/development.md`](docs/development.md); tyrimas —
  [`docs/research.md`](docs/research.md).
- Registruoti sprendimai D-018 (MVP priėmimas ir vizualinė kryptis), D-019
  (katalogo atskyrimas, hierarchija, variantai, paletės išsaugojimas), D-020
  (SW-005 praktinės korekcijos) ir D-021 (reaktyvūs filtrai, „Prekės“
  terminija, mobilusis meniu).
- MVP prielaidos registruotos
  [`docs/decisions.md`](docs/decisions.md#mvp-prielaidos). Jos nėra savininkės
  patvirtintos taisyklės; MVP-010 pažymėta pakeista D-019.
- Demonstracinė aplinka dar nepublikuota. `sokoladas.eu` ir
  `sokoladomeistrai.lt` neliesti; Oracle serveris neadministruotas.

## Vystymo etapai

| # | Etapas | Būsena | Pastabos |
|---|---|---|---|
| M1 | Harness parengimas | `DONE / HUMAN_APPROVED` | SW-001; patvirtinta 2026-12-13. |
| M2 | Produkto vizijos ir technologinio pagrindo patvirtinimas | `DONE / HUMAN_APPROVED` | SW-002; patvirtinta 2026-12-13. |
| M3 | Kompleksinis tyrimas, projektavimas ir MVP realizacija | `DONE / HUMAN_APPROVED` | SW-003; priimta 2026-12-13. Veikiantis MVP, testai, dokumentai; vizualinė kryptis patvirtinta (D-018). |
| M4 | Demonstracinės aplinkos publikavimas | `NEPRADĖTA` | `sokoladas.eu`, Sakras-admin; priklauso nuo O-005 ir atskiro publikavimo sprendimo. Publikavimo reikalavimai — [`docs/deployment.md`](docs/deployment.md#12-sw-003-publikavimo-parengtis). |
| M5 | Produkto demonstravimas ir korekcijų ciklai | `VYKDOMA` | SW-005 priimta (`DONE / HUMAN_APPROVED`, 2026-12-16); aktyvios užduoties nėra. Tolesni korekcijų ciklai — tik gavus naujų pastabų arba atskirą užduotį. |
| M6 | Integracijų, duomenų migracijos, SEO ir eksploatavimo parengimas | `NEPRADĖTA` | O-003, O-004; mokėjimai, el. laiškai, „Omniva“, „Agnum“, teisiniai tekstai. |
| M7 | Produkto priėmimas | `NEPRADĖTA` | Sprendžia Marijus. |
| M8 | Perėjimas į production | `NEPRADĖTA` | `sokoladomeistrai.lt`; tik po M6 ir M7. |
| M9 | Tolesnis vystymas ir priežiūra | `NEPRADĖTA` | Bus detalizuojama priėmus produktą. |

## Ką galima peržiūrėti dabar

- Svetainė: <http://localhost:3000> (`pnpm dev`).
- Administravimas: <http://localhost:3000/admin/prisijungti>.
- Demo paskyros ir slaptažodžiai — [`docs/development.md`](docs/development.md#demonstracinės-prieigos).
- Pilnas Docker stack: `pnpm stack:up`, web `http://localhost:8080`.
- Patikra: `./scripts/verify.sh`.
- SW-005 rezultatas ir priėmimas —
  [`tasks/done/SW-005-practical-catalogue-corrections.md`](tasks/done/SW-005-practical-catalogue-corrections.md);
  pilnas rezultatas — [`docs/design.md`](docs/design.md) ir
  [`docs/architecture.md`](docs/architecture.md).

## Artimiausi žingsniai

1. Tolesni Marijaus pastebėjimai ar Violetos pastabos registruojami kaip
   atskiri korekcijų ciklai (SW-006 ir toliau) tik suformulavus užduotį.
2. Su Sakras-admin suplanuojamas kontroliuojamas demonstracinės aplinkos
   publikavimas (O-005, M4) po atskiro Marijaus sprendimo.
3. Demonstravimas Violetai; verslo taisyklių tikslinimas pagal MVP prielaidas.
4. Prieš M6 sutvarkyti mokėjimų, el. laiškų, teisinių tekstų ir pristatymo
   integracijas.
5. Ateityje atskirais patvirtintais ciklais — IA-01 (AI nuotraukų paruošimas)
   ir IA-02 (AI SEO).

## Backlog — idėjos ir atidėtas funkcionalumas

Čia registruojamos idėjos, kurios dar nėra patvirtinti reikalavimai, priimtas
sprendimas ar aktyvi užduotis. Jos neįtraukiamos į vykdomų užduočių apimtį ir
nėra techninės realizacijos pagrindas tol, kol nepatvirtintos ir neformuluota
atskira užduotis.

### Išmanusis administravimas — AI gaminių nuotraukų paruošimas (IA-01)

- **Statusas:** Idėja (nepatvirtinta, nėra aktyvi užduotis).
- **Užfiksuota:** 2026-12-16, iš Marijaus ir Današo aptarimo vykdant SW-004.
  SW-004 apimtis ir būsena nekeičiamos.
- **Galima kryptis:** „Išmanusis administravimas“ ateityje gali tapti platesne
  produkto funkcine kryptimi.

**Problema.** Svetainę administruos įprasti Šokolado meistrų darbuotojai,
neturintys profesionalių fotografijos, dizaino ar nuotraukų apdorojimo įgūdžių.
Nekokybiškos gaminių nuotraukos ilgainiui gali sugadinti patvirtintą svetainės
estetiką ir neigiamai paveikti pardavimus.

**Idėja.** Administravimo aplinkoje realizuoti funkcionalumą, kuris iš vienos
arba kelių darbuotojo įkeltų gaminio nuotraukų, pasitelkdamas AI, paruoštų
kokybišką reprezentacinę gaminio nuotrauką.

Galimi patobulinimai:

- apšvietimo ir ekspozicijos korekcija;
- kontrasto ir spalvų balanso korekcija;
- ryškumo ir tekstūrų pagerinimas;
- fono sutvarkymas arba lengvas suliejimas;
- kompozicijos ir apkirpimo korekcija;
- paruošimas reikiamiems matmenims, proporcijoms ir formatams;
- vientisos Šokolado meistrų fotografijos estetikos išlaikymas.

**Esminiai produkto reikalavimai:**

1. Nuotrauka turi pardavinėti gaminį – atrodyti estetiškai, profesionaliai ir
   kelti norą paragauti.
2. Nuotrauka turi išlaikyti autentišką gaminio išvaizdą. Pirkėjas, gavęs
   gaminį, turi jį atpažinti ir nesijausti suklaidintas.

**Riba:** gražiname nuotrauką, o ne patį gaminį. AI neturi išgalvoti ingredientų,
dekoracijų, keisti gaminio formos, sluoksnių, proporcijų ar kitų esminių
savybių. Originalios nuotraukos turi būti išsaugomos. Pageidautina galimybė
darbuotojui peržiūrėti ir patvirtinti apdorojimo rezultatą prieš publikavimą.
Darbuotojo darbo procesas turi būti kuo paprastesnis.

**Kas dar nenuspręsta:** AI tiekėjas, modelis, techninė architektūra,
apdorojimo procesas ir kitos realizacijos detalės. Realizacijos pradėti negalima
tol, kol idėja nepatvirtinta ir neformuluojama atskira užduotis.

### Išmanusis administravimas — AI SEO turinio paruošimas (IA-02)

- **Statusas:** Idėja (nepatvirtinta, nėra aktyvi užduotis).
- **Užfiksuota:** 2026-12-16, iš Marijaus ir Današo aptarimo po SW-004
  praktinės peržiūros.
- **Idėja:** darbuotojas pateikia faktinę gaminio informaciją, o sistema / AI
  paruošia SEO title, meta description, nuotraukų ALT tekstus ir Open Graph
  informaciją; sistema užtikrina slug, struktūrizuotus duomenis, canonical URL
  ir sitemap. Darbuotojas neturi rankiniu būdu pildyti SEO laukų.
- **Riba:** AI negali išgalvoti faktų apie gaminį; rezultatą galima peržiūrėti
  išplėstiniuose nustatymuose. Realizacija — tik atskiru patvirtintu ciklu.

## Atviri klausimai ir blokatoriai

- Visi atviri sprendimai surašyti
  [`docs/decisions.md`](docs/decisions.md#atviri-sprendimai).
- O-005 (`sokoladas.eu` ir `sokoladomeistrai.lt`) lieka atviras iki
  demonstracinės aplinkos publikavimo parengimo; jis nėra M3 blokatorius.
- Realiai prekybai būtini sprendimai: mokėjimų teikėjas, pristatymo sutartis,
  „Agnum“ sąsaja, el. laiškų teikėjas, teisiniai tekstai, analitikos sutikimas
  (žr. MVP prielaidas ir [`docs/deployment.md`](docs/deployment.md#129-ką-būtina-padaryti-prieš-realią-prekybą)).
- SW-003 rezultatas nėra automatiškai tinkamas realiai prekybai. Priėmimas
  (D-018) nėra galutinis funkcinis, saugumo ar production parengties
  patvirtinimas.

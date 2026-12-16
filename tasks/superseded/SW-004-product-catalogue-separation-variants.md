# SW-004 — Product Catalogue Separation & Variants

- **ID:** SW-004
- **Sukurta:** 2026-12-16
- **Vykdytojas:** Sakras-dev — Lead Software Engineer
- **Product Owner:** Marijus
- **Product & Solution Architect:** Današas
- **Verslo savininkė:** Violeta Počobut
- **Statusas:** READY_FOR_HUMAN_REVIEW
- **Pagrindinė verifikacija:** `./scripts/verify.sh`
- **Pastaba:** po SW-004 praktinės peržiūros Marijus suformulavo korekcijų
  ciklą SW-005; šis nepriimtas įrašas lieka istoriniu. SW-005 įgyvendinta,
  priimta (`DONE / HUMAN_APPROVED`) ir saugoma
  [`tasks/done/SW-005-practical-catalogue-corrections.md`](../done/SW-005-practical-catalogue-corrections.md).

## Tikslas

Atskirti reprezentacinę svetainės dalį nuo elektroninės parduotuvės viename
gaminių kataloge, įdiegti hierarchines kategorijas ir supaprastintus gaminių
variantus, išsaugant patvirtintą vizualinę kryptį ir titulinio puslapio
struktūrą.

## Kontekstas

- SW-003 rezultatas priimtas kaip MVP pagrindas (`DONE / HUMAN_APPROVED`,
  D-018). Vizualinė kryptis patvirtinta tolesniam vystymui.
- Marijus, Današas ir Sakras-dev bendroje produkto diskusijoje suderino
  reprezentacinės svetainės ir el. parduotuvės atskyrimą, vieną kategorijų
  hierarchiją ir supaprastintą variantų modelį.
- Projekto kataloge `/home/marijus/Projektai/sokoladas-web/assets` pateikta
  originali „Šokolado meistrų“ vizualinė medžiaga.
- Pagrindiniai dokumentai: [`PRODUCT.md`](../../PRODUCT.md),
  [`docs/decisions.md`](../../docs/decisions.md),
  [`docs/architecture.md`](../../docs/architecture.md),
  [`docs/design.md`](../../docs/design.md).
- O-005 ir publikavimas į Oracle serverį į šią užduotį neįeina.

## Reikalavimai

1. Išanalizuoti ir dokumentuoti faktiškai realizuotą paletę bei dizaino
   principus; išsaugoti Open Sans ir mobile-first kryptį.
2. Panaudoti tinkamą originalią medžiagą iš `assets/`, išsaugant originalus.
3. Įdiegti vieną gaminių katalogą su `isPublished` ir `isOnline` (default
   `false`), viešojo atvaizdavimo lentelėje apibrėžtais principais.
4. Įdiegti hierarchines kategorijas (N vaikų, neribotas gylis, be ciklų,
   neaktyvi kategorija ir palikuonys viešai nerodomi, tėvinė kategorija apima
   palikuonis pagal kontekstą).
5. Reprezentacinėje dalyje: tiesioginės kategorijų nuorodos meniu, be kainų,
   akcijų, krepšelio ir kiekio; galimas kvietimas „Pirk internetu“.
6. Elektroninėje parduotuvėje: tik internetu įsigyjami gaminiai visuose
   viešuose sąrašuose, rekomendacijose, kategorijų skaičiuose, paieškoje ir
   filtruose; išsaugotas dizainas ir funkcionalumas.
7. Administravimo forma prisitaiko prie „Internetinė prekė“ varnelės; nepažymėjus
   el. prekybos laukai nerodomi, o anksčiau įvesti duomenys netrinami.
8. Supaprastinti variantai: vienas laisvai įvardijamas požymis, kaina ir akcija
   bendra, aktyvavimas/deaktyvavimas, individuali galerijos nuotrauka, sudėtis,
   alergenai ir maistinė vertė; krepšelyje ir užsakyme identifikuojamas
   variantas, užsakyme išsaugoma momentinė kopija.
9. Migracija išsaugo esamą gaminių informaciją, įskaitant nepublikuojamų gaminių
   el. prekybos duomenis; adaptuoti demonstracinius duomenis.
10. Aktualizuoti dokumentaciją, įforminti D-019, papildyti testus.
11. Neprojektuoti titulinio puslapio iš naujo; leidžiamos tik būtinos
    techninės adaptacijos ir originalios medžiagos integracija.

## Apimtis

### Įtraukta

- Prisma schema, migracija ir seed adaptacija.
- API: katalogas pagal kontekstą, kategorijų hierarchija, variantai, krepšelis,
  užsakymas, admin kategorijos ir produktai.
- Web: reprezentacinės kategorijų ir gaminių puslapiai, atnaujinti el. parduotuvės
  puslapiai, navigacija, titulinio puslapio techninės adaptacijos, krepšelis,
  užsakymai, admin forma ir kategorijų valdymas.
- Originalios vizualinės medžiagos integravimas.
- Vienetiniai ir Playwright testai.
- Dokumentacija: D-019, `PRODUCT.md`, architektūra, dizaino/paletės
  dokumentas, MVP prielaidos, TODO, CHANGELOG, kūrimo vadovas.

### Neįtraukta

- Titulinio puslapio perprojektavimas ar naujos komponavimo funkcijos.
- Fizinių parduotuvių likučių apskaita.
- Universalus atributų variklis, variantų kombinacijų matrica, individualios
  variantų kainos ar atskira SKU sistema.
- Publikavimas į Oracle serverį, `sokoladas.eu` ar `sokoladomeistrai.lt`
  keitimas, commit/push be atskiro leidimo.

## Apribojimai

- Nebaigta nekeisti patvirtintos vizualinės krypties ir nenaudoti anksčiau
  atmestos paletės.
- Paslaptys ir `.env` neįtraukiami į repozitoriją.
- Dokumentai lietuvių kalba; verslo taisyklės remiasi SW-004 užduotimi ir D-019.
- Originalūs `assets/` failai nekeičiami.

## Priėmimo kriterijai

- [x] Reprezentaciniai kategorijų listingai pasiekiami tiesiogiai iš navigacijos.
- [x] Reprezentacinėse gaminių kortelėse ir puslapiuose nėra kainų ar krepšelio.
- [x] Elektroninėje parduotuvėje nėra internetu neįsigyjamų gaminių.
- [x] Gaminiai nedubliuojami abiejų katalogų listinguose.
- [x] Hierarchinės kategorijos veikia abiejuose kontekstuose.
- [x] Administravimo forma korektiškai prisitaiko prie gaminio tipo.
- [x] Veikia paprastų ir variantinių gaminių pirkimas.
- [x] Krepšelis ir checkout atmeta nebeparduojamus gaminius bei variantus.
- [x] Istoriniai užsakymai išsaugo savo informaciją.
- [x] Išsaugota patvirtinta vizualinė kryptis ir panaudota tinkama originali
      medžiaga.
- [x] Titulinio puslapio struktūra ir paskirtis nepakeistos.
- [x] DEV aplinka veikia ir parengta praktiniam Marijaus priėmimui.
- [x] Dokumentai suderinti su faktine būsena.

## Verifikacija

```sh
./scripts/verify.sh
```

Papildomai atliekama dokumentacijos patikra (`./scripts/verify-docs.py`) ir
migracijos patikra esamoje DEV duomenų bazėje.

### Faktinis rezultatas

```text
./scripts/verify.sh
- Dokumentacijos patikra: OK (12 failai, 64 nuorodos, 4 užduotys, 19 sprendimų, 6 atviri)
- Priklausomybės: OK
- PostgreSQL migracijos: 3 pritaikytos (įskaitant SW-004)
- Tipų patikra: OK (api, web, contracts)
- Lint: OK (api, web)
- Vienetiniai testai: 48 (API 36, web 12) — visi praėjo
- Produkcijos build: OK (api, web, contracts)
- Playwright: 12 scenarijų — visi praėjo
```

Papildomai patikrinta rankiniu SQL: po migracijos ir seed DEV bazėje yra 9
hierarchinės kategorijos, 12 demo gaminių (7 internetinės prekės, 5
reprezentaciniai), „Šokoladinė figūrėlė“ turi 3 aktyvius variantus, demo
užsakymuose yra varianto eilutė su `variantName` ir `variantSnapshot`.
Migracija pritaikyta esamoje DEV DB neištrinant gaminių ar užsakymų.

## Įgyvendinimo rezultatas

### Produktas

- **Vienas katalogas ir administravimo forma.** `Product.isPublished` +
  `Product.isOnline` (default `false`) apibrėžia publikavimą ir paskirtį;
  `Product.availability` panaikintas. `Product.priceCents` nullable
  reprezentaciniams gaminiams.
- **Hierarchinės kategorijos.** `Category.parentId` su neribotu gyliu; admin
  tėvo pasirinkimas, ciklų tikrinimas, trynimo apsauga nuo vaikų / gaminių;
  viešas matomumas tik aktyviai grandinei, palikuonių įtraukimas į tėvinės
  kategorijos listingą, kontekstiniai kategorijų skaičiai.
- **Reprezentacinė dalis.** `/kategorijos/[slug]` kategorijų listingai ir
  `/gaminiai/[slug]` gaminių puslapiai be kainų, akcijų, krepšelio ir kiekio;
  navigacija su tiesioginėmis kategorijų nuorodomis ir „El. parduotuvė“;
  kvietimas „Pirk internetu“. Atskiro „Mūsų gaminiai“ puslapio nėra.
- **El. parduotuvė.** `/parduotuve` ir `/parduotuve/[slug]` išsaugotas
  dizainas ir funkcionalumas, papildytas kainų diapazono filtru, kontekstiniu
  katalogu ir hierarchiniu kategorijų filtravimu; visur rodomos tik aktualiai
  internetu įsigyjamos prekės.
- **Variantai.** `ProductVariant` su požymiu `Product.variantName`, aktyvumu,
  individualia galerijos nuotrauka (`imageId`), sudėtimi, alergenais ir
  maistine verte. Viešoje dalyje pasirinkimas atnaujina informaciją ir
  nuotrauką; kaina nesikeičia. Krepšelio eilutė — `productId` + `variantId` su
  seno `sm-cart-v1` suderinamumu; serveris tikrina prieinamumą; užsakymo
  eilutė saugo `variantName` ir `variantSnapshot`; pirkėjo ir admin užsakymuose
  rodomas variantas.
- **Administravimas.** „Internetinė prekė“ varnelė valdo kainos / akcijos /
  SKU / variantų rodymą; nekontroliuojami laukai neištrina anksčiau įvestų
  duomenų; variantų redaktorius su nuotraukos pasirinkimu ir maisto
  informacija; kategorijų tėvo pasirinkimas.
- **Vizualinė kryptis ir originali medžiaga.** Išsaugota paletė ir Open Sans;
  panaudoti abu logotipai, site identity / favicon, 404 iliustracija,
  `bg.webp` istorijos blokui ir OG vaizdui, du skaidrūs gaminių kadrai bei
  šokoladinės figūrėlės vaizdas; originalai `assets/` nepakeisti. Titulinio
  puslapio struktūra ir blokai išlaikyti, atliktos tik būtinos nuorodų,
  kortelių ir medžiagos adaptacijos.

### Techniniai sprendimai ir duomenų migracija

- Nauja Prisma migracija
  `20261216210000_product_catalog_separation_variants`:
  - `Category.parentId` + FK/index;
  - `Product.isOnline`, `Product.variantName`, `Product.priceCents` nullable;
  - esamų `availability` duomenų perkėlimas: `ONLINE` / `SOLD_OUT` →
    `isOnline = true` (SOLD_OUT papildomai `isPublished = false`), o
    `IN_STORE_ONLY` → `isOnline = false`; kainos ir akcijų duomenys išsaugomi;
  - `ProductVariant` lentelė su FK į produktą ir galerijos nuotrauką;
  - `OrderItem.variantId` (SET NULL), `variantName`, `variantSnapshot`.
- Katalogo API kontekstas `context=shop|showcase`, kategorijų medžio
  skaičiavimas (`category-tree.ts`), gaminio DTO be kainų reprezentaciniame
  kontekste, variantų filtravimas, `price-range` endpointas.
- Viešieji maršrutai: `/kategorijos/[slug]`, `/gaminiai/[slug]`; pakeitus
  `isOnline`, tiesioginis URL laikinai nukreipiamas į atitinkamą kito
  konteksto puslapį (nuolatiniai SEO redirect'ai nekuriami).
- Sitemap apima reprezentacines kategorijas ir abiejų kontekstų gaminius.
- Seed adaptuotas hierarchijai (Tortai → Proginiai tortai; Kepiniai; Plytelės
  su priedais ir kt.), 7 internetinėms prekėms, 5 reprezentaciniams gaminiams
  ir variantinei „Šokoladinei figūrėlei“.

### Panaudota `assets/` medžiaga

| Originalas | Kur panaudota |
|---|---|
| `sokoladas-logo-chocolate.webp` | Header ir admin logotipas |
| `sm-logo-creme.webp` | Footer logotipas |
| `site-identity.webp` | Favicon (`icon.png`), site identity, demo figūrėlė |
| `page-not-found.webp` | 404 puslapis |
| `bg.webp` | Titulinio „Mūsų dirbtuvė“ blokas (`story-*.webp`) ir OG vaizdas |
| `58640fca7d90850fc3ce2991.webp` | Demo „Riešutų ir tamsaus šokolado plytelė“ |
| `5c091e6c2c6641059597e3aa.webp` | Demo „Triufelių rinkinys „Meistro““ |

### Praktinio priėmimo scenarijus Marijui

1. Paleiskite `pnpm dev` (arba `pnpm stack:up` ir atidarykite `:8080`).
2. Svetainės meniu patikrinkite tiesiogines nuorodas: **Tortai**,
   **Proginiai tortai**, **Kepiniai** ir **El. parduotuvė**. Kategorijoje
   „Tortai“ raskite ir palikuonių kategorijos gaminį, įsitikinkite, kad nėra
   kainų ir krepšelio, o yra „Pirk internetu“.
3. Atidarykite reprezentacinį gaminį (`/gaminiai/sokoladinis-tortas-klasika`)
   ir el. parduotuvės gaminį (`/parduotuve/sokoladine-figura`): palyginkite
   korteles ir puslapius; variantiniame gaminyje pasirinkite „Juodasis“,
   pridėkite į krepšelį ir pateikite demo užsakymą — varianto pavadinimas
   turi būti krepšelyje, užsakyme ir admin užsakymo puslapyje.
4. El. parduotuvėje patikrinkite, kad nėra reprezentacinių gaminių
   (pvz., „Sviestiniai sausainiai su šokoladu“), veikia paieška, kategorijų
   filtras ir kainų diapazonas.
5. Admin aplinkoje (`admin@sokoladomeistrai.lt` / `Demo123!`):
   - `/admin/kategorijos` — pasirinkite kategoriją, pakeiskite tėvinę,
     pabandykite sukurti ciklą (turi būti atmesta);
   - `/admin/produktai/naujas` — įsitikinkite, kad „Internetinė prekė“
     nepažymėta ir kainos / variantų laukų nėra; pažymėjus jie atsiranda;
   - atidarykite „Šokoladinę figūrėlę“ — pakeiskite varianto aktyvumą ar
     nuotrauką, išsaugokite, patikrinkite svetainę ir krepšelio elgesį;
   - atidarykite `/admin/kategorijos` ar produkto kortelę mobiliojoje plotyje.
6. Patikra: `./scripts/verify.sh`.

## Rizikos ir apribojimai

1. **Reprezentacinių gaminių kaina DB.** Migracija esamam `priceCents`
   nepašalina; reprezentaciniai gaminiai gali turėti išsaugotą kainą
   administravimo istorijai, bet viešai jos nesiunčia ir nerodo. Naujiems
   reprezentaciniams gaminiams kaina lieka `null`.
2. **Variantų individuali nuotrauka.** Funkcija realizuota (administravime
   pasirenkama iš įkeltų produkto galerijos nuotraukų; viešai rodoma pirmoji),
   tačiau seed demonstracinis variantas individualios nuotraukos neturi.
   Automatinis E2E scenarijus tikrina nuotraukos prisegimą netiesiogiai per
   serverio validaciją; realų vizualinį variantą su skirtingomis nuotraukomis
   verta patikrinti priimant.
3. **Maršrutų perjungimas.** Jei administratorius pakeičia `isOnline`, senas
   tiesioginis URL nukreipiamas laikinai (307) į kito konteksto puslapį.
   Galutinis SEO redirect žemėlapis lieka O-003 / M6.
4. **Sitemap limitas.** Kaip ir SW-003, sitemap ima iki 48 gaminių vienam
   kontekstui; augant katalogui reikės puslapiavimo.
5. **Demo duomenys ir toliau demonstraciniai.** Sudėtis, alergenai, kainos ir
   dalis nuotraukų (Pexels) turi būti patvirtintos prieš realią prekybą.
   Originali `assets/` medžiaga panaudota demonstraciniams produktams.
6. **Automatiniai testai.** Variantų deaktyvavimo krepšelyje scenarijus
   patikrina serverio atmetimą ir „Pašalinti neprieinamus“; checkout su
   deaktyvotu variantu tiesiogiai E2E netikrinamas, bet naudoja tą patį
   serverinį `priceCart` kelią, kuris tikrinamas krepšelio validacijoje.
7. **Commit / push / publikavimas** neatlikti — pagal užduoties reikalavimą
   laukiama atskiro leidimo.

## Follow-up

- **Marijus:** praktiškai įvertinti SW-004 ir pateikti pastabas / priėmimą.
- **Po priėmimo:** atskira autorizacija commit ir push į `main`; tada su
  Sakras-admin planuoti demonstracinės aplinkos publikavimą (O-005, M4).
- **Vėlesni kūrybiniai darbai:** individualių variantų nuotraukų demo
  papildymas, kategorijų valdymo UX patobulinimai pagal darbuotojų pastabas.
- **M6 riba:** mokėjimai, el. laiškai, „Omniva“, „Agnum“, teisiniai tekstai ir
  SEO migracija lieka nešio užduoties apimties.

## Užbaigimo įrašas

- **Statusas:** READY_FOR_HUMAN_REVIEW
- **Rezultatas:** reprezentacinė svetainės dalis ir el. parduotuvė atskirtos
  viename kataloge; hierarchinės kategorijos; supaprastinti variantai su
  krepšeliu ir užsakymo momentine kopija; adaptuota admin forma; panaudota
  originali `assets/` medžiaga; išsaugota paletė ir titulinio puslapio
  struktūra; atnaujinta dokumentacija ir testai.
- **Verifikacija:** `./scripts/verify.sh` — žr. „Faktinis rezultatas“ aukščiau.
- **Sprendimai:** D-019 (papildyta O-006, pakeista MVP-010); MVP-004
  patikslinta.
- **Dokumentų suderinimas:** atnaujinti `PRODUCT.md`, `TODO.md`,
  `CHANGELOG.md`, `docs/decisions.md`, `docs/architecture.md`,
  `docs/development.md`, `docs/research.md`, sukurtas `docs/design.md`,
  atnaujintas `apps/api/prisma/seed-assets/CREDITS.md`.
- **Data:** 2026-12-16

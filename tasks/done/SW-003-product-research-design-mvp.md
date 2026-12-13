# SW-003 — Product Research, Design & MVP Implementation

- **ID:** SW-003
- **Sukurta:** 2026-12-13
- **Vykdytojas:** Sakras-dev — Lead Software Engineer
- **Product Owner:** Marijus
- **Product & Solution Architect:** Današas
- **Verslo savininkė:** Violeta Počobut
- **Statusas:** DONE / HUMAN_APPROVED
- **Patvirtinta:** Marijus (Product Owner) ir Današas (Product & Solution
  Architect), 2026-12-13, priėmus pirminį veikiantį MVP.
- **Pagrindinė verifikacija:** `./scripts/verify.sh`

## Tikslas

Savarankiškai nueiti kelią nuo produkto vizijos, rinkos ir technologijų tyrimo
iki suprojektuoto, realizuoto, ištestuoto ir lokaliai veikiančio „Šokolado
meistrų“ reprezentacinės svetainės ir elektroninės parduotuvės MVP.

## Kontekstas

- [`PRODUCT.md`](../../PRODUCT.md) v0.1 — Product Owner patvirtinta pradinė
  produkto vizija, MVP pagrindas, bet ne galutinė savininkės funkcinė
  specifikacija (D-009).
- Patvirtintas stack (D-010): TypeScript, Next.js App Router, Tailwind CSS,
  NestJS su Fastify, Zod, PostgreSQL, Prisma, Docker ir Docker Compose.
- SW-001 ir SW-002 — `DONE / HUMAN_APPROVED`; pradinis commit
  `9e973a4c14596a3343aeff31f4a3153a7e2377dc8`.
- Nepatvirtintos verslo taisyklės įgyvendintos kaip dokumentuotos MVP
  prielaidos [`docs/decisions.md`](../../docs/decisions.md#mvp-prielaidos).
- O-005 nėra šios užduoties blokatorius; Oracle serveris neadministruotas.

## Reikalavimai

1. Atlikti proporcingą rinkos, esamos svetainės, ankstesnio projekto ir
   technologijų tyrimą; išvadas susieti su sprendimais.
2. Suprojektuoti ir įgyvendinti viešą svetainę, katalogą, krepšelį, užsakymo
   procesą, administravimą, autentifikaciją, nuotraukų valdymą ir duomenų bazę.
3. Užtikrinti saugumą, prieinamumą, našumą, SEO pagrindus ir mobilų dizainą
   pagal patvirtintą vizualinę kryptį.
4. Paruošti reprezentatyvius, aiškiai demonstracinius duomenis, nekuriant
   tariamų maisto saugos faktų tikriems gaminiams.
5. Dokumentuoti architektūrą, sprendimus, MVP prielaidas, DEV aplinką,
   testavimą ir publikavimo parengtį.
6. Pateikti vieną atkuriamą pagrindinę verifikacijos komandą.
7. Paruošti produktą demonstracinei aplinkai, bet jos nepublikuoti.

## Apimtis

### Įtraukta

- Monorepo: `apps/web` (Next.js), `apps/api` (NestJS + Fastify),
  `packages/contracts` (Zod sutartys).
- PostgreSQL schema ir migracijos (Prisma), demonstraciniai seed duomenys.
- Viešoji svetainė: pradžia, katalogas su paieška ir filtrais, gaminio
  puslapis, krepšelis, užsakymas be registracijos, patvirtinimas, pirkėjo
  paskyra, lojalumo kortelė, individualių užsakymų ir verslo dovanų užklausos,
  turinio puslapiai, parduotuvės, kontaktai.
- Administravimas: prisijungimas, dashboard, produktai, kategorijos,
  nuotraukos, kainos ir akcijos, užsakymai, užklausos, puslapiai, parduotuvės,
  nustatymai, darbuotojai.
- Saugumas: sesijinė autentifikacija, slaptažodžių maišymas, rolės, rate
  limit, CSRF apsauga, įkėlimų validacija, demo režimo apsaugos.
- Testai: vienetiniai (kainos, pristatymas, krepšelis, validacija), API
  integraciniai ir Playwright pirkėjo bei administratoriaus scenarijai.
- Dokumentai: `docs/architecture.md`, `docs/development.md`, `docs/research.md`,
  sprendimų žurnalo papildymai, MVP prielaidos, publikavimo reikalavimai.

### Neįtraukta

- Realūs mokėjimai, „Omniva“ / „Agnum“ integracijos, el. pašto siuntimas,
  Google / Facebook OAuth be prieigų ir sutarčių (realizuojama testiniu arba
  atidėtu režimu).
- Production duomenų ir SEO migracija, `sokoladas.eu` ar
  `sokoladomeistrai.lt` aplinkų keitimas, Oracle administravimas.
- Ankstesnio `sokoladas` projekto failų keitimas.
- Commit ar push be atskiro leidimo.

## Apribojimai

- Nekeisti patvirtintų verslo reikalavimų; nepatvirtintas taisykles žymėti
  kaip MVP prielaidas.
- Neišgalvoti tikrų gaminių sudėties, alergenų ar galiojimo faktų.
- Jokių paslapčių, raktų ar `.env` failų repozitorijoje.
- Dokumentai — lietuvių kalba.
- Publikavimo aplinka turi būti neindeksuojama ir apsaugota nuo netyčinės
  realios prekybos.

## Priėmimo kriterijai

- [x] Programa paleidžiama viena komanda iš švaraus klonavimo.
- [x] Pirkėjas gali rasti gaminį, įdėti į krepšelį ir pateikti užsakymą.
- [x] Administratorius gali prisijungti, valdyti katalogą, nuotraukas,
      užsakymus, užklausas ir turinį.
- [x] Autentifikacija ir prieigos kontrolė veikia; slaptažodžiai maišomi.
- [x] Nuotraukų įkėlimas automatiškai paruošia WebP variantus.
- [x] Demonstraciniai duomenys aiškiai atskirti nuo tikrų verslo duomenų.
- [x] Testai ir pagrindinė verifikacija praeina.
- [x] Dokumentai suderinti su faktine būsena.

## Verifikacija

```sh
./scripts/verify.sh
```

### Faktinis rezultatas (2026-12-13)

```text
Dokumentacijos patikra: OK
  - patikrinti failai: 12
  - patikrintos vietinės nuorodos: 47
  - užduotys: 3 (aktyvios: 1)
  - sprendimai: 17 patvirtinti, 6 atviri

Tipų patikra: OK (visi workspace paketai)
Lint: OK (web ir api)
Vienetiniai testai: 38 (API 26, web 12) — visi praėjo
Produkcijos build: OK (API, web, contracts)
Playwright: 7 scenarijai — visi praėjo
  - administratorius: apžvalga, užsakymai, gaminio kūrimas su nuotrauka ir trynimas, užklausos
  - pirkėjas: prisijungimas, lojalumo kortelė, registracija
  - vieša: katalogas, paieška be diakritikų, krepšelis, užsakymas, demo mokėjimas
```

Papildomai patikrinta:

- Docker API ir web image'ai pastatyti ir paleisti su PostgreSQL.
- Šviežioje DB (`sokoladas_fresh`) automatiškai pritaikytos migracijos,
  įkelti demo duomenys, veikė nuotraukų atvaizdavimas ir admin prisijungimas.
- `docker compose` stack atsakė per web `:8080`, įskaitant `/api` proxy.
- Dokumentacijos patikra su `./scripts/verify-docs.py`.

Testinio stack'o žurnalai: `/tmp/sokoladas-verify/api.log`,
`/tmp/sokoladas-verify/web.log`.

## Įgyvendinimo rezultatas

### Produktas

- **Viešoji svetainė:** pradžia su redakciniu hero, išskirtiniais gaminiais,
  kategorijomis, naujienomis, dirbtuvės istorija ir parduotuvių bloku.
- **Katalogas:** 11 demonstracinių gaminių, 4 kategorijos, paieška be
  diakritikų, kategorijų / prieinamumo filtrai, rūšiavimas, puslapiavimas.
- **Gaminio puslapis:** nuotraukų galerija, aktyvi kaina ir akcija, kiekio
  pasirinkimas, sudėtis / alergenai / laikymas, susiję gaminiai, JSON-LD.
- **Krepšelis ir užsakymas:** krepšelis `localStorage`, serverinė kainų
  patikra, atsiėmimas / pristatymas, kontaktai, sutikimas, patvirtinimas,
  demo mokėjimas, užsakymo nuoroda su žetonu.
- **Paskyra:** registracija, prisijungimas, slaptažodžio atkūrimas (demo),
  užsakymų istorija, skaitmeninė lojalumo kortelė su Code 128 brūkšniniu kodu.
- **Užklausos:** individualūs užsakymai ir verslo dovanos su atskirais formos
  laukais; užklausos patenka į administravimą.
- **Turinys:** 7 sisteminiai puslapiai (Apie mus, pristatymas, grąžinimas,
  privatumas, slapukai, kontaktai, DUK), redaguojami Markdown formatu.
- **Administravimas:** apžvalga, užsakymai, produktai, kategorijos, nuotraukos,
  užklausos, puslapiai, parduotuvės, nustatymai, darbuotojai. Atskiras,
  mobilus, be viešo header/footer.
- **Nuotraukos:** automatinis 480/960/1600 WebP generavimas, alt tekstai,
  tvarkos keitimas, trynimas.
- **Demo duomenys:** 11 gaminių, 4 kategorijos, 3 parduotuvės, 7 puslapiai,
  4 DEMO užsakymai skirtingose būsenose, 2 užklausos, 3 paskyros.

### Architektūra ir sprendimai

- Monorepo su atskiru web ir API (D-011); naršyklė bendrauja per Next `/api`
  ir `/media` proxy, todėl slapukai yra same-origin.
- Sesijinė autentifikacija su scrypt maišymu ir DB sesijomis (D-012).
- Serveris yra kainos ir užsakymo autoritetas; krepšelis kliente, kainos
  perskaičiuojamos API (D-014).
- Nuotraukų pipeline'as su sharp (D-013).
- Demo integracijų riba (D-015): mokėjimai, el. laiškai, „Omniva“, „Agnum“,
  OAuth neintegruoti.
- Normalizuota paieška per `searchText` (D-016).
- Turinio modelis ir ADMIN / EDITOR rolės (D-017).
- Išsami architektūra — [`docs/architecture.md`](../../docs/architecture.md).

### Dizainas

- Mobile first, viena Open Sans šeima (savarankiškai talpinama), šokolado
  `#522C1B`, karamelės `#B07E5B`, kremo `#EBDCCD` paletė.
- Fotografija dominuoja; UI naudoja daug oro, plonas linijas, ramų ritmą.
- Katalogas mobiliajame — 2 stulpeliai; administravimas virsta kortelėmis.
- Prieinamumas: semantinės antraštės, fokusas, `aria` būsenos, alt tekstai,
  sutrumpintas judėjimas, kontrastas.
- Demo nuotraukos — Pexels (licencija ir šaltiniai:
  [`CREDITS.md`](../../apps/api/prisma/seed-assets/CREDITS.md)).

### Integracijų būsena

| Integracija | Būsena |
|---|---|
| Autentifikacija (el. paštas + slaptažodis) | **Veikia realiai** |
| Duomenų bazė, migracijos, seed | **Veikia realiai** |
| Nuotraukų pipeline'as | **Veikia realiai** |
| Katalogas, krepšelis, užsakymas | **Veikia realiai** (demo duomenys) |
| Mokėjimas | **Testinis** (demo mygtukas, jokio teikėjo) |
| El. laiškai | **Neaktyvuota** |
| Slaptažodžio atkūrimas | **Testinis** (nuoroda rodoma tiesiogiai) |
| „Omniva“ pristatymas | **Atidėta** |
| „Agnum“ lojalumas | **Atidėta**; kortelė veikia be integracijos |
| Google / Facebook OAuth | **Atidėta** |
| Analitika / rinkodara | **Neįdiegta** |
| SEO | Pagrindai veikia; `noindex` demo režimu |

### Adresai ir prieigos

- Svetainė: `http://localhost:3000` (`pnpm dev`).
- Administravimas: `http://localhost:3000/admin/prisijungti`.
- API: `http://localhost:4000/api/health`.
- Docker demo: `pnpm stack:up` → `http://localhost:8080`.
- Savininkė: `admin@sokoladomeistrai.lt` / `Demo123!`.
- Darbuotoja: `ausra@sokoladomeistrai.lt` / `Demo123!`.
- Pirkėjas: `pirkejas@example.com` / `Demo123!`.

Prisijungimo duomenys yra **tik demonstraciniai** ir keičiami per `.env` /
administravimą.

### Rekomenduojami peržiūros scenarijai

1. **Vieša svetainė:** pradžia → katalogas → filtras „Tik parduotuvėse“ →
   gaminys → krepšelis.
2. **Užsakymas:** įdėti 2 vienetus, atsiėmimas Vilniuje, užpildyti kontaktus,
   patvirtinti, atlikti demo mokėjimą.
3. **Paieška:** įrašyti „karstos“ (be diakritikų) ir rasti „Karštos kakavos
   rinkinys“.
4. **Pirkėjo paskyra:** prisijungti demo pirkėju, peržiūrėti lojalumo kortelę ir
   užsakymų istoriją.
5. **Administravimas:** prisijungti admin, apžvelgti dashboard, atidaryti
   užsakymą ir pakeisti būseną, sukurti gaminį, įkelti nuotrauką, paskelbti,
   patikrinti svetainėje, ištrinti.
6. **Turinys:** `/admin/puslapiai` pakeisti tekstą ir patikrinti viešą puslapį.
7. **Užklausos:** pateikti individualaus užsakymo formą ir rasti ją
   `/admin/uzklausos`.
8. **Mobilus:** 390 px plotyje patikrinti meniu, katalogą, krepšelį ir admin.

## Žmogaus priėmimas

- **Data:** 2026-12-13
- **Priėmė:** Marijus ir Današas.
- **Sprendimas:** SW-003 rezultatas priimtas kaip pirminė veikianti produkto MVP
  versija ir tinkama bazė nuosekliems korekcijų ciklams. MVP-first
  eksperimentas laikomas sėkmingu; pasirinkta vizualinė kryptis patvirtinta
  kaip tolesnio vystymo pagrindas.
- **Peržiūros apimtis:** Marijus susipažino su viešąja svetaine ir teigiamai
  įvertino koncepciją, nuotaiką, dizainą bei funkcinį pagrindą. Današas
  peržiūrėjo įgyvendinimo ataskaitą ir pateiktas ekrano nuotraukas.
- **Kas lieka:** išsami administravimo aplinkos žmogaus peržiūra — kitas etapas;
  MVP prielaidos, atidėtos integracijos ir žinomi apribojimai lieka aktualūs.
- **Riba:** tai nėra galutinis produkto funkcinis, saugumo ar production
  parengties patvirtinimas.

## Rizikos ir apribojimai

1. **Demo duomenys nėra verslo duomenys.** Sudėtis, alergenai, kainos,
   nuotraukos ir parduotuvių informacija turi būti patvirtinti prieš realią
   prekybą.
2. **Nėra realių integracijų.** Mokėjimai, el. laiškai, „Omniva“ ir „Agnum“
   neveikia; MVP tam nepritaikytas be papildomo darbo.
3. **Teisiniai tekstai — juodraščiai.** Privatumo, slapukų, grąžinimo ir
   pristatymo sąlygos turi būti peržiūrėtos teisiškai.
4. **Paieška ir sitemap skalė.** Paieška — paprastas substring per
   `searchText`; sitemap ima tik pirmus 48 gaminius. Esant didesniam katalogui
   reikės puslapiavimo.
5. **Krepšelis lokalus.** Naršyklės `localStorage` nėra sinchronizuojamas tarp
   įrenginių; tai sąmoningas MVP sprendimas.
6. **Rate limit ir sesijos.** Prisijungimų ribojimas atmintyje; kelių API
   instancijų atveju reikės bendros saugyklos (Redis arba DB).
7. **Docker build priklausomybė.** `compose.yaml` naudoja `network: host`
   build'ui šiame DEV kompiuteryje; serverio aplinkoje tai turi būti
   patikrinta.
8. **Nėra CSP ir monitoringo.** Saugos header'iai baziniai; prieš production
   reikia CSP, HSTS, monitoringo ir aliarmų.
9. **Nuotraukos iliustracinės.** Kai kurios Pexels nuotraukos rodo kitų
   gamintojų pakuotes; jos turi būti pakeistos tikromis.
10. **SEO migracija neatlikta.** URL žemėlapis, redirect'ai ir turinio
    perkėlimas lieka O-003 / M6.

## Follow-up

- **Marijus:** susipažinti su administravimo aplinka; pastabas pateikti
  atskiram korekcijų ciklui (SW-004).
- **Sakras-admin (M4):** suplanuoti `sokoladas.eu` demonstracinės aplinkos
  publikavimą pagal `docs/deployment.md` 12 skyrių; O-005.
- **Prieš M6:** mokėjimų teikėjas, el. laiškų teikėjas, „Omniva“, „Agnum“,
  teisiniai tekstai, analitikos sutikimas.
- **Techninis follow-up:** sitemap puslapiavimas, CSP/HSTS, monitoringas,
  bendra rate-limit saugykla, realių nuotraukų įkėlimas, katalogo duomenų
  migracija.
- **Testai:** įtraukti axe-core prieinamumo patikrą ir vizualinius regresijos
  testus, kai dizainas stabilizuosis.

## Užbaigimo įrašas

- **Statusas:** DONE / HUMAN_APPROVED
- **Priėmimas:** Marijus ir Današas, 2026-12-13. Rezultatas priimtas kaip
  pirminė veikianti MVP versija; vizualinė kryptis patvirtinta kaip tolesnio
  vystymo pagrindas. Administravimo aplinka bus peržiūrima kitame etape.
- **Rezultatas:** veikiantis MVP su vieša svetaine, el. parduotuve,
  administravimu, autentifikacija, nuotraukų valdymu, užsakymais, užklausomis,
  turiniu, demo duomenimis ir dokumentacija.
- **Verifikacija:** `./scripts/verify.sh` — dokumentai OK, typecheck OK,
  lint OK, 38 vienetiniai testai, produkcijos build OK, 7 Playwright scenarijai.
  Papildomai pastatyti ir paleisti Docker image'ai; patikrintas šviežios DB
  migracijų + seed kelias.
- **Sprendimai:** D-011–D-018; MVP-001–MVP-015; D-002/D-006 lieka pakeisti
  ankstesniais sprendimais.
- **Dokumentų suderinimas:** atnaujinti `docs/architecture.md`,
  `docs/development.md`, `docs/research.md`, `docs/decisions.md`,
  `docs/deployment.md`, `docs/workflow.md`, `TODO.md`, `CHANGELOG.md`,
  `scripts/verify-docs.py`.
- **Git:** užbaigimo metu atliktas commit ir push į `main` pagal Marijaus
  suteiktą autorizaciją; konkretus SHA pateiktas užbaigimo ataskaitoje.
- **Data:** 2026-12-13

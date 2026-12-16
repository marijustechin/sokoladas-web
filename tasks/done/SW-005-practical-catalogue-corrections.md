# SW-005 — Practical Catalogue Corrections After SW-004 Review

- **ID:** SW-005
- **Sukurta:** 2026-12-16
- **Vykdytojas:** Sakras-dev — Lead Software Engineer
- **Product Owner:** Marijus
- **Product & Solution Architect:** Današas
- **Verslo savininkė:** Violeta Počobut
- **Statusas:** DONE / HUMAN_APPROVED
- **Patvirtinta:** Marijus (Product Owner), 2026-12-16, po sėkmingo praktinio
  priėmimo. Visi aptarti trūkumai pašalinti, funkcionalumas patvirtintas.
- **Pagrindinė verifikacija:** `./scripts/verify.sh`

## Tikslas

Padaryti reprezentacinės dalies ir administravimo naudojimą praktišką po SW-004
praktinės peržiūros: aiškus ir pilnai veikiantis gaminių nuotraukų
administravimas, maksimaliai paprastos reprezentacinės kortelės ir 2:1
profesionalių nuotraukų atvaizdavimas, vienas bendras gaminio aprašymo laukas
bei rankinių SEO laukų pašalinimas iš kasdienės gaminio formos.

## Kontekstas

- SW-003 MVP priimtas (`DONE / HUMAN_APPROVED`, D-018).
- SW-004 parengta kaip `READY_FOR_HUMAN_REVIEW`, tačiau praktinio Marijaus
  testavimo metu nustatyti naudojamumo trūkumai. SW-004 įrašas perkeltas į
  [`tasks/superseded/`](../superseded/SW-004-product-catalogue-separation-variants.md);
  jo katalogų atskyrimo ir variantų modelis galioja toliau.
- Vizualinė kryptis, spalvų paletė, Open Sans ir bendras svetainės charakteris
  išlieka (D-018, D-019, [`docs/design.md`](../../docs/design.md)).
- SVARBU: nekeisti katalogo atskyrimo (`isPublished` / `isOnline`) ir variantų
  modelio logikos; tai korekcijų ciklas.

## Reikalavimai

1. Gaminio kūrimo ir redagavimo formoje aiškiai matoma pilnai veikianti
   nuotraukų administravimo dalis: kelių nuotraukų įkėlimas, galerija,
   pagrindinės nuotraukos pasirinkimas, eiliškumo keitimas, trynimas ir
   pakeitimas; originalas išsaugomas, optimizuoti WebP variantai generuojami
   pagal esamą logiką.
2. Reprezentacinėse gaminių kortelėse ir gaminių puslapiuose korektiškai
   palaikoma 2:1 nuotraukų proporcija; profesionalios nuotraukos be reikalo
   nekarpomos ir neiškraipomos. El. parduotuvės atvaizdavimas išlaikomas,
   nebent būtina minimali techninė korekcija.
3. Reprezentacinėje kortelėje lieka tik nuotrauka ir pavadinimas; pašalinami
   trumpas aprašymas, „Susipažinti“, rodyklė ir kategorijos kartojimas. Visa
   kortelė yra viena nuoroda į gaminio puslapį.
4. Atsisakoma atskiro „trumpo aprašymo“ lauko; lieka vienas „Aprašymas“ laukas.
5. Rankiniai SEO title ir meta description laukai pašalinami iš įprastos gaminio
   administravimo formos, išsaugant sisteminius SEO elementus ir duomenis.
6. Nekeisti patvirtintos paletės, Open Sans, bendros dizaino nuotaikos,
   titulinio puslapio koncepcijos, katalogo atskyrimo ir variantų logikos.

## Apimtis

### Įtraukta

- API ir DB: nuotraukų originalų saugojimas, nuotraukos pakeitimo endpointas,
  `shortDescription` pašalinimas, SEO laukų išsaugojimas admin service.
- Web: integruotas nuotraukų administravimas kūrimo ir redagavimo formoje,
  kelių failų įkėlimas, pagrindinė nuotrauka, eiliškumas, pakeitimas, trynimas;
  supaprastinta reprezentacinė kortelė; 2:1 atvaizdavimas reprezentaciniame
  listinge ir gaminio puslapyje; aprašymo ir SEO formos pakeitimai.
- Testai ir dokumentacija.

### Neįtraukta

- AI nuotraukų apdorojimas (IA-01) ir AI SEO generavimas (IA-02).
- El. parduotuvės nuotraukų proporcijų keitimas.
- Titulinio puslapio perprojektavimas, paletės ar tipografijos keitimas.
- Publikavimas į Oracle (commit ir push atlikti po atskiro priėmimo ir
  autorizacijos).

## Apribojimai

- Negadinti profesionalių nuotraukų kompozicijos; optimizavimas nekeičia
  originalo.
- Paslaptys ir `.env` neįtraukiami į repozitoriją.
- Dokumentai lietuvių kalba; originalūs `assets/` failai nekeičiami.
- Viena aktyvi užduotis; SW-004 nepriimtas įrašas laikomas istoriniu.

## Priėmimo kriterijai

- [x] Marijus administravimo formoje aiškiai mato, kur įkelti gaminių nuotraukas.
- [x] Gali įkelti, peržiūrėti, keisti, pašalinti ir pakeisti nuotraukas bei
      pasirinkti pagrindinę.
- [x] Originali nuotrauka išsaugoma; sugeneruojamos optimizuotos versijos.
- [x] Reprezentacinio listingo kortelėse lieka tik nuotrauka ir pavadinimas.
- [x] Visa reprezentacinė kortelė veikia kaip nuoroda.
- [x] Reprezentacinės kortelės ir gaminių puslapis korektiškai rodo 2:1
      nuotraukas.
- [x] Atskiro trumpo aprašymo neliko; yra vienas „Aprašymas“ laukas.
- [x] Įprastoje gaminio formoje nėra rankinių SEO title/meta laukų.
- [x] Bendra vizualinė kryptis ir katalogo / variantų modeliai išsaugoti.
- [x] Dokumentai suderinti su faktine būsena.

## Verifikacija

```sh
./scripts/verify.sh
```

Papildomai pateikiamas praktinis testavimo scenarijus Marijui.

### Faktinis rezultatas

```text
./scripts/verify.sh
- Dokumentacijos patikra: OK (12 failai, 69 nuorodos, 5 užduotys, 21 sprendimas, 6 atviri)
- Priklausomybės: OK
- PostgreSQL migracijos: 4 pritaikytos (įskaitant SW-005)
- Tipų patikra: OK (api, web, contracts)
- Lint: OK (api, web)
- Vienetiniai testai: 48 (API 36, web 12) — visi praėjo
- Produkcijos build: OK (api, web, contracts)
- Playwright: 15 scenarijų — visi praėjo
```

Papildomai patikrinta:
- po migracijos `Product.shortDescription` pašalintas; esamas `description`
  išsaugotas;
- po įkėlimo / pakeitimo sukuriami originalūs failai
  `apps/api/uploads/originals/` ir optimizuoti WebP variantai
  `apps/api/uploads/products/`;
- E2E scenarijai patikrina kelių nuotraukų įkėlimą tik paspaudus „Išsaugoti
  pakeitimus“, 1000 × 500 px WebP nuotraukos išlikimą po puslapio
  perkrovimo naujam ir esamam reprezentaciniam gaminiui, 2:1 matmenis
  viešame listinge ir gaminio puslapyje, pagrindinės nuotraukos pasirinkimą,
  pakeitimą, trynimą, kortelės supaprastinimą, išsaugojimo užbaigimą
  (mygtuko aktyvumas, pranešimas „Pakeitimai išsaugoti“, nuoseklūs
  išsaugojimai be puslapio perkrovimo, kategorijos pakeitimą), klaidos
  pranešimą / bandymą kartoti po nepavykusio nuotraukos įkėlimo,
  automatiškai veikiančius prekių / užsakymų / užklausų filtrus be pilno
  puslapio perkrovimo, reprezentacinių prekių brūkšnį kainos stulpelyje ir
  mobiliojo meniu tamsią išvaizdą bei automatinį užsidarymą.

## Įgyvendinimo rezultatas

### Nuotraukų administravimas

- `ImageManager` perkeltas tiesiai į gaminio formos viršų (abiems – kūrimo ir
  redagavimo – režimams) ir aiškiai pažymėtas „Gaminio nuotraukos“.
- **Vieningas išsaugojimas:** tiek kuriant, tiek redaguojant darbuotojas
  pasirenka vieną ar kelias nuotraukas, mato jų miniatiūras ir spaudžia tik
  „Išsaugoti pakeitimus“ / „Sukurti gaminį“. Sistema išsaugo gaminio
  informaciją, po to įkelia paruoštas nuotraukas; atskiro „Įkelti nuotrauką“
  mygtuko nėra. Jei įkelti nepavyksta: kuriant gaminys atšaukiamas ir rodoma
  klaida; redaguojant jau įkeltos nuotraukos paliekamos, o nepavykusios lieka
  paruoštos kartojimui su aiškiu pranešimu.
- Esamai galerijai galima pasirinkti pagrindinę („Padaryti pagrindine“),
  keisti eiliškumą, pakeisti („Pakeisti“) ir pašalinti. Sąsaja supaprastinta:
  pašalinti techniniai optimizavimo paaiškinimai, ištaisyta formuluotė į
  pagrindinę nuotrauką, pašalintas variantų nuotraukų paaiškinimas iš
  reprezentacinio gaminio formos.
- `MediaService` originalą išsaugo nepakeistu turiniu
  (`/media/originals/{uuid}.{ext}`), o `/media/products/` generuoja
  optimizuotus 480/960/1600 px WebP variantus (ne didindamas raiškos).
- Pridėtas `POST /api/admin/products/:id/images/:imageId/replace`; trynimas ir
  pakeitimas pašalina senus failus, įskaitant originalą.

### Reprezentacinė dalis

- `ShowcaseProductCard` supaprastintas: tik 2:1 nuotrauka ir pavadinimas, visa
  kortelė – viena nuoroda į `/gaminiai/[slug]`; pašalinti aprašymas,
  kategorija, žymos, „Susipažinti“ ir rodyklė.
- Reprezentacinėse kortelėse ir gaminio galerijoje naudojamas 2:1 konteineris
  su `object-contain`, todėl 1000 × 500 px nuotraukos nerodomos apkarpytos ar
  deformuotos.
- El. parduotuvės kortelės ir galerija paliktos su ankstesniu 4:5 / square
  atvaizdavimu (minimali techninė korekcija nereikėjo).

### Aprašymas ir SEO forma

- `Product.shortDescription` pašalintas migracija; lieka vienas
  `Product.description` ir formoje vienas laukas „Aprašymas *“.
- Iš gaminio formos pašalinti SEO pavadinimo ir SEO aprašymo laukai; serveris
  išsaugo esamus `seoTitle` / `seoDescription`, jei jie neperduoti. Kategorijų
  ir puslapių SEO valdymas nekeistas (užduotis apėmė gaminio formą).
- Paieškos indeksas, DTO, metadata ir JSON-LD pritaikyti be trumpo aprašymo.

### Išsaugojimo proceso klaidos pataisymas

Praktinio priėmimo metu nustatyta, kad redaguojant esamą gaminį po sėkmingo
išsaugojimo mygtukas likdavo „Saugoma…“ būsenoje. Priežastis: `ProductForm`
sėkmės kelyje neiškviesdavo `setSubmitting(false)`, o `router.push()` į tą patį
maršrutą neperkraudavo komponento.

Pataisyta:
- `handleSubmit` operacija visada užbaigiama `finally` bloke ir grąžina
  `submitting = false` (mygtukas vėl aktyvus) tiek sėkmės, tiek klaidos atveju;
- sėkmingai išsaugojus rodomas pranešimas „Pakeitimai išsaugoti“;
- redaguojant gaminys atnaujinamas `router.refresh()` be privalomo rankinio
  puslapio perkrovimo, mygtukas lieka aktyvus ir galima iš karto tęsti darbą;
- sukuriant naują gaminį pereinama į redagavimo formą su pranešimu;
- klaidos atveju rodomas pranešimas, o mygtukas grąžinamas į aktyvią būseną
  pakartotiniam bandymui; nuotraukų įkėlimo kelyje išsaugomi jau įkelti failai,
  o nepavykę lieka paruošti kartojimui.

### Papildomos praktinio priėmimo korekcijos

- **Reaktyvūs administravimo filtrai.** `ProductFilters`, `OrderFilters` ir
  `InquiryFilters` komponentai atnaujina rezultatus per
  `router.replace(..., { scroll: false })` be pilno puslapio perkrovimo:
  pasirinkimai (kategorija, būsena, paskirtis, tipas) taikomi iš karto,
  tekstinė paieška — po 300 ms debounce, filtrai veikia kartu, puslapiavimas
  grąžinamas į 1 puslapį. Pašalinti „Filtruoti“ ir „Ieškoti“ mygtukai.
- **Terminija.** Sisteminėje ir administravimo sąsajoje „Produktai“ /
  „Gaminiai“ suvienodinti į „Prekės“ (įskaitant „Nauja prekė“, „Prekės
  nuotraukos“, „Sukurti prekę“, „Ištrinti prekę“ ir klaidos pranešimus).
  Rinkodaros tekstuose apie ŠM gaminamą produkciją „gaminys“ gali likti.
  Techniniai modeliai, API ir maršrutai nekeisti.
- **Reprezentacinių prekių kainos.** Administravimo prekių sąraše
  reprezentacinėms prekėms kainos stulpelis rodo „—“ (serveris joms
  negrąžina aktyvios kainos ir promo žymos).
- **Mobilusis meniu.** Fonas — `chocolate-900`, tekstai — `cream`, rodyklės —
  `caramel`, logotipas — kreminis variantas; pasirinkus bet kurią nuorodą
  (įskaitant esamą puslapį) meniu ir užtemdymas pašalinami, `body` slinktis
  atkuriama.

### Duomenų migracija

- `20261217000000_product_media_and_description`:
  - jei `description` tuščias, į jį perkeliamas `shortDescription`;
  - `Product.shortDescription` pašalintas;
  - `ProductImage` papildytas `originalPath`, `originalFilename`,
    `originalMime`, `originalSize`.

### Praktinis testavimo scenarijus Marijui

1. **Esamas reprezentacinis gaminys:** atidarykite `/admin/produktai`,
   pasirinkite esamą reprezentacinį gaminį. Viršuje „Gaminio nuotraukos“
   pasirinkite 1000 × 500 px WebP nuotrauką, patikrinkite, kad matote jos
   miniatiūrą, ir spauskite tik „Išsaugoti pakeitimus“. Nuotrauka turi
   atsirasti galerijoje ir išlikti po puslapio perkrovimo.
2. **Naujas gaminys:** `/admin/produktai/naujas` → pavadinimas, aprašymas,
   „Paskelbtas svetainėje“, reprezentaciniam gaminiui nepažymėkite
   „Internetinė prekė“ → pasirinkite 1000 × 500 px WebP nuotrauką ir
   spauskite tik „Sukurti gaminį“. Sistema išsaugos gaminį ir įkels nuotrauką.
3. Atidarykite `/kategorijos/<kategorija>` – kortelėje tik nuotrauka ir
   pavadinimas, 2:1 be apkarpymo, visa kortelė spaudžiama. Atidarykite
   `/gaminiai/<slug>` – galerijoje 2:1 nuotrauka.
4. Gaminio formoje patikrinkite: nėra „Trumpas aprašymas“, nėra SEO
   pavadinimo / SEO aprašymo laukų; yra vienas „Aprašymas *“; reprezentacinio
   gaminio formoje nėra variantų nuotraukų paaiškinimo.
5. Esamoje galerijoje pabandykite „Padaryti pagrindine“, „Pakeisti“,
   „Ištrinti nuotrauką“.
6. Po kiekvieno išsaugojimo patikrinkite, kad mygtukas vėl aktyvus, matomas
   pranešimas „Pakeitimai išsaugoti“, o puslapio perkrauti nereikia. Pakeiskite
   kategoriją ir išsaugokite dar kartą; tada dar kartą išsaugokite nekeisdami
   nuotraukų — abu kartus forma turi likti veikianti.
7. El. parduotuvė ir variantai veikia kaip anksčiau. Pilna patikra:
   `./scripts/verify.sh`.

## Rizikos ir apribojimai

1. **Seno įrašo originalai.** Iki SW-005 įkeltos nuotraukos DB neturi
   `originalPath` (originalai nebuvo saugomi); naujiems įkėlimams ir SW-005
   seed pakeistiems vaizdams originalai saugomi.
2. **Originalo failo saugykla.** Originalai ir WebP variantai yra tame pačiame
   `uploads` volume; atsarginėse kopijose turi būti abu katalogai
   (`products/` ir `originals/`).
3. **El. parduotuvė.** Jos nuotraukų proporcijos paliktos 4:5 / square pagal
   SW-005 ribą; atskiras sprendimas bus priimtas vėliau.
4. **SEO laukai.** DB ir API lygmenyje `seoTitle` / `seoDescription` išlieka,
   kad būtų suderinami su būsimu IA-02; darbuotojo gaminio formoje jų nėra.
5. **AI neįgyvendintas.** IA-01 ir IA-02 lieka idėjų registre (`TODO.md`),
   ne šios užduoties dalis.
6. **Nuotraukų API.** Įkėlimas vykdomas po vieną failą sekoje (UI leidžia
   pasirinkti kelis); esant dideliems kiekiams ateityje galima batch endpointą.
7. **Publikavimas** į Oracle demonstracinę ar production aplinką neatliktas ir
   neįeina į šią užduotį; jis planuojamas atskirai su Sakras-admin.

## Follow-up

- **Po priėmimo:** SW-005 įrašas perkeltas į `tasks/done/`; commit ir push į
  `origin/main` atlikti pagal Marijaus autorizaciją.
- **Ateityje:** IA-01 (AI nuotraukų paruošimas) ir IA-02 (AI SEO) atskirais
  patvirtintais ciklais; el. parduotuvės nuotraukų proporcijų sprendimas.
- **Artimiausi žingsniai:** tolesni pastebėjimai / korekcijų ciklai tik
  Marijui patvirtinus; demonstracinės aplinkos publikavimas (O-005, M4)
  atskirai su Sakras-admin.

## Žmogaus priėmimas

- **Data:** 2026-12-16
- **Priėmė:** Marijus (Product Owner).
- **Sprendimas:** SW-005 praktinis priėmimas sėkmingas — visi aptarti trūkumai
  pašalinti, funkcionalumas veikia, rezultatas patvirtintas.
- **Riba:** tai produkto praktinio priėmimo patvirtinimas; publikavimas į
  Oracle aplinką neįtrauktas.

## Užbaigimo įrašas

- **Statusas:** DONE / HUMAN_APPROVED
- **Rezultatas:** nuotraukų administravimas pasiekiamas ir veikia gaminio
  kūrimo bei redagavimo formoje; pasirinktos nuotraukos įkeliamos tik
  paspaudus „Išsaugoti pakeitimus“ (vieningas kūrimo ir redagavimo kelias, be
  atskiro įkėlimo mygtuko); keli failai, galerija, pagrindinė, eiliškumas,
  pakeitimas, trynimas, originalai; reprezentacinė kortelė tik nuotrauka 2:1
  ir pavadinimas; vienas „Aprašymas“ laukas; SEO laukai pašalinti iš gaminio
  formos; sąsaja supaprastinta; išsaugojimo ciklas visada užbaigiamas
  (mygtukas aktyvus, pranešimas „Pakeitimai išsaugoti“, klaidų apdorojimas ir
  pakartojimas); paletė, tipografija, katalogo atskyrimas ir variantai
  nepakeisti; administravimo filtrai reaktyvūs; terminija „Prekės“; mobilusis
  meniu tamsus ir automatiškai užsidarantis.
- **Verifikacija:** `./scripts/verify.sh` — žr. „Faktinis rezultatas“ aukščiau.
- **Sprendimai:** D-020, D-021; D-019 ir D-018 lieka galioti.
- **Dokumentų suderinimas:** atnaujinti `PRODUCT.md`, `TODO.md`,
  `CHANGELOG.md`, `docs/decisions.md`, `docs/architecture.md`,
  `docs/development.md`, `docs/design.md`; SW-004 perkeltas į
  `tasks/superseded/`.
- **Patvirtinimas:** Marijus, 2026-12-16.
- **Git:** commit ir push į `origin/main` pagal Marijaus autorizaciją.
- **Data:** 2026-12-16

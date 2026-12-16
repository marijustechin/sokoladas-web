# Sprendimų žurnalas

Čia fiksuojami projekto architektūriniai, organizaciniai ir kiti reikšmingi
sprendimai. Žurnalas padeda suprasti ne tik **kas** nuspręsta, bet ir **kodėl**,
kad vėlesnėse sesijose nebūtų atkuriamos jau atmestos alternatyvos.

## Taisyklės

- Sprendimo ID: `D-001`, `D-002`, ...
- Statusai: `Pasiūlyta`, `Patvirtinta`, `Atmesta`, `Pakeista`.
- Kiekvienas įrašas nurodo datą, sprendimą, priežastį, pasekmes ir kas jį
  patvirtino.
- Reikšmingos alternatyvos nurodomos tada, kai jos padėjo priimti sprendimą.
- **Pasiūlymai nelaikomi sprendimais.** Kol nėra aiškaus patvirtinimo, jie
  žymimi `Pasiūlyta` ir negali būti produkto įgyvendinimo pagrindas.
- Atviri klausimai, kuriems sprendimo dar nėra, fiksuojami atskirai skyriuje
  „Atviri sprendimai“.
- Pakeitus sprendimą, senas įrašas neperrašomas: pridedamas naujas įrašas su
  nuoroda į pakeistą sprendimą.
- Nepatvirtintos verslo taisyklės, įgyvendintos MVP metu, registruojamos
  skyriuje „MVP prielaidos“. Jos nėra sprendimai ir negali būti pateikiamos
  kaip savininkės patvirtintos taisyklės.

## Patvirtinti sprendimai

### D-001 — Projekto savarankiškumas

- **Data:** 2026-12-13
- **Statusas:** Patvirtinta
- **Patvirtino:** Marijus (Product Owner); suformuluota užduotyje SW-001
- **Sprendimas:** `sokoladas-web` yra naujas savarankiškas „Šokolado meistrų“
  reprezentacinės svetainės ir elektroninės parduotuvės projektas. Jis nėra
  ankstesnio `/home/marijus/Projektai/sokoladas` projekto refactoringas,
  tęsinys ar tiesioginis pakeitimų ciklas.
- **Kodėl:** naujam produktui reikia švarios techninės ir sprendimų bazės, o ne
  automatiško senų prielaidų paveldėjimo. Ankstesnis projektas išlieka vertingu
  verslo ir techninės patirties šaltiniu.
- **Alternatyvos:** tęsti seną projektą. Atmesta, nes tai būtų kitas produktas
  su sena technine ir organizacine istorija.
- **Pasekmės:** senas projektas naudojamas tik skaitymui; jo failai, konfigūracijos
  ir sprendimai nekopijuojami automatiškai. Verslo žinios gali būti
  pernaudojamos sąmoningai, atskirai įvertinus.

### D-002 — Produkto specifikacijos statusas

- **Data:** 2026-12-13
- **Statusas:** Pakeista (žr. D-009)
- **Patvirtino:** Marijus (Product Owner); suformuluota užduotyje SW-001
- **Sprendimas:** esamas [`PRODUCT.md`](../PRODUCT.md) yra pradinė medžiaga, o
  ne galutinė patvirtinta funkcinė specifikacija. Galutinė specifikacija bus
  pateikta atskirai.
- **Kodėl:** produkto reikalavimai dar nėra užbaigti. Įgyvendinimas pagal
  nepatvirtintą tekstą sukurtų sunkiai atsekamas klaidingas prielaidas.
- **Pasekmės:** produkto kodas nepradedamas tol, kol reikalingi reikalavimai
  nėra dokumentuoti ir patvirtinti. `PRODUCT.md` nekeičiamas be atskiro
  sprendimo ir užduoties.
- **Pakeitimas:** 2026-12-13, D-009 — detalios išankstinės funkcinės
  specifikacijos etapas atsisakytas. `PRODUCT.md` v0.1 tapo MVP realizacijos
  pagrindu; dokumentas tebėra ne galutinė verslo savininkės patvirtinta
  funkcinė specifikacija.

### D-003 — Aplinkų atskyrimas

- **Data:** 2026-12-13
- **Statusas:** Patvirtinta
- **Patvirtino:** Marijus (Product Owner); suformuluota užduotyje SW-001
- **Sprendimas:**
  - **DEV** — Marijaus CachyOS kompiuteris, OpenCode, Sakras-dev.
  - **Demonstracinė / testavimo aplinka** — Oracle Ubuntu serveris, domenas
    `sokoladas.eu`, Sakras-admin. Aplinka maksimaliai artima realioms
    eksploatavimo sąlygoms ir apsaugota nuo paieškos sistemų indeksavimo.
  - **Production** — domenas `sokoladomeistrai.lt`. Perėjimas atliekamas tik
    priėmus produktą ir pasirengus duomenų bei SEO migracijai.
- **Kodėl:** produkto kokybė turi būti tikrinama artimoje realybei aplinkoje, o
  production negali būti naudojamas kaip bandymų aikštelė.
- **Pasekmės:** iki produkto priėmimo jokių production publikavimų. Staging
  privalo būti neindeksuojama. Tikslus domenų perjungimas ir su tuo susiję
  infrastruktūros žingsniai dar nenuspręsti (žr. O-005).

### D-004 — DEV ir administravimo atsakomybių riba

- **Data:** 2026-12-13
- **Statusas:** Patvirtinta
- **Patvirtino:** Marijus (Product Owner); suformuluota užduotyje SW-001
- **Sprendimas:** Sakras-dev įgyvendina produktą, atlieka lokalią verifikaciją,
  užtikrina parengtį publikavimui, atlieka autorizuotą commit ir push, pateikia
  tikslų publikuotinos versijos identifikatorių bei dokumentuoja konfigūracijos,
  migracijų ir eksploatavimo reikalavimus. Sakras-admin, gavęs Marijaus
  nurodymą, publikuoja nurodytą versiją, atlieka serverio ir produkto
  verifikaciją, užtikrina atsargines kopijas, atkūrimą ir rollback bei pateikia
  įrodymus. Marijus neturi rankiniu būdu vykdyti publikavimo komandų.
- **Kodėl:** aiški atsakomybių riba sumažina riziką, kad kūrimo metu bus
  atsitiktinai keičiama gyva infrastruktūra, ir užtikrina, kad publikavimą
  atliktų už jį atsakingas operatorius.
- **Pasekmės:** Sakras-dev neatlieka Oracle administravimo veiksmų be atskiro
  įgaliojimo. Publikavimo sutartis detalizuojama
  [`docs/deployment.md`](deployment.md).

### D-005 — Užduočių ir projekto atminties modelis

- **Data:** 2026-12-13
- **Statusas:** Patvirtinta
- **Patvirtino:** Marijus (Product Owner); suformuluota užduotyje SW-001
- **Sprendimas:** naudojama `SW-NNN` užduočių numeracija, viena aktyvi užduotis
  vienu metu, užduoties įrašas su priėmimo kriterijais ir viena pagrindine
  verifikacijos komanda. Statusas `READY_FOR_HUMAN_REVIEW` nėra priėmimas;
  `DONE / HUMAN_APPROVED` suteikiamas tik Marijui patvirtinus. Detali tvarka —
  [`docs/workflow.md`](workflow.md).
- **Kodėl:** tęstinumą turi užtikrinti repozitoriume saugomi dokumentai, o ne
  pokalbių istorija. Viena aktyvi užduotis ir aiškūs statusai apsaugo nuo
  darbo išsibarstymo.
- **Pasekmės:** užduotys, kurių nepatvirtino Marijus, lieka `tasks/current/`.
  Nauji atradimai registruojami kaip follow-up, neplečiant aktyvios užduoties.

### D-006 — Technologijų ir architektūros atidėjimas

- **Data:** 2026-12-13
- **Statusas:** Pakeista (žr. D-010)
- **Patvirtino:** Marijus (Product Owner); suformuluota užduotyje SW-001
- **Sprendimas:** šiame etape nesirenkamas technologijų stack, framework'as,
  duomenų bazė, autentifikacijos modelis, hostingo mechanizmas ar kiti
  implementacijos sprendimai. Jie bus pasiūlyti ir užfiksuoti atskiroje
  tyrimo, projektavimo ir įgyvendinimo užduotyje, remiantis patvirtinta
  funkcine specifikacija.
- **Kodėl:** technologiniai sprendimai be žinomų reikalavimų būtų spekuliatyvūs
  ir galėtų apriboti produkto galimybes.
- **Pasekmės:** `docs/architecture.md` ir `docs/development.md` kol kas
  nekuriami. Jie atsiras tada, kai bus realaus dokumentuotino turinio.
- **Pakeitimas:** 2026-12-13, D-010 — technologijų stack patvirtintas.
  Konkrečios versijos, papildomos bibliotekos, repozitorijos organizavimas ir
  programos architektūra lieka SW-003 sprendimais.

### D-007 — Publikavimo sutarties principas

- **Data:** 2026-12-13
- **Statusas:** Patvirtinta
- **Patvirtino:** Marijus (Product Owner); suformuluota užduotyje SW-001
- **Sprendimas:** publikavimas yra kontroliuojamas DEV ir Sakras-admin
  perdavimas: publikuojama tik tiksliai identifikuota, DEV aplinkoje
  patikrinta versija; Sakras-admin atlieka publikavimą ir verifikaciją bei
  užtikrina atsargines kopijas ir rollback. Konkrečios komandos ir
  infrastruktūros konfigūracijos nekuriamos, kol nepasirinkta produkto
  architektūra.
- **Kodėl:** publikavimo rizika turi būti valdoma atskirai nuo kūrimo, o
  nekintamas versijos identifikatorius leidžia atkurti arba atšaukti
  publikavimą.
- **Pasekmės:** detali sutartis —
  [`docs/deployment.md`](deployment.md). Nekuriamos publikavimo komandos
  „į priekį“.

### D-008 — Domenų ir demo aplinkos tvarka iki publikavimo sprendimo

- **Data:** 2026-12-13
- **Statusas:** Patvirtinta
- **Patvirtino:** Marijus (Product Owner)
- **Sprendimas:**
  - Ankstesnio projekto naudojamas `sokoladas.eu` domenas nėra kliūtis naujojo
    produkto projektavimui ir įgyvendinimui.
  - Numatoma, kad naujasis produktas ilgainiui pakeis ankstesnio projekto
    demonstracinę aplinką.
  - Iki atskiro publikavimo sprendimo esamos demonstracinės aplinkos nekeisti.
  - Production domeno `sokoladomeistrai.lt` neliesti.
  - O-005 paliekamas atviras iki demonstracinės aplinkos publikavimo
    parengimo ir nelaikomas M2 ar M3 etapų blokatoriumi.
  - Kontroliuojamas demonstracinės aplinkos pakeitimas planuojamas kartu su
    Sakras-admin atskiroje infrastruktūros sesijoje.
- **Kodėl:** domenų klausimas neturi stabdyti produkto specifikacijos ir
  pirminio įgyvendinimo, tačiau esama gyva aplinka negali būti keičiama be
  atskiro, kontroliuojamo publikavimo sprendimo.
- **Pasekmės:** M2 ir M3 gali vykti nesant O-005 sprendimo. O-005 lieka
  atviras iki M4 pasirengimo; iki tol jokių `sokoladas.eu` ar
  `sokoladomeistrai.lt` aplinkos pokyčių.

### D-009 — MVP-first produkto kūrimo metodika

- **Data:** 2026-12-13
- **Statusas:** Patvirtinta
- **Patvirtino:** Marijus (Product Owner); sprendimas suformuluotas SW-002
  kartu su Današu (Product & Solution Architect)
- **Sprendimas:**
  - Sąmoningai atsisakoma išankstinio detalios funkcinės specifikacijos
    rengimo.
  - [`PRODUCT.md`](../PRODUCT.md) v0.1 yra Product Owner patvirtinta pradinė
    produkto vizija ir MVP realizacijos pagrindas, bet ne galutinė verslo
    savininkės patvirtinta funkcinė specifikacija.
  - Sakras-dev turi didelę kūrybinę ir inžinerinę autonomiją techniniams,
    dizaino ir funkciniams sprendimams ten, kur vizija palieka pasirinkimo
    laisvę.
  - Nepatvirtintos verslo taisyklės gali būti įgyvendintos kaip dokumentuotos,
    lengvai pakeičiamos MVP prielaidos. Jos registruojamos šiame žurnale
    (žr. [„MVP prielaidos“](#mvp-prielaidos)) ir niekada nepateikiamos kaip
    savininkės patvirtinti sprendimai.
  - MVP yra realiai veikianti, tolesniam vystymui tinkama programa su duomenų
    baze, administravimu, autentifikacija, nuotraukų valdymu, krepšeliu ir
    užsakymo eiga pagal pagrįstą apimtį, o ne statinis prototipas.
  - Išorinės integracijos, kurioms trūksta prieigų, sutarčių ar patvirtintų
    verslo taisyklių, gali likti testinės arba neaktyvuotos. MVP nelaikomas
    automatiškai parengtu realiai prekybai.
  - Produkto funkcionalumas tikslinamas vertinant veikiančią programą;
    išankstinis dešimčių smulkių implementacijos užduočių sąrašas nekuriamas.
- **Kodėl:** verslo taisyklės patikimiausiai tikslinamos vertinant veikiantį
  produktą. Išankstinė detalioji specifikacija atitolintų rezultatą ir sukurtų
  klaidingo tikslumo įspūdį.
- **Alternatyvos:** parengti detalią funkcinę specifikaciją iki programavimo
  (atitiko pirminį M2 planą). Atmesta, nes tai reikalautų daug savininkės laiko
  dar neparodžius, kaip produktas veiks.
- **Pasekmės:** atskiras detalios specifikacijos etapas panaikinamas; vietoj jo
  rengiama ši užduotis (SW-002) ir kompleksinė tyrimo, projektavimo ir MVP
  užduotis (SW-003). O-001 tampa klausimu, derinamu iteratyviai. D-002
  pakeistas.

### D-010 — Patvirtintas technologinis pagrindas

- **Data:** 2026-12-13
- **Statusas:** Patvirtinta
- **Patvirtino:** Marijus (Product Owner); sprendimas suformuluotas SW-002
- **Sprendimas:** produkto technologinis pagrindas:
  - TypeScript;
  - Next.js (App Router);
  - Tailwind CSS;
  - NestJS;
  - Fastify;
  - Zod;
  - PostgreSQL;
  - Prisma ORM;
  - Docker ir Docker Compose.

  Konkrečios technologijų versijos, papildomos bibliotekos, repozitorijos
  organizavimas ir programos architektūra parenkami SW-003 metu, atlikus
  aktualų technologijų tyrimą.
- **Kodėl:** pasirinktas tradicinis, komandoje jau naudojamas stack leidžia
  sutelkti dėmesį į produktą, o ne į technologijų paiešką. TypeScript ir Zod
  užtikrina tipų bei duomenų validacijos nuoseklumą, PostgreSQL ir Prisma —
  brandžią duomenų bazę ir ORM, Docker — atkuriamą aplinką.
- **Pasekmės:** D-006 pakeistas. SW-002 metu priklausomybės nediegtos ir
  programa neinicijuota. Stack patvirtinimas nėra architektūros patvirtinimas:
  duomenų modelis, autentifikacija, integracijos ir publikavimo mechanizmas
  sprendžiami SW-003 ir fiksuojami `docs/decisions.md` bei
  `docs/architecture.md`, kai bus realaus turinio.

### D-011 — Monorepo ir web/API atskyrimas

- **Data:** 2026-12-13
- **Statusas:** Patvirtinta
- **Patvirtino:** Sakras-dev pagal D-009 suteiktą inžinerinę autonomiją;
  Marijus patvirtino užduoties įgaliojimą, o ne atskirą techninį sprendimą
- **Sprendimas:** vienas pnpm monorepo su `apps/web` (Next.js), `apps/api`
  (NestJS + Fastify) ir `packages/contracts` (Zod). Naršyklė su API bendrauja
  tik per Next `/api` ir `/media` perrašymus.
- **Kodėl:** atskirtos atsakomybės leidžia savarankiškai testuoti verslo logiką
  ir užtikrina same-origin slapukus be CORS. Bendros Zod sutartys pašalina
  skirtumus tarp formų ir API.
- **Alternatyvos:** Next.js API routes viename procese. Atmesta, nes NestJS
  patvirtintas stack'e (D-010) ir verslo logika tampa sunkiau testuojama.
- **Pasekmės:** du diegimo artefaktai; publikavimo sutartis papildyta
  12 skyriumi.

### D-012 — Sesijinė autentifikacija ir rolės

- **Data:** 2026-12-13
- **Statusas:** Patvirtinta
- **Patvirtino:** Sakras-dev pagal D-009 inžinerinę autonomiją
- **Sprendimas:** autentifikacija vykdoma DB saugomomis sesijomis. Slaptažodžiai
  maišomi `node:crypto` scrypt, sesijos žetonas saugomas kaip SHA-256 hash,
  slapukas `httpOnly` + `SameSite=Lax` + `Secure` HTTPS aplinkoje. Rolės:
  `ADMIN`, `EDITOR`, `CUSTOMER`.
- **Kodėl:** nereikia išorinio tapatybės teikėjo ar papildomų paslapčių; sprendimas
  audituojamas ir pakankamas MVP. Google/Facebook OAuth paliekamas vėlesniam
  etapui, nes nėra prieigų ir sutarčių.
- **Pasekmės:** el. pašto patvirtinimas ir slaptažodžio atkūrimo laiškai MVP
  neveikia realiai; demo režimu atkūrimo nuoroda grąžinama testiniu būdu.

### D-013 — Automatinis nuotraukų pipeline'as

- **Data:** 2026-12-13
- **Statusas:** Patvirtinta
- **Patvirtino:** Sakras-dev pagal D-009 inžinerinę autonomiją
- **Sprendimas:** administratorius įkelia originalą, `sharp` pakoreguoja
  orientaciją, pašalina metaduomenis ir sukuria 480/960/1600 px WebP variantus.
  DB saugo pagrindinį kelią, matmenis ir variantų sąrašą.
- **Kodėl:** PRODUCT.md 14 skyrius reikalauja, kad darbuotojas nekonvertuotų
  failų rankiniu būdu. Iš anksto paruošti variantai mažina LCP ir perduodamų
  duomenų kiekį.
- **Pasekmės:** nuotraukos saugomos išoriniame volume; DB ir failai turi būti
  atkuriami kartu.

### D-014 — Serveris – kainos ir užsakymo autoritetas

- **Data:** 2026-12-13
- **Statusas:** Patvirtinta
- **Patvirtino:** Sakras-dev pagal D-009 inžinerinę autonomiją
- **Sprendimas:** krepšelis laikomas naršyklėje, tačiau kiekviena kaina, akcija,
  pristatymas ir užsakymo suma perskaičiuojami API. Užsakymo eilutės saugo
  momentinę kainos ir pavadinimo kopiją.
- **Kodėl:** kliento kaina negali būti pasitikėjimo šaltinis; istoriniai
  užsakymai neturi keistis pakeitus produktą.
- **Pasekmės:** krepšelio patikra yra atskiras API kvietimas; kainų pasikeitimas
  parodomas pirkėjui prieš užsakymą.

### D-015 — Demo integracijų riba

- **Data:** 2026-12-13
- **Statusas:** Patvirtinta
- **Patvirtino:** Sakras-dev pagal D-009 inžinerinę autonomiją
- **Sprendimas:** mokėjimai, el. laiškai, „Omniva“, „Agnum“, OAuth ir analitika
  MVP neintegruojami realiai. Mokėjimas imituojamas tik `DEMO_MODE=1` ir
  `PAYMENTS_MODE=demo`; visos kitos sritys dokumentuojamos kaip atidėtos.
- **Kodėl:** nėra sutarčių, prieigų ir patvirtintų verslo taisyklių. Imitacija
  leidžia patikrinti užsakymo eigą neapgaunant pirkėjo.
- **Pasekmės:** MVP nėra tinkamas realiai prekybai be papildomų integracijų ir
  teisinių patvirtinimų.

### D-016 — Normalizuota paieška

- **Data:** 2026-12-13
- **Statusas:** Patvirtinta
- **Patvirtino:** Sakras-dev pagal D-009 inžinerinę autonomiją
- **Sprendimas:** `Product.searchText` saugomas be lietuviškų diakritikų; toks
  pats normalizavimas taikomas paieškos užklausai.
- **Kodėl:** pirkėjai dažnai rašo „karstos“, „sokoladas“ be diakritikų. Paprastas
  `ILIKE` tokių užklausų nerastų.
- **Pasekmės:** paieška veikia ir su diakritikais, ir be jų. Keičiant paieškos
  laukus, būtina atnaujinti `searchText`.

### D-017 — Turinio modelis ir administravimo rolės

- **Data:** 2026-12-13
- **Statusas:** Patvirtinta
- **Patvirtino:** Sakras-dev pagal D-009 inžinerinę autonomiją
- **Sprendimas:** MVP turinys valdomas `Page` (Markdown), `Store`,
  `SiteSettings` ir `Inquiry` modeliais. `EDITOR` gali valdyti katalogą,
  užsakymus, turinį ir užklausas; `ADMIN` papildomai valdo darbuotojus.
  Užsakymų šalinimo funkcija nesukurta sąmoningai.
- **Kodėl:** tai padengia kasdienį Aušros ir Violetos darbą be perteklinės CMS
  ar teisių matricos. Užsakymų istorija turi išlikti.
- **Pasekmės:** tikslios rolės ir teisės gali būti tikslinamos po demonstravimo;
  tai MVP prielaida.

### D-018 — SW-003 MVP priėmimas ir vizualinės krypties patvirtinimas

- **Data:** 2026-12-13
- **Statusas:** Patvirtinta
- **Patvirtino:** Marijus (Product Owner) ir Današas (Product & Solution
  Architect)
- **Sprendimas:**
  - SW-003 rezultatas priimamas kaip pirminė veikianti „Šokolado meistrų“
    MVP versija ir tinkama bazė nuosekliems korekcijų ciklams.
  - MVP-first eksperimentas laikomas sėkmingu.
  - Pasirinkta vizualinė kryptis (mobile first, Open Sans, šokolado `#522C1B`,
    karamelės `#B07E5B`, kremo `#EBDCCD`, fotografija kaip pagrindinis
    akcentas) patvirtinama kaip tolesnio produkto vystymo pagrindas.
  - Dokumentuotos MVP prielaidos, atidėtos integracijos ir žinomi apribojimai
    išlieka aktualūs.
  - Išsami administravimo aplinkos žmogaus peržiūra atliekama kitame etape.
- **Kodėl:** pirmoji veikianti versija parodė, kad pasirinkta kryptis atitinka
  produkto viziją ir techniškai yra pakankama tolesniam darbui. Tolesnis
  tikslinimas efektyvesnis su veikiančiu produktu nei su išankstine
  specifikacija.
- **Riba:** tai nėra galutinis produkto funkcinis, saugumo ar production
  parengties patvirtinimas; reali prekyba be papildomų integracijų ir teisinių
  patvirtinimų negalima.
- **Pasekmės:** korekcijos atliekamos atskirais ciklais (SW-004 ir toliau);
  publikavimas lieka atskiras sprendimas (M4, O-005). D-009 metodika
  tęsiama.

### D-019 — Katalogo atskyrimas, hierarchinės kategorijos, variantai ir vizualinės krypties išsaugojimas

- **Data:** 2026-12-16
- **Statusas:** Patvirtinta
- **Patvirtino:** Marijus (Product Owner) ir Današas (Product & Solution
  Architect); suformuluota SW-004; vizualinę kryptį tiesiogiai įvertino ir
  patvirtino Marijus.
- **Sprendimas:**
  - **Vienas gaminių katalogas ir viena administravimo forma.** Gaminio
    publikavimą ir paskirtį apibrėžia du požymiai: `isPublished`
    (publikuojamas svetainėje) ir `isOnline` (internetinė prekė, pagal
    nutylėjimą `false`). `isPublished = true, isOnline = false` — reprezentacinė
    svetainės dalis; `isPublished = true, isOnline = true` — el. parduotuvė;
    `isPublished = false` — gaminys viešai nerodomas. Gaminys neturi būti
    dubliuojamas abiejuose kataloguose.
  - **Hierarchinės kategorijos.** Viena bendra kategorijų hierarchija be
    atskirų SHOWCASE / SHOP tipų. Kategorija gali turėti N vaikinių kategorijų,
    gylis dirbtinai neribojamas; ciklinės priklausomybės draudžiamos. Neaktyvi
    kategorija ir jos palikuonys viešai nerodomi. Pasirinkus tėvinę kategoriją,
    listingas apima jos ir visų palikuonių gaminius atitinkamai pagal
    reprezentacinį arba el. parduotuvės kontekstą.
  - **Reprezentacinė svetainės dalis.** Pagrindinėje navigacijoje — tiesioginės
    nuorodos į aktualių kategorijų listingus ir „El. parduotuvė“. Atskiro
    bendro puslapio „Mūsų gaminiai“ nekuriama. Reprezentacinėse kategorijose ir
    gaminių puslapiuose rodomi publikuojami neinternetiniai gaminiai, nėra
    kainų, akcijų, krepšelio ar kiekio; galimas kvietimas „Pirk internetu“ į
    el. parduotuvę arba atitinkamą jos kategoriją.
  - **Elektroninė parduotuvė.** Išlaikomas realizuotas dizainas ir
    funkcionalumas (listingai, kategorijos, paieška, kainų diapazonas,
    rūšiavimas, kortelės, gaminių puslapiai, akcijos, krepšelis, užsakymas),
    pritaikytas naujam modeliui. Visuose el. parduotuvės viešuose sąrašuose,
    rekomendacijose, kategorijų skaičiuose, paieškoje ir filtruose rodomi tik
    aktualiai internetu įsigyjami gaminiai.
  - **Supaprastinti gaminių variantai.** Gaminys gali neturėti variantų arba
    turėti vieną laisvai įvardijamą požymį (`Product.variantName`) ir
    neribotą pasirinkimo reikšmių skaičių (`ProductVariant`). Visiems
    variantams taikoma viena gaminio kaina ir bendra akcija. Variantai gali
    būti aktyvuojami / deaktyvuojami, turėti savo galerijos nuotrauką,
    sudėtį, alergenus ir maistinę vertę. Neaktyvūs variantai viešai
    nesiūlomi; variantinis gaminys be aktyvaus varianto nepatenka į el.
    parduotuvės listingus. Krepšelio eilutė identifikuoja gaminį ir variantą;
    serveris tikrina jų prieinamumą; užsakyme saugoma varianto momentinė
    kopija (`variantName`, `variantSnapshot`). Universalaus atributų variklio,
    kombinacijų matricos, individualių variantų kainų ar atskiros SKU sistemos
    nekuriama.
  - **Administravimas.** „Internetinė prekė“ varnelė pagal nutylėjimą
    nepažymėta. Ją pažymėjus rodomi kainos, akcijos ir variantų laukai;
    nepažymėjus — nerodomi. Išjungus el. prekybos ar publikavimo požymį,
    anksčiau įvesti duomenys netrinami. Kategorijų administravime galima
    pasirinkti tėvinę kategoriją; ciklai tikrinami serverio pusėje.
  - **Vizualinės krypties išsaugojimas.** Patvirtinta D-018 kryptis ir
    faktiškai realizuota paletė (šokolado `#522C1B` skalė, karamelė `#B07E5B`,
    kremas `#EBDCCD`, popierius `#FBF7F1`, raštas `#241610`, slopinantis
    tekstas `#6F5849`), Open Sans ir mobile-first nekeičiami; ankstesnė
    alternatyvi paletė negrąžinama. Faktinė paletė ir taisyklės užfiksuotos
    [`docs/design.md`](design.md).
  - **Originali vizualinė medžiaga.** Panaudoti tinkami `assets/` failai:
    abu logotipai, `site-identity` favicon ir demo figūrėlės nuotrauka,
    `page-not-found` 404 puslapiui, `bg.webp` titulinio puslapio istorijos
    blokui bei Open Graph, du skaidrūs gaminių kadrai demo gaminiams.
    Originalūs failai `assets/` kataloge nekeičiami.
  - **Titulinis puslapis.** SW-004 metu neprojektuojamas iš naujo; išsaugota
    struktūra, blokai, išdėstymas ir paskirtis, atliktos tik būtinos katalogo,
    maršrutų, duomenų modelio ir originalios medžiagos adaptacijos.
- **Kodėl:** verslo savininkės asortimentas apima ir reprezentacinius fizinių
  parduotuvių gaminius, ir internetinę prekybą. Aiškus atskyrimas viename
  kataloge pašalina dublių riziką ir supaprastina darbuotojo darbą, o
  hierarchinės kategorijos bei variantai atitinka realią asortimento
  struktūrą (pvz., tortai → proginiai tortai; šokoladinė figūrėlė →
  šokolado rūšis → pieninis/juodasis/baltasis).
- **Pasekmės:** `Product.availability` pakeistas `isPublished` + `isOnline`
  modeliu; `Product.priceCents` gali būti tuščias reprezentaciniams gaminiams;
  įvestas `ProductVariant` ir kategorijos `parentId`; `OrderItem` išsaugo
  varianto kopiją. Viešieji maršrutai atskirti: reprezentacinė kategorija —
  `/kategorijos/[slug]`, reprezentacinis gaminys — `/gaminiai/[slug]`;
  el. parduotuvė — `/parduotuve` ir `/parduotuve/[slug]`. Migracija išsaugo
  esamus duomenis. MVP-010 prielaida pakeista; O-006 papildyta.

### D-020 — SW-005 praktinės katalogo ir administravimo korekcijos

- **Data:** 2026-12-16
- **Statusas:** Patvirtinta
- **Patvirtino:** Marijus (Product Owner), suformuluota SW-005 po SW-004
  praktinės peržiūros.
- **Sprendimas:**
  - **Nuotraukų administravimas gaminio formoje.** Nuotraukų galerija ir
    pasirinkimas yra tiesiogiai gaminio kūrimo ir redagavimo formoje. Darbuotojas
    pasirenka vieną ar kelias nuotraukas, mato miniatiūras, užpildo informaciją
    ir spaudžia „Išsaugoti pakeitimus“ — sistema išsaugo gaminį ir įkelia
    pasirinktas nuotraukas; atskiro įkėlimo mygtuko nereikia. Galima matyti
    galeriją, pasirinkti pagrindinę, keisti eiliškumą, pašalinti ir pakeisti
    nuotrauką. Išsaugomas originalus failas, o optimizuotos WebP versijos
    generuojamos pagal esamą `sharp` logiką (480/960/1600 px, ne didinant
    raiškos). Įkeliant nepavykus, rodomas suprantamas klaidos pranešimas.
  - **Reprezentacinių nuotraukų 2:1 formatas.** Reprezentacinėse gaminių
    kortelėse ir gaminių puslapiuose naudojamas 2:1 konteineris ir
    `object-contain`, kad profesionalios 1000 × 500 px nuotraukos nebūtų
    karpomos ar deformuojamos. El. parduotuvės nuotraukų atvaizdavimas lieka
    nepakitęs.
  - **Reprezentacinė kortelė — tik nuotrauka ir pavadinimas.** Pašalinami
    trumpas aprašymas, „Susipažinti“, rodyklė, kategorijos kartojimas ir
    papildomos žymos; visa kortelė yra viena nuoroda į gaminio puslapį.
  - **Vienas gaminio aprašymas.** Atskiras `Product.shortDescription` laukas
    pašalinamas; lieka vienas laukas „Aprašymas“ (`Product.description`).
  - **SEO laukai — ne kasdienio darbuotojo forma.** Rankiniai SEO title ir
    meta description laukai pašalinami iš įprastos gaminio administravimo
    formos; esami duomenys DB išsaugomi, juos ateityje valdys sistema ir
    išmanusis SEO (IA-02). URL slug ir sisteminis SEO išlieka.
  - **AI riba.** AI nuotraukų paruošimas (IA-01) ir AI SEO (IA-02) į šį
    korekcijų ciklą neįtraukiami; AI bus pasirenkamas pagalbininkas, o ne
    privalomas etapas.
- **Kodėl:** darbuotojas turi išmanyti gaminį, o ne SEO ar nuotraukų
  redagavimą; svarbiausia, kad būtų aišku, kur įkelti nuotraukas, o
  profesionalios ŠM nuotraukos nebūtų gadinamos. Paprasta kortelė geriau
  atitinka fotocentrišką patvirtintą kryptį.
- **Pasekmės:** `ProductImage` papildytas originalo metaduomenimis; naujas
  nuotraukos pakeitimo endpointas; `Product.shortDescription` pašalintas su
  migracija; gaminio formos aprašymo laukas pervadintas ir SEO skyrius
  pašalintas. SW-004 įrašas lieka istoriniu `tasks/superseded/`.

### D-021 — Reaktyvūs administravimo filtrai, „Prekės“ terminija ir mobilusis meniu

- **Data:** 2026-12-16
- **Statusas:** Patvirtinta
- **Patvirtino:** Marijus (Product Owner), suformuluota SW-005 praktinio
  priėmimo korekcijų cikle.
- **Sprendimas:**
  - **Reaktyvūs administravimo sąrašai.** Gaminių / prekių, užsakymų ir
    užklausų administravimo filtruose pasirinkimai (kategorija, būsena,
    paskirtis, tipas) taikomi automatiškai, tekstinė paieška — su 300 ms
    debounce. Atskiri „Filtruoti“ / „Ieškoti“ mygtukai pašalinti. Filtrai
    veikia kartu, rezultatai atnaujinami per `router.replace(..., { scroll: false })`
    neperkraunant viso puslapio; keičiant filtrą puslapiavimas grąžinamas į
    pirmą puslapį.
  - **Vieninga terminija — „Prekė“.** Sisteminėje ir administravimo vartotojo
    sąsajoje „Produktai“ ir „Gaminiai“ vienodai keičiami į „Prekės“,
    „Naujas gaminys“ → „Nauja prekė“, „Gaminio nuotraukos“ → „Prekės
    nuotraukos“, „Sukurti gaminį“ → „Sukurti prekę“, „Ištrinti gaminį“ →
    „Ištrinti prekę“ ir analogiškai kiti sisteminiai užrašai. Terminas
    pasirinktas, nes įmonė prekiauja ne tik gaminama produkcija, bet ir kava,
    arbata, arbatinukais bei dovanų aksesuarais. Rinkodaros ir reprezentaciniuose
    tekstuose žodis „gaminys“ gali likti, kai kalbama apie ŠM gaminamą
    produkciją. Techniniai modeliai, API, duomenų laukai ir maršrutai dėl
    terminijos nekeičiami.
  - **Reprezentacinių prekių kaina administravimo sąraše.** Prekių sąrašo
    kainos stulpelyje reprezentacinėms prekėms (`isOnline = false`) rodomas
    brūkšnys „—“, o serveris joms negrąžina aktyvios kainos; promo žyma taip
    pat nerodoma.
  - **Mobilusis meniu.** Meniu fonas — tamsus šokoladinis (`chocolate-900`),
    punktų tekstai — kreminiai (`cream`), rodyklės — karamelės akcentas,
    uždarymo ikona ir kiti elementai pritaikyti tamsiam fonui, logotipui
    naudojamas kreminis variantas. Pasirinkus bet kurią navigacijos nuorodą
    (įskaitant jau atidarytą puslapį), meniu uždaromas, pašalinamas foninis
    užtemdymas ir atkuriama įprasta puslapio slinktis.
- **Kodėl:** filtravimas be papildomo paspaudimo ir be pilno perkrovimo
  paspartina kasdienį darbą; vieninga „Prekės“ terminija atspindi realų
  asortimentą; tamsus mobilusis meniu dera prie patvirtintos paletės, o
  automatinis uždarymas pašalina kliūvantį elgesį telefone.
- **Pasekmės:** pridėti `ProductFilters`, `OrderFilters`, `InquiryFilters`
  klientiniai komponentai; atnaujintos administravimo ir viešosios sąsajos
  tekstų eilutės bei `SiteHeader` mobilusis meniu; paletė, Open Sans ir bendra
  dizaino kryptis nepakeistos.

## Atviri sprendimai

Šie klausimai dar nėra priimti. Jie nėra reikalavimai ir negali būti
naudojami kaip produkto įgyvendinimo pagrindas.

### O-001 — Galutinė funkcinė specifikacija

Reikia apibrėžti asortimentą, užsakymo eigą, mokėjimus, pristatymą, grąžinimą,
turinio administavimą, naudotojų paskyras ir kitas verslo taisykles.
Atsakingi: Marijus, Današas ir Violeta. Tikslas: buvo etapas M2 (žr.
patikslinimą žemiau).

**Patikslinimas (D-009, 2026-12-13):** atskiras detalios funkcinės
specifikacijos etapas atsisakytas. Verslo taisyklės tikslinamos vertinant
veikiantį MVP; nepatvirtintos taisyklės laikinai įgyvendinamos kaip
[MVP prielaidos](#mvp-prielaidos). Galutinius sprendimus tvirtina Marijus ir
Violeta.

### O-002 — Technologijų stack ir architektūra

Reikia pasirinkti frontend, backend, duomenų saugyklą, autentifikacijos modelį,
mokėjimų ir kitas integracijas, hostingo mechanizmą bei publikavimo būdą.
Atsakingi: Sakras-dev (pasiūlymas), Marijus (sprendimas). Galima po O-001.

**Patikslinimas (D-010, 2026-12-13):** technologijų stack patvirtintas. Lieka
atvira: konkrečios versijos, papildomos bibliotekos, repozitorijos
organizavimas, programos architektūra, autentifikacijos modelis, mokėjimų ir
kitų integracijų sprendimai bei hostingo ir publikavimo mechanizmas.
Sprendžiama SW-003 metu; publikavimo mechanizmas — iki M4.

### O-003 — Duomenų ir SEO migracija

Reikia nustatyti esamo turinio ir duomenų šaltinius, URL žemėlapį, redirect'us,
metaduomenis, vaizdų migraciją ir SEO perėjimo tvarką. Atsakingi: Marijus,
Violeta ir Sakras. Tikslas: etapas M6.

### O-004 — Kalbos, teisiniai ir analitikos reikalavimai

Reikia nuspręsti dėl kalbų, privatumo politikos, sutikimo (consent), naudojimo
sąlygų, analitikos ir prieinamumo reikalavimų. Atsakingi: Marijus ir Violeta.
Tikslas: specifikacijos etapas.

**Patikslinimas (D-009, 2026-12-13):** atskiro specifikacijos etapo nebėra;
sprendimai priimami MVP metu ir turi būti užbaigti prieš production.

### O-005 — Domenų ir staging aplinkos suderinamumas

Užduotyje nurodyta, kad demo/test aplinka naudos `sokoladas.eu`, o production —
`sokoladomeistrai.lt`. Abu domenai šiuo metu susiję su ankstesniu `sokoladas`
projektu ir jo infrastruktūra. Reikia suderinti, kaip nauja aplinka sugyvens su
esama, kada ir kaip bus perjungiami domenai bei kaip bus apsaugoti veikiantys
servisai. Atsakingi: Marijus ir Sakras-admin. Būtina išspręsti prieš M4 ir M8.

**Patikslinimas (D-008, 2026-12-13):** O-005 nėra M2 ar M3 blokatorius.
Iki atskiro publikavimo sprendimo esamos `sokoladas.eu` demonstracinės aplinkos
nekeisti ir `sokoladomeistrai.lt` production domeno neliesti. Klausimas
paliekamas atviras iki demonstracinės aplinkos publikavimo parengimo;
kontroliuojamas pakeitimas planuojamas su Sakras-admin atskiroje
infrastruktūros sesijoje.

### O-006 — Vizualinė tapatybė ir turinys

Reikia apibrėžti prekės ženklą, logotipą, spalvas, tipografiką, produkto
nuotraukas, tekstus ir kas už juos atsako. Atsakinga: Violeta, padedant
Današui. Tikslas: specifikacijos ir projektavimo etapas.

**Patikslinimas (SW-002, 2026-12-13):** patvirtinta vizualinė kryptis —
mobile first, viena šriftų šeima Open Sans, šokolado `#522C1B`, karamelės
`#B07E5B` ir kremo `#EBDCCD` spalvos, modernus, šiltas, neperkrautas dizainas,
kokybiškos gaminių nuotraukos kaip pagrindinis akcentas ir lietuviška
terminija („pirkėjas“). Lieka atvira: logotipas, kitos prekės ženklo detalės,
gaminių nuotraukos ir tekstai bei atsakomybė už juos. Dizaino sistema,
kompozicija, navigacija ir puslapių struktūra — Sakro-dev sprendimas SW-003.

**Patikslinimas (D-018, 2026-12-13):** SW-003 priėmimu vizualinė kryptis
patvirtinta kaip tolesnio vystymo pagrindas. Logotipas ir prekės ženklo
detalės, tikros gaminių nuotraukos bei tekstai lieka tolimesnio šlifavimo ir
savininkės turinio klausimas.

**Patikslinimas (D-019, 2026-12-16):** panaudota savininkės pateikta originali
vizualinė medžiaga (logotipai, site identity, 404 iliustracija, istorijos
nuotrauka, du demo gaminių kadrai). Faktinė patvirtinta paletė ir dizaino
taisyklės užfiksuotos [`docs/design.md`](design.md); logotipas pakeistas
originaliu, o ne ankstesniu demonstraciniu sprendimu.

**Papildymas (2026-12-16):** būsimo funkcionalumo idėja „Išmanusis
administravimas — AI gaminių nuotraukų paruošimas“ užfiksuota
[`TODO.md`](../TODO.md) backlog skyriuje. Tai nėra patvirtintas reikalavimas ar
šio klausimo sprendimas.

## MVP prielaidos

Nepatvirtintos verslo taisyklės, būtinos veikiančiam MVP, fiksuojamos čia kaip
atskiros, lengvai pakeičiamos prielaidos.

- Numeracija: `MVP-001`, `MVP-002`, ...
- Įraše nurodoma: pati prielaida, kodėl jos reikia MVP veikimui, kur ji
  įgyvendinta ir kaip būtų keičiama.
- Statusas visada `MVP prielaida`; tai nėra savininkės patvirtintas sprendimas
  ir negali būti taip pateikiamas.
- Prielaidos izoliuojamos taip, kad verslo taisyklės pakeitimas nereikalautų
  perrašyti sistemos.
- Kai Marijus ar Violeta patvirtina taisyklę, ji perkeliama į
  [„Patvirtinti sprendimai“](#patvirtinti-sprendimai) arba
  [`PRODUCT.md`](../PRODUCT.md), o prielaidos įrašas pažymimas `Pakeista`.

### MVP-001 — Pristatymo tarifas ir slenkstis

- **Statusas:** MVP prielaida
- **Prielaida:** pristatymas Lietuvoje — 3,50 €; nemokamas nuo 40 €. Atsiėmimas
  parduotuvėje nemokamas.
- **Kodėl reikia:** be tarifo negalima apskaičiuoti galutinės sumos.
- **Kur įgyvendinta:** `SiteSettings.shippingFeeCents`,
  `freeShippingThresholdCents`; `apps/api/src/orders/shipping.ts`;
  `/admin/nustatymai`.
- **Kaip keičiama:** administravime, be kodo pakeitimų. Patvirtinus — įrašyti
  į produkto dokumentą ir pažymėti šią prielaidą `Pakeista`.

### MVP-002 — Testinis mokėjimas

- **Statusas:** MVP prielaida
- **Prielaida:** pirkėjas gali patvirtinti užsakymą ir imituoti sėkmingą
  apmokėjimą; realus mokėjimas neatliekamas.
- **Kodėl reikia:** reikia parodyti užsakymo eigą ir admin funkcijas be
  mokėjimų sutarties.
- **Kur įgyvendinta:** `POST /api/orders/:number/pay`, `DemoPayButton`,
  `PAYMENTS_MODE=demo`.
- **Kaip keičiama:** įdiegus teikėją, demo maršrutas išjungiamas production
  režimu ir pakeičiamas teikėjo callback'u.

### MVP-003 — Parduotuvių sąrašas

- **Statusas:** MVP prielaida
- **Prielaida:** demo aplinkoje rodomi trys atsiėmimo taškai (Vilnius ×2,
  Kaunas), paimti iš viešos informacijos.
- **Kodėl reikia:** atsiėmimo pasirinkimas ir „Parduotuvės“ puslapis.
- **Kur įgyvendinta:** `Store` modelis, `seed.ts`, `/admin/parduotuves`.
- **Kaip keičiama:** administratorius koreguoja adresus, darbo laiką ir aktyvumą.

### MVP-004 — Demonstracinis asortimentas ir nuotraukos

- **Statusas:** MVP prielaida
- **Prielaida:** visi seed gaminiai yra fiktyvūs, `isDemo = true`; sudėtis ir
  alergenai pažymėti kaip nepatvirtinti; dalis nuotraukų — iliustracinės
  Pexels, dalis — savininkės originali medžiaga iš `assets/` (skirta tik
  demonstravimui).
- **Kodėl reikia:** reikia reprezentatyvaus katalogo be tariamų maisto saugos
  faktų.
- **Kur įgyvendinta:** `prisma/seed.ts`, demo banner'as, produkto puslapio
  įspėjimas, `prisma/seed-assets/CREDITS.md`.
- **Kaip keičiama:** įkeliant tikrus produktus ir nuotraukas per administravimą.
- **Patikslinimas (D-019, 2026-12-16):** demo gaminiai išskaidyti pagal
  `isOnline`; dviem demo gaminiams ir figūrėlei panaudoti originalūs
  `assets/` vaizdai, išsaugant originalus.

### MVP-005 — Lojalumo kortelė be „Agnum“

- **Statusas:** MVP prielaida
- **Prielaida:** registruotas pirkėjas gauna skaitmeninę kortelę su Code 128
  brūkšniniu kodu; nuolaidos taisyklės netaikomos ir neintegruotos.
- **Kodėl reikia:** PRODUCT.md 12 sk. numato kortelę, tačiau integracija
  nepatvirtinta.
- **Kur įgyvendinta:** `User.loyaltyCardNumber`, `/paskyra`, `bwip-js`.
- **Kaip keičiama:** patvirtinus „Agnum“ sąsają, kortelės numeris susiejamas su
  išorine sistema; nuolaidos taisyklės įgyvendinamos atskirai.

### MVP-006 — Viena lietuvių kalba

- **Statusas:** MVP prielaida
- **Prielaida:** MVP turinys ir administravimas — tik lietuvių kalba.
- **Kodėl reikia:** O-004 nepriimtas, o dvikalbė struktūra padidintų apimtį.
- **Kur įgyvendinta:** visi maršrutai ir tekstai.
- **Kaip keičiama:** įvedus `next-intl` arba lygiavertę struktūrą; DB laukai
  turėtų būti papildyti vertimų lentelėmis.

### MVP-007 — Rolės ADMIN / EDITOR

- **Statusas:** MVP prielaida
- **Prielaida:** `EDITOR` gali valdyti katalogą, užsakymus, turinį, parduotuves
  ir užklausas, bet ne darbuotojus ir ne savo rolę.
- **Kodėl reikia:** PRODUCT.md mini Aušros ir Violetos skirtingą atsakomybę.
- **Kur įgyvendinta:** `RolesGuard`, `/admin/darbuotojai`, `AdminShell`.
- **Kaip keičiama:** išplėtus teisių matricą pagal patvirtintą tvarką.

### MVP-008 — Teisiniai tekstai yra juodraščiai

- **Statusas:** MVP prielaida
- **Prielaida:** privatumo, slapukų, pristatymo ir grąžinimo puslapiai yra
  demonstraciniai ir turi būti patvirtinti teisiškai.
- **Kodėl reikia:** be jų negalima užbaigti pirkimo formos ir privatumo
  informacijos.
- **Kur įgyvendinta:** seed `Page` įrašai, aiškiai pažymėti „Demonstracinis
  turinys“.
- **Kaip keičiama:** redaguojant `/admin/puslapiai` po teisinės peržiūros.

### MVP-009 — El. laiškai nesiunčiami

- **Statusas:** MVP prielaida
- **Prielaida:** užsakymo patvirtinimas, būsenos pasikeitimai ir slaptažodžio
  atkūrimas realiai el. paštu nesiunčiami.
- **Kodėl reikia:** nėra SMTP sutarties ir prieigų.
- **Kur įgyvendinta:** nėra siuntimo kodo; atkūrimo nuoroda demo režimu
  parodoma tiesiogiai.
- **Kaip keičiama:** prijungus transakcinių laiškų teikėją ir šablonus.

### MVP-010 — Prieinamumas valdomas rankiniu būdu

- **Statusas:** Pakeista (D-019)
- **Prielaida:** produkto prieinamumas nustatomas `ONLINE`,
  `IN_STORE_ONLY`, `SOLD_OUT`; sandėlio likučiai neskaičiuojami.
- **Kodėl reikia:** PRODUCT.md 4 sk. numato laikiną neprieinamumą ir
  sezoniškumą, bet ne sandėlio apskaitą.
- **Kur įgyvendinta (istorinė):** `Product.availability`, admin forma,
  katalogo filtrai.
- **Kaip keičiama:** įvedus inventorizacijos modulį.
- **Pakeitimas (D-019, 2026-12-16):** `Product.availability` panaikintas.
  Publikavimą ir paskirtį apibrėžia `isPublished` ir `isOnline`; internetinė
  prekė parduodama, kai ji publikuota, pažymėta `isOnline` ir (jei variantinė)
  turi bent vieną aktyvų variantą. Sandėlio likučiai vis dar neskaičiuojami.

### MVP-011 — Užsakymas be registracijos

- **Statusas:** MVP prielaida
- **Prielaida:** pagrindinis kelias — pirkti kaip svečiui; paskyra suteikia
  užsakymų istoriją ir lojalumo kortelę, bet nėra privaloma.
- **Kodėl reikia:** PRODUCT.md 7 sk. siūlo pirkti be registracijos; tai mažina
  kliūtis.
- **Kur įgyvendinta:** `Order.userId` nullable; `/uzsakymas` be prisijungimo.
- **Kaip keičiama:** registracijos reikalavimas būtų produkto sprendimas ir
  sąmoningai nebūtų numatytasis kelias.

### MVP-012 — Užsakymų būsenų eiga

- **Statusas:** MVP prielaida
- **Prielaida:** būsenos: `NEW → PAID → PREPARING → READY_FOR_PICKUP /
  SHIPPED → COMPLETED`; atšaukimas leidžiamas iki užbaigimo; apmokėto užsakymo
  atšaukimas reikalauja grąžinimo žymos.
- **Kodėl reikia:** reikia aiškios eigos administratoriui ir pirkėjui.
- **Kur įgyvendinta:** `ORDER_STATUS_FLOW`, `OrderManager`, `StatusBadge`.
- **Kaip keičiama:** koreguojant perėjimų lentelę ir UI žymes.

### MVP-013 — Demo apsauga

- **Statusas:** MVP prielaida
- **Prielaida:** demonstracinė aplinka neindeksuojama, rodo įspėjimą, o
  mokėjimai imituojami.
- **Kodėl reikia:** D-003 ir D-008 reikalauja apsaugoti staging ir production.
- **Kur įgyvendinta:** `DEMO_MODE`, `robots.ts`, `X-Robots-Tag`, demo banner'as,
  `PAYMENTS_MODE`.
- **Kaip keičiama:** production konfigūracija su `DEMO_MODE=0` ir realiu
  mokėjimu.

### MVP-014 — Individualių užsakymų forma be failo

- **Statusas:** MVP prielaida
- **Prielaida:** individualaus užsakymo ir verslo dovanų formos priima tekstinę
  informaciją; pavyzdžio failo įkėlimas neatidėtas vėlesniam etapui.
- **Kodėl reikia:** pagrindinis srautas veikia be failų saugyklos plėtros.
- **Kur įgyvendinta:** `Inquiry` modelis, `/individualus-uzsakymai`,
  `/verslo-dovanos`, `/admin/uzklausos`.
- **Kaip keičiama:** pridedant saugų failų įkėlimą su tuščių failų patikra.

### MVP-015 — Jokių analitikos įrankių

- **Statusas:** MVP prielaida
- **Prielaida:** MVP nenaudoja analitikos, reklamos ar trečiųjų šalių scriptų;
  cookie juosta informuoja apie būtinuosius slapukus.
- **Kodėl reikia:** O-004 nepriimtas; be sutikimo valdymo neatsakinga diegti
  analitiką.
- **Kur įgyvendinta:** `CookieConsent`, `/slapukai`.
- **Kaip keičiama:** įdiegus sutikimo valdymą ir pasirinktą analitiką.

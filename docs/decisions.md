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
- **Statusas:** Patvirtinta
- **Patvirtino:** Marijus (Product Owner); suformuluota užduotyje SW-001
- **Sprendimas:** esamas [`PRODUCT.md`](../PRODUCT.md) yra pradinė medžiaga, o
  ne galutinė patvirtinta funkcinė specifikacija. Galutinė specifikacija bus
  pateikta atskirai.
- **Kodėl:** produkto reikalavimai dar nėra užbaigti. Įgyvendinimas pagal
  nepatvirtintą tekstą sukurtų sunkiai atsekamas klaidingas prielaidas.
- **Pasekmės:** produkto kodas nepradedamas tol, kol reikalingi reikalavimai
  nėra dokumentuoti ir patvirtinti. `PRODUCT.md` nekeičiamas be atskiro
  sprendimo ir užduoties.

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
- **Statusas:** Patvirtinta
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

## Atviri sprendimai

Šie klausimai dar nėra priimti. Jie nėra reikalavimai ir negali būti
naudojami kaip produkto įgyvendinimo pagrindas.

### O-001 — Galutinė funkcinė specifikacija

Reikia apibrėžti asortimentą, užsakymo eigą, mokėjimus, pristatymą, grąžinimą,
turinio administavimą, naudotojų paskyras ir kitas verslo taisykles.
Atsakingi: Marijus, Današas ir Violeta. Tikslas: etapas M2.

### O-002 — Technologijų stack ir architektūra

Reikia pasirinkti frontend, backend, duomenų saugyklą, autentifikacijos modelį,
mokėjimų ir kitas integracijas, hostingo mechanizmą bei publikavimo būdą.
Atsakingi: Sakras-dev (pasiūlymas), Marijus (sprendimas). Galima po O-001.

### O-003 — Duomenų ir SEO migracija

Reikia nustatyti esamo turinio ir duomenų šaltinius, URL žemėlapį, redirect'us,
metaduomenis, vaizdų migraciją ir SEO perėjimo tvarką. Atsakingi: Marijus,
Violeta ir Sakras. Tikslas: etapas M6.

### O-004 — Kalbos, teisiniai ir analitikos reikalavimai

Reikia nuspręsti dėl kalbų, privatumo politikos, sutikimo (consent), naudojimo
sąlygų, analitikos ir prieinamumo reikalavimų. Atsakingi: Marijus ir Violeta.
Tikslas: specifikacijos etapas.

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

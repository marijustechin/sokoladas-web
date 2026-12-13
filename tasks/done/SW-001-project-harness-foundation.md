# SW-001 — Projekto harness pagrindas

- **ID:** SW-001
- **Sukurta:** 2026-12-13
- **Vykdytojas:** Sakras-dev
- **Užsakovas:** Marijus (Product Owner)
- **Architektas:** Današas
- **Statusas:** DONE / HUMAN_APPROVED
- **Patvirtinta:** Marijus (Product Owner), 2026-12-13; Današas pateikė teigiamą peržiūrą.
- **Pagrindinė verifikacija:** `./scripts/verify-docs.py && git diff --exit-code a8d0c4e -- PRODUCT.md`

## Tikslas

Parengti racionalų, proporcingą ir ilgalaikiam darbui tinkantį `sokoladas-web`
projekto harness, kad naujoje agento sesijoje būtų galima patikimai atkurti
projekto kontekstą, suprasti sprendimus, vykdyti užduotis, patikrinti rezultatus
ir tęsti darbą neprarandant ankstesnio darbo logikos.

## Kontekstas

- Repozitorija `git@github.com:marijustechin/sokoladas-web.git`, šaka `main`.
- Pradinis commit `a8d0c4e` turi tik `PRODUCT.md` su pavadinimu; jokio kodo,
  konfigūracijos ar ankstesnių užduočių nėra.
- `PRODUCT.md` nėra galutinė patvirtinta funkcinė specifikacija.
- Globalios OpenCode taisyklės apibrėžtos `~/.config/opencode/AGENTS.md`.
- Ankstesnis `/home/marijus/Projektai/sokoladas` projektas naudojamas tik kaip
  skaitymui skirtas informacijos šaltinis; jo failai nekeičiami.
- Technologijų stack, architektūra, duomenų bazė ir autentifikacija dar
  nepasirinkti.
- Tai naujas savarankiškas „Šokolado meistrų“ svetainės ir el. parduotuvės
  projektas, ne seno projekto refactoringas.

## Reikalavimai

1. Apibrėžti naujos sesijos konteksto atkūrimo tvarką ir dokumentų skaitymo
   seką.
2. Apibrėžti komandos vaidmenis ir atsakomybės ribas, įskaitant DEV ir
   infrastruktūros atskyrimą.
3. Apibrėžti užduočių gyvavimo ciklą, statusus, priėmimą ir verifikaciją.
4. Parengti aukšto lygio projekto vystymo žemėlapį.
5. Užfiksuoti tik realiai priimtus sprendimus ir aiškiai atskirti atvirus
   klausimus.
6. Parengti pradinę publikavimo sutartį be konkrečių komandų ar
   infrastruktūros konfigūracijų.
7. Nekurti tuščių dokumentų ar dirbtinių technologinių sprendimų.
8. Suteikti atkuriamą dokumentacijos ir nuorodų verifikaciją.
9. Užregistruoti pačią SW-001 užduotį pagal sukurtą tvarką.

## Apimtis

### Įtraukta

- `AGENTS.md` — projekto įėjimas, konteksto atkūrimas, vaidmenys, apribojimai.
- `TODO.md` — aukšto lygio vystymo žemėlapis ir dabartinė būsena.
- `CHANGELOG.md` — reikšmingų verslui pokyčių istorijos principai ir pirmas
  įrašas.
- `docs/decisions.md` — sprendimų žurnalo taisyklės, patvirtinti sprendimai ir
  atviri klausimai.
- `docs/workflow.md` — užduočių ciklas, statusai, verifikacija ir dokumentų
  suderinimas.
- `docs/deployment.md` — pradinė DEV ir Sakras-admin publikavimo sutartis.
- `tasks/template.md` — kanoninis užduoties formatas.
- `tasks/done/SW-001-project-harness-foundation.md` — ši užduotis po
  patvirtinimo.
- `scripts/verify-docs.py` — atkuriama dokumentacijos patikra.
- `tasks/current/.gitkeep` ir `tasks/done/.gitkeep` — katalogų išsaugojimas
  Git repozitorijoje.

### Neįtraukta

- Produkto programavimas, framework'ų inicijavimas, priklausomybių diegimas.
- Technologijų stack, duomenų bazės, autentifikacijos ar architektūros
  pasirinkimas.
- `PRODUCT.md` perrašymas.
- Globalių OpenCode instrukcijų keitimas.
- Ankstesnių projektų failų keitimas.
- Prisijungimas prie Oracle serverio, publikavimas ar infrastruktūros pokyčiai.
- Commit ar push be atskiro leidimo.

## Apribojimai

- Jokių verslo reikalavimų išgalvojimo; neaiškumai paliekami atviri.
- Jokių paslapčių, raktų, tokenų ar `.env` failų repozitorijoje.
- Jokių tuščių ar struktūrą imituojančių dokumentų.
- Dokumentai rašomi lietuvių kalba, kaip ir projekto užduotis.
- `docs/architecture.md` ir `docs/development.md` nekuriami, kol nėra realaus
  turinio.
- Publikavimo sutartis neaprašo konkrečių komandų ar serverio konfigūracijos.

## Priėmimo kriterijai

- [x] Patikrinta pradinė repozitorijos būsena (`a8d0c4e`, tik `PRODUCT.md`).
- [x] Sukurta pagrįsta ir proporcinga harness struktūra.
- [x] Naujas agentas gali atkurti kontekstą pagal `AGENTS.md` skaitymo seką.
- [x] Projekto instrukcijos be reikalo nedubliuoja globalių instrukcijų.
- [x] Apibrėžti komandos vaidmenys, užduočių ciklas ir priėmimo statusai.
- [x] Apibrėžta DEV ir serverio administravimo atsakomybės riba.
- [x] Parengtas aukšto lygio projekto vystymo žemėlapis.
- [x] Užfiksuoti faktiniai sprendimai, neišgalvojant nepriimtų sprendimų.
- [x] Dokumentai neprieštarauja vienas kitam.
- [x] Esamas `PRODUCT.md` liko nepakeistas.
- [x] Atlikta atkuriama dokumentacijos, nuorodų ir pakeitimų apimties
      verifikacija, apimanti ir naujai sukurtus failus.
- [x] SW-001 užduotis užregistruota pagal sukurtą tvarką.

## Verifikacija

Pagrindinė komanda:

```sh
./scripts/verify-docs.py && git diff --exit-code a8d0c4e -- PRODUCT.md
```

Papildomai:

```sh
git status --short --untracked-files=all
git diff --exit-code a8d0c4e -- PRODUCT.md
```

`scripts/verify-docs.py` tikrina:

- privalomų dokumentų ir katalogų egzistavimą;
- Markdown vietinių nuorodų ir jų anchor'ų egzistavimą;
- užduočių ID unikalumą ir failo pavadinimo atitiktį;
- aktyvių užduočių skaičių (ne daugiau kaip viena);
- užduoties privalomas sekcijas ir statuso reikšmę;
- sprendimų ID unikalumą.

Produkto testų nėra, nes produkto kodo nėra. Tai nėra trūkumas šioje užduotyje.

### Faktinis rezultatas (2026-12-13)

```text
$ ./scripts/verify-docs.py && git diff --exit-code a8d0c4e -- PRODUCT.md
Dokumentacijos patikra: OK
  - patikrinti failai: 9
  - patikrintos vietinės nuorodos: 23
  - užduotys: 1 (aktyvios: 0)
  - sprendimai: 8 patvirtinti, 6 atviri
proof_exit=0
```

Pakeitimų apimtis patikrinta su `git status --short --untracked-files=all`
prieš commit. Matomi tik šie nauji failai:

```text
AGENTS.md
CHANGELOG.md
TODO.md
docs/decisions.md
docs/deployment.md
docs/workflow.md
scripts/verify-docs.py
tasks/current/.gitkeep
tasks/done/.gitkeep
tasks/done/SW-001-project-harness-foundation.md
tasks/template.md
```

`PRODUCT.md` nefigūruoja nei `git status`, nei `git diff a8d0c4e` rezultate —
jis nepakeistas. Commit ir push atlikti pagal atskirą Marijaus patvirtinimą
2026-12-13.

## Įgyvendinimo rezultatas

Sukurta ši struktūra:

```text
sokoladas-web/
├── AGENTS.md
├── PRODUCT.md                 (nepakeistas)
├── TODO.md
├── CHANGELOG.md
├── docs/
│   ├── decisions.md
│   ├── deployment.md
│   └── workflow.md
├── scripts/
│   └── verify-docs.py
└── tasks/
    ├── template.md
    ├── current/
    │   └── .gitkeep
    └── done/
        ├── .gitkeep
        └── SW-001-project-harness-foundation.md
```

### Nukrypimai nuo siūlytos struktūros

1. **`docs/architecture.md` ir `docs/development.md` nesukurti.** Siūlyta
   struktūra juos numatė, bet šiame etape nėra ką dokumentuoti: stack,
   architektūra, komandos ir testai dar nepasirinkti. Tušti failai būtų
   struktūros imitacija. Jie bus sukurti M3 etape.
2. **Pridėtas `docs/workflow.md`.** Užduočių ciklas, statusai ir dokumentų
   suderinimas yra per ilgi nuolatiniam `AGENTS.md` įėjimui. `AGENTS.md`
   pateikia esmę ir nuorodą, o detali tvarka saugoma atskirai. Taip išvengiama
   `AGENTS.md` išpūtimo ir dubliavimo.
3. **Pridėtas `scripts/verify-docs.py`.** Užduotis reikalauja atkuriamos
   verifikacijos. Paprastas stdlib Python scenarijus patikrina dokumentus ir
   nuorodas be papildomų priklausomybių. Tai proporcinga ir vėliau gali būti
   įtraukta į CI, kai jis atsiras.
4. **Pridėtas `tasks/template.md`.** Užduočių formatas turi būti vienodas,
   kad verifikacija ir peržiūra būtų patikimos. Šablonas yra ne tuščias
   dokumentas, o veikiantis įrankis.
5. **Nekurtas `README.md`.** `AGENTS.md` yra pagrindinis projekto įėjimas ir
   pakanka konteksto atkūrimui. Atskiras README šiame etape dubliuotų tą patį
   turinį.
6. **`CHANGELOG.md` sukurtas su taisyklėmis ir pirmu įrašu.** Jis nėra tuščias:
   apibrėžia, kas ir kaip įrašoma, ir fiksuoja pirmą reikšmingą pokytį.

### Sprendimai

Užfiksuoti D-001–D-008:

- D-001 — projekto savarankiškumas.
- D-002 — `PRODUCT.md` statusas.
- D-003 — aplinkų atskyrimas.
- D-004 — DEV ir administravimo atsakomybių riba.
- D-005 — užduočių ir projekto atminties modelis.
- D-006 — technologijų ir architektūros atidėjimas.
- D-007 — publikavimo sutarties principas.
- D-008 — domenų ir demo aplinkos tvarka iki publikavimo sprendimo.

Atviri klausimai O-001–O-006 užfiksuoti tame pačiame dokumente.

## Rizikos ir apribojimai

1. **Domenų konfliktas (O-005).** Užduotyje nurodyta demo aplinka
   `sokoladas.eu`, o production — `sokoladomeistrai.lt`. Abu domenai šiuo metu
   siejami su esamu `sokoladas` projektu ir jo Oracle infrastruktūra. Kol
   neaptartas perėjimas, negalima daryti prielaidos, kad nauja aplinka gali
   tiesiog užimti tuos pačius domenus. D-008 patikslinta: O-005 nėra M2 ar M3
   blokatorius; esamos demonstracinės aplinkos ir production domeno neliesti
   iki atskiro publikavimo sprendimo. Klausimas sprendžiamas prieš M4 kartu su
   Sakras-admin.
2. **`PRODUCT.md` nepatvirtinta.** Bet koks produkto darbas, paremtas šiuo
   failu, būtų nepatikimas. Būtina M2 specifikacija.
3. **Harness naudoja Python 3.** Tai papildoma priklausomybė dokumentacijos
   patikrai. CachyOS ir Ubuntu aplinkose Python 3 yra standartinis, bet CI
   atveju reikės užtikrinti jo buvimą.
4. **Nėra CI.** Patikra kol kas vykdoma rankiniu būdu. Tai priimtina šiame
   etape; CI bus sprendžiamas kartu su technologijų stack.
5. **Procesas gali būti per sunkus.** Jei ateityje paaiškės, kad
   `docs/workflow.md` ar užduočių šablonas sukelia daugiau administravimo nei
   naudos, juos galima supaprastinti. Kol kas jie tiesiogiai sprendžia
   tęstinumo ir verifikacijos problemą.
6. **`tasks/done/` kol kas neturi užduočių.** Tai normalu: nė viena užduotis
   dar nepatvirtinta. Užduotis į šį katalogą perkeliama tik po Marijaus
   patvirtinimo.

## Follow-up

- **Atlikta:** SW-001 patvirtinta ir perkelta į `tasks/done/`.
- **M2:** produkto funkcinė specifikacija rengiama atskiroje Marijaus ir
  Današo sesijoje; šiame darbe M2 nepradedama.
- **Prieš M4:** su Sakras-admin suplanuoti kontroliuojamą demonstracinės
  aplinkos pakeitimą. O-005 lieka atviras iki to laiko, bet nėra M2 ar M3
  blokatorius.
- **M3:** sukurti `docs/architecture.md` ir `docs/development.md`, kai bus
  realaus turinio.
- **Ateityje:** apsvarstyti `verify-docs.py` įtraukimą į CI.

## Užbaigimo įrašas

- **Statusas:** DONE / HUMAN_APPROVED
- **Patvirtinimas:** Marijus (Product Owner), 2026-12-13. Današas pateikė
  teigiamą įgyvendinimo ataskaitos peržiūrą. Patvirtinti visi pasiūlyti harness
  struktūros pakeitimai, įskaitant `docs/workflow.md`, `tasks/template.md` ir
  `scripts/verify-docs.py`.
- **Rezultatas:** sukurtas proporcingas projekto harness: konteksto atkūrimo
  tvarka, vaidmenys, užduočių ciklas, sprendimų žurnalas, publikavimo sutartis,
  vystymo žemėlapis ir atkuriama dokumentacijos patikra. `PRODUCT.md`
  nepakeistas.
- **Verifikacija:** `./scripts/verify-docs.py && git diff --exit-code a8d0c4e
  -- PRODUCT.md` — išėjimo kodas 0; 9 privalomi failai, 23 vietinės nuorodos,
  1 užduotis (aktyvios: 0), 8 patvirtinti ir 6 atviri sprendimai. `PRODUCT.md`
  nepakeistas.
- **Sprendimai:** D-001–D-008; atviri O-001–O-006. O-005 patikslintas D-008:
  nėra M2 ar M3 blokatorius.
- **Dokumentų suderinimas:** atnaujinti `AGENTS.md`, `TODO.md`,
  `CHANGELOG.md`, `docs/decisions.md`, `docs/deployment.md`,
  `tasks/template.md` ir šis užduoties įrašas. Užduotis perkelta į
  `tasks/done/`. `docs/architecture.md` ir `docs/development.md` sąmoningai
  nesukurti, nes nėra realaus turinio.
- **Data:** 2026-12-13

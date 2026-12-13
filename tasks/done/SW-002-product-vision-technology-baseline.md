# SW-002 — Product Vision & Technology Baseline

- **ID:** SW-002
- **Sukurta:** 2026-12-13
- **Vykdytojas:** Sakras-dev
- **Užsakovas:** Marijus (Product Owner)
- **Architektas:** Današas
- **Statusas:** DONE / HUMAN_APPROVED
- **Patvirtinta:** Marijus (Product Owner) ir Današas, 2026-12-13; rezultatas
  priimtas be papildomo korekcijų ciklo.
- **Pagrindinė verifikacija:** `./scripts/verify-docs.py`

## Tikslas

Perkelti patvirtintą produkto viziją v0.1 į `PRODUCT.md` ir užfiksuoti naują
MVP-first produkto kūrimo metodiką, technologinį pagrindą bei vizualinę kryptį,
kad SW-003 galėtų prasidėti nuosekliai ir be klaidingų prielaidų.

## Kontekstas

- SW-001 (`DONE / HUMAN_APPROVED`) sukurtas projekto harness; paskutinis
  patvirtintas commit — `9611d362d721c58b258ff1fc414f5d6e26aa0326`.
- Produktas dar nepradėtas: nėra kodo, priklausomybių ar duomenų modelio.
- Product Owner ir Product & Solution Architect pasirinko MVP-first metodiką:
  atsisakoma išankstinio detalios funkcinės specifikacijos rengimo, o
  funkcionalumas tikslinamas vertinant veikiantį MVP.
- Šaltinis — Marijaus parengta
  `Sokolado_meistrai_produkto_specifikacija_v0.1.docx` (2026-12-13). Ji
  sąmoningai aukšto lygio; abstraktumas nėra šioje užduotyje taisytinas
  trūkumas.
- Taikomos globalios ir projekto `AGENTS.md` taisyklės, D-001–D-008,
  `docs/workflow.md` ir `docs/deployment.md`.

## Reikalavimai

1. Perkelti produkto viziją v0.1 į `PRODUCT.md` ir aiškiai nurodyti jos
   statusą: Product Owner patvirtinta pradinė vizija, ne galutinė verslo
   savininkės patvirtinta funkcinė specifikacija.
2. Užfiksuoti MVP-first metodikos pasirinkimą ir jo pasekmes.
3. Užfiksuoti patvirtintą technologinį pagrindą.
4. Užfiksuoti patvirtintą vizualinę kryptį.
5. Aiškiai atskirti patvirtintus sprendimus, atvirus klausimus ir MVP
   prielaidas.
6. Aktualizuoti `TODO.md`, kad M2 ir M3 atitiktų naują metodiką.
7. Suderinti kitus dokumentus tiek, kiek būtina tarpusavio atitikčiai.
8. Užregistruoti SW-002 užduotį pagal `docs/workflow.md`.

## Apimtis

### Įtraukta

- `PRODUCT.md` — produkto vizija v0.1 su statuso bloku, numatytu produkto
  aprašymu, vizualine kryptimi ir atvirais verslo klausimais.
- `docs/decisions.md` — D-009 (MVP-first metodika), D-010 (technologinis
  pagrindas), D-002 ir D-006 pakeitimų nuorodos, O-001, O-002 ir O-006
  patikslinimai, „MVP prielaidų“ registravimo tvarka.
- `TODO.md` — dabartinė būsena, M2 ir M3 performuluoti, vėlesnių etapų
  pavadinimai suderinti su nauja eiga.
- `AGENTS.md` — `PRODUCT.md` statuso, technologinio pagrindo ir produkto kodo
  kūrimo taisyklės.
- `docs/deployment.md` — publikavimo mechanizmo neapibrėžtumo formuluotė
  suderinta su D-010.
- `docs/workflow.md` — apimties kontrolės taisyklė suderinta su MVP prielaidų
  tvarka.
- `CHANGELOG.md` — SW-002 įrašas.
- `tasks/done/SW-002-product-vision-technology-baseline.md` — ši užduotis
  (po patvirtinimo).

### Neįtraukta

- Produkto programavimas, framework'ų inicijavimas, priklausomybių diegimas.
- Technologijų versijų, bibliotekų, repozitorijos struktūros ir architektūros
  pasirinkimas.
- Duomenų bazės schemos projektavimas.
- Išsamus rinkos ir technologijų tyrimas.
- Dizaino prototipai.
- Ankstesnio `sokoladas` projekto failų keitimas.
- Prisijungimas prie Oracle serverio, publikavimas ar infrastruktūros pokyčiai.
- SW-003 formuluotė ar smulkus implementacijos užduočių sąrašas.
- Commit ar push be atskiro leidimo.

## Apribojimai

- Neišgalvoti papildomų verslo taisyklių; neaiškumai paliekami atviri.
- Nelaikyti `PRODUCT.md` v0.1 galutine specifikacija.
- Nepatvirtintas taisykles žymėti kaip MVP prielaidas, o ne kaip sprendimus.
- Jokių paslapčių, raktų, tokenų ar `.env` failų repozitorijoje.
- Dokumentai rašomi lietuvių kalba.
- Išsaugoti SW-001 nustatytas atsakomybės, verifikacijos, Git ir priėmimo
  taisykles.

## Priėmimo kriterijai

- [x] Produkto vizija v0.1 perkelta į `PRODUCT.md`.
- [x] `PRODUCT.md` statusas aiškiai apibrėžtas.
- [x] MVP-first strategija dokumentuota (D-009).
- [x] Technologinis pagrindas dokumentuotas (D-010).
- [x] Vizualinė kryptis dokumentuota (`PRODUCT.md`, O-006 patikslinimas).
- [x] Patvirtinti sprendimai atskirti nuo atvirų klausimų ir MVP prielaidų.
- [x] `TODO.md` M2 ir M3 atitinka naują metodiką.
- [x] `AGENTS.md`, `TODO.md`, `docs/decisions.md`, `docs/deployment.md` ir
      `CHANGELOG.md` neprieštarauja vienas kitam.
- [x] Užduoties apimtis neišplėsta.
- [x] Projekto dokumentacijos verifikacija sėkminga.

## Verifikacija

Pagrindinė komanda:

```sh
./scripts/verify-docs.py
```

Papildomai patikrinta:

```sh
git status --short --untracked-files=all
git diff --stat 9611d36
```

`scripts/verify-docs.py` tikrina privalomus dokumentus, Markdown nuorodas ir
anchor'us, užduočių ID bei statusus, aktyvių užduočių skaičių ir sprendimų ID
unikalumą.

### Faktinis rezultatas (2026-12-13)

```text
$ ./scripts/verify-docs.py
Dokumentacijos patikra: OK
  - patikrinti failai: 9
  - patikrintos vietinės nuorodos: 33
  - užduotys: 2 (aktyvios: 1)
  - sprendimai: 10 patvirtinti, 6 atviri
```

## Įgyvendinimo rezultatas

### Produkto vizija

`PRODUCT.md` perrašytas pagal specifikaciją v0.1:

- statuso blokas su aiškiu dokumento statusu ir naudojimo taisyklėmis;
- 19 numatytų produkto sričių (vizija, dizainas, katalogas, kainos,
  individualūs užsakymai, pirkimas, paskyra, atsiskaitymas, pristatymas,
  užsakymų eiga, lojalumas, kuponai, administravimas, SEO, teisinis turinys,
  įgyvendinimas, aptarimo dokumentas);
- patvirtinta vizualinė kryptis: mobile first, Open Sans, `#522C1B`,
  `#B07E5B`, `#EBDCCD`, nuotraukos kaip pagrindinis akcentas, „pirkėjas“, ne
  „klientas“;
- atviri verslo klausimai, aiškiai atskirti nuo reikalavimų.

### Sprendimai

- **D-009 — MVP-first produkto kūrimo metodika.** Detali išankstinė
  specifikacija neberengiama; `PRODUCT.md` v0.1 yra MVP pagrindas;
  nepatvirtintos taisyklės registruojamos kaip MVP prielaidos; MVP turi būti
  veikianti programa, ne prototipas.
- **D-010 — Patvirtintas technologinis pagrindas.** TypeScript, Next.js (App
  Router), Tailwind CSS, NestJS, Fastify, Zod, PostgreSQL, Prisma ORM, Docker
  ir Docker Compose. Versijos, bibliotekos ir architektūra — SW-003.
- **D-002** pažymėtas kaip pakeistas (D-009), **D-006** — kaip pakeistas
  (D-010); seni įrašai neperrašyti.
- **O-001, O-002, O-006** papildyti patikslinimais pagal naują metodiką ir
  patvirtintą pagrindą.
- Į `docs/decisions.md` įtraukta „MVP prielaidų“ registravimo tvarka; įrašų kol
  kas nėra.

### Etapai

`TODO.md` atnaujintas: M2 — „Produkto vizijos ir technologinio pagrindo
patvirtinimas“ (SW-002), M3 — „Kompleksinis tyrimas, projektavimas ir MVP
realizacija“ (SW-003). Vėlesni etapai išlaikė ankstesnę numeraciją, todėl
`docs/deployment.md` ir D-008 nuorodos į M4, M6, M7, M8 liko teisingos.

### Nukrypimai

Nukrypimų nuo užduoties apimties nėra. Specifikacijos autoriaus asmens kodo
(tiekiamame dokumente) sąmoningai neperkelta į repozitoriją.

## Rizikos ir apribojimai

1. **MVP prielaidų rizika.** Nepatvirtintos verslo taisyklės gali skirtis nuo
   savininkės lūkesčių. Mažinama: prielaidos registruojamos centralizuotai,
   izoliuojamos kode ir lengvai keičiamos (D-009).
2. **`PRODUCT.md` v0.1 nėra galutinė specifikacija.** Bet kuri detalė gali
   keistis po MVP demonstravimo. Tai sąmoningas metodikos sprendimas, ne
   trūkumas.
3. **Technologinis pagrindas neapima architektūros.** Sprendimai dėl duomenų
   modelio, autentifikacijos, integracijų ir publikavimo mechanizmo dar
   nepriimti; jie gali parodyti, kad reikia papildomų bibliotekų ar
   konfigūracijos.
4. **Teisinės ir integracinės priklausomybės.** Mokėjimai, pristatymas,
   „Agnum“ ir „Omniva“ integracijos priklauso nuo sutarčių ir prieigų; MVP
   gali likti testinių ar neaktyvuotų dalių.
5. **O-005 neblokuoja M3, bet blokuoja M4.** Iki atskiro sprendimo
   `sokoladas.eu` ir `sokoladomeistrai.lt` aplinkos neliečiamos.

## Follow-up

- **M2 priėmimas:** Marijus ir Današas peržiūri ir patvirtina SW-002.
- **M3:** suformuluoti SW-003 kompleksinę užduotį; joje pirmiausia atlikti
  rinkos, technologijų, esamos svetainės ir ankstesnio projekto analizę.
- **M3 dokumentai:** sukurti `docs/architecture.md` ir `docs/development.md`,
  kai bus realaus turinio.
- **Prieš M4:** su Sakras-admin suplanuoti kontroliuojamą demonstracinės
  aplinkos pakeitimą (O-005).
- **MVP metu:** pirmąsias MVP prielaidas registruoti `docs/decisions.md`
  skyriuje „MVP prielaidos“.

## Užbaigimo įrašas

- **Statusas:** DONE / HUMAN_APPROVED
- **Patvirtinimas:** Marijus (Product Owner) ir Današas, 2026-12-13. Rezultatas
  priimtas be papildomo korekcijų ciklo; patvirtinti D-009 ir D-010 sprendimai
  bei visi dokumentacijos pakeitimai. Identifikuoti atviri verslo,
  technologiniai ir infrastruktūros klausimai nelaikomi SW-003 blokatoriais ir
  bus sprendžiami pagal MVP-first metodiką.
- **Rezultatas:** `PRODUCT.md` perkelta produkto vizija v0.1; užfiksuota
  MVP-first metodika (D-009), technologinis pagrindas (D-010), vizualinė
  kryptis, atskirti atviri klausimai ir MVP prielaidos; `TODO.md` ir kiti
  dokumentai suderinti.
- **Verifikacija:** `./scripts/verify-docs.py` — išėjimo kodas 0; 9 failai,
  33 vietinės nuorodos, 2 užduotys (aktyvios: 0), 10 patvirtintų ir 6 atvirų
  sprendimų. Produkto kodas nepridėtas.
- **Sprendimai:** D-009, D-010; D-002 ir D-006 pakeisti; O-001, O-002, O-006
  patikslinti. Atviri klausimai nelaikomi SW-003 blokatoriais.
- **Dokumentų suderinimas:** atnaujinti `PRODUCT.md`, `AGENTS.md`, `TODO.md`,
  `CHANGELOG.md`, `docs/decisions.md`, `docs/deployment.md`,
  `docs/workflow.md`; užduotis perkelta į `tasks/done/`.
- **Data:** 2026-12-13

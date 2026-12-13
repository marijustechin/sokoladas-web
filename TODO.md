# TODO — projekto vystymo žemėlapis

Šis failas yra aukšto lygio kryptis ir dabartinė būsena, o ne detalus
implementacijos planas. Detalūs reikalavimai saugomi užduotyse, sprendimai —
[`docs/decisions.md`](docs/decisions.md), o reikšminga istorija —
[`CHANGELOG.md`](CHANGELOG.md).

## Dabartinė būsena

- Produktas dar nepradėtas: nėra produkto kodo, priklausomybių, duomenų
  modelio ar architektūros.
- [`PRODUCT.md`](PRODUCT.md) — Product Owner patvirtinta pradinė produkto
  vizija v0.1, skirta MVP realizacijai (D-009). Tai nėra galutinė verslo
  savininkės patvirtinta funkcinė specifikacija.
- Patvirtintas technologinis pagrindas (D-010): TypeScript, Next.js (App
  Router), Tailwind CSS, NestJS, Fastify, Zod, PostgreSQL, Prisma ORM, Docker
  ir Docker Compose. Versijos ir architektūra — SW-003.
- SW-002 patvirtinta (`DONE / HUMAN_APPROVED`) ir perkelta į `tasks/done/`;
  patvirtinti D-009 ir D-010, produkto vizija v0.1, MVP-first metodika bei
  technologinis pagrindas.
- Aktyvi užduotis: nėra. SW-003 bus formuluojama ir pradedama atskiroje
  sesijoje.

## Vystymo etapai

| # | Etapas | Būsena | Pastabos |
|---|---|---|---|
| M1 | Harness parengimas | `DONE / HUMAN_APPROVED` | SW-001; patvirtinta 2026-12-13. |
| M2 | Produkto vizijos ir technologinio pagrindo patvirtinimas | `DONE / HUMAN_APPROVED` | SW-002; patvirtinta 2026-12-13. `PRODUCT.md` v0.1, MVP-first metodika ir stack. |
| M3 | Kompleksinis tyrimas, projektavimas ir MVP realizacija | `NEPRADĖTA` | SW-003; rinkos ir technologijų tyrimas, esamų svetainių analizė, architektūra, dizainas, MVP, testai. Baigiama Marijaus ir Današo pirminė peržiūra. |
| M4 | Demonstracinės aplinkos publikavimas | `NEPRADĖTA` | `sokoladas.eu`, Sakras-admin, neindeksuojama; priklauso nuo O-005. |
| M5 | Produkto demonstravimas ir korekcijų ciklai | `NEPRADĖTA` | Demonstravimas Violetai ir nuoseklūs mažos apimties korekcijų ciklai. |
| M6 | Integracijų, duomenų migracijos, SEO ir eksploatavimo parengimas | `NEPRADĖTA` | O-003, O-004; būtina prieš production. |
| M7 | Produkto priėmimas | `NEPRADĖTA` | Sprendžia Marijus. |
| M8 | Perėjimas į production | `NEPRADĖTA` | `sokoladomeistrai.lt`; tik po M6 ir M7. |
| M9 | Tolesnis vystymas ir priežiūra | `NEPRADĖTA` | Bus detalizuojama priėmus produktą. |

Etapai yra preliminari kryptis, o ne nekintama seka. Jie gali būti tikslinami
atsiradus naujos informacijos, tačiau apimties pokyčiai fiksuojami sprendimų
žurnale arba užduotyje.

## Artimiausi žingsniai

1. Atskiroje sesijoje formuluojama ir pradedama kompleksinė SW-003 užduotis
   (M3): tyrimas, projektavimas, MVP realizacija, testavimas ir dokumentacija.
2. SW-003 metu nepatvirtintos verslo taisyklės registruojamos kaip MVP
   prielaidos [`docs/decisions.md`](docs/decisions.md#mvp-prielaidos).
3. Prieš M4 su Sakras-admin suplanuojamas kontroliuojamas demonstracinės
   aplinkos pakeitimas (O-005).

## Atviri klausimai ir blokatoriai

- Visi atviri sprendimai surašyti
  [`docs/decisions.md`](docs/decisions.md#atviri-sprendimai).
- O-005 (`sokoladas.eu` ir `sokoladomeistrai.lt`) lieka atviras iki
  demonstracinės aplinkos publikavimo parengimo, bet **nėra M3 blokatorius**
  (D-008). Iki atskiro sprendimo esamų aplinkų neliesti.
- Detali išankstinė funkcinė specifikacija neberengiama (D-009); verslo
  taisyklės tikslinamos su veikiančiu MVP ir registruojamos kaip MVP
  prielaidos.
- SW-002 patvirtinta; identifikuoti atviri verslo, technologiniai ir
  infrastruktūros klausimai nėra SW-003 blokatoriai. SW-003 formuluojama
  atskiroje sesijoje.

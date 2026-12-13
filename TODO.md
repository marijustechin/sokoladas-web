# TODO — projekto vystymo žemėlapis

Šis failas yra aukšto lygio kryptis ir dabartinė būsena, o ne detalus
implementacijos planas. Detalūs reikalavimai saugomi užduotyse, sprendimai —
[`docs/decisions.md`](docs/decisions.md), o reikšminga istorija —
[`CHANGELOG.md`](CHANGELOG.md).

## Dabartinė būsena

- Produktas dar nepradėtas: nėra produkto kodo, technologijų stack ar
  duomenų modelio.
- `PRODUCT.md` yra pradinė medžiaga, nepatvirtinta funkcinė specifikacija.
- Aktyvi užduotis: nėra. SW-001 patvirtinta (`DONE / HUMAN_APPROVED`) ir
  perkelta į `tasks/done/`.
- Kitos aktyvios užduotys: nėra.

## Vystymo etapai

| # | Etapas | Būsena | Pastabos |
|---|---|---|---|
| M1 | Harness parengimas | `DONE / HUMAN_APPROVED` | SW-001; patvirtinta 2026-12-13. |
| M2 | Produkto funkcinės specifikacijos užbaigimas | `NEPRADĖTA` | Rengiama atskiroje Marijaus ir Današo sesijoje; O-005 nėra blokatorius. |
| M3 | Kompleksinis tyrimas, projektavimas ir pirminis įgyvendinimas | `NEPRADĖTA` | Viena kompleksinė užduotis su didele inžinerine laisve, ne dirbtinai smulkinama. |
| M4 | Demonstracinės aplinkos publikavimas | `NEPRADĖTA` | `sokoladas.eu`, Sakras-admin, neindeksuojama; priklauso nuo O-005. |
| M5 | Produkto vertinimas ir korekcijų ciklai | `NEPRADĖTA` | Nuoseklūs korekcijų ciklai po pirminės realizacijos. |
| M6 | Duomenų migracijos ir SEO perėjimo parengimas | `NEPRADĖTA` | O-003; būtina prieš production. |
| M7 | Produkto priėmimas | `NEPRADĖTA` | Sprendžia Marijus. |
| M8 | Perėjimas į production | `NEPRADĖTA` | `sokoladomeistrai.lt`; tik po M6 ir M7. |
| M9 | Tolesnis vystymas ir priežiūra | `NEPRADĖTA` | Bus detalizuojama priėmus produktą. |

Etapai yra preliminari kryptis, o ne nekintama seka. Jie gali būti tikslinami
atsiradus naujos informacijos, tačiau apimties pokyčiai fiksuojami sprendimų
žurnale arba užduotyje.

## Artimiausi žingsniai

1. Marijus ir Današas rengia produkto funkcinę specifikaciją (M2) atskiroje
   sesijoje.
2. Specifikacijai patvirtinus, formuluojama kompleksinė tyrimo, projektavimo ir
   įgyvendinimo užduotis (M3).
3. Prieš M4 su Sakras-admin suplanuojamas kontroliuojamas demonstracinės
   aplinkos pakeitimas (O-005).

## Atviri klausimai ir blokatoriai

- Visi atviri sprendimai surašyti
  [`docs/decisions.md`](docs/decisions.md#atviri-sprendimai).
- O-005 (`sokoladas.eu` ir `sokoladomeistrai.lt`) lieka atviras iki
  demonstracinės aplinkos publikavimo parengimo, bet **nėra M2 ar M3
  blokatorius** (D-008). Iki atskiro sprendimo esamų aplinkų neliesti.
- Produkto įgyvendinimas negali prasidėti iki M2 patvirtinimo.

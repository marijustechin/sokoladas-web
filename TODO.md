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
- Produkto kodas yra `apps/web`, `apps/api`, `packages/contracts`. Architektūra —
  [`docs/architecture.md`](docs/architecture.md); DEV komandos —
  [`docs/development.md`](docs/development.md); tyrimas —
  [`docs/research.md`](docs/research.md).
- MVP prielaidos registruotos
  [`docs/decisions.md`](docs/decisions.md#mvp-prielaidos). Jos nėra savininkės
  patvirtintos taisyklės.
- Demonstracinė aplinka dar nepublikuota. `sokoladas.eu` ir
  `sokoladomeistrai.lt` neliesti; Oracle serveris neadministruotas.
- Aktyvi užduotis: nėra. SW-003 perkelta į `tasks/done/`. Tolesnis etapas
  prasidės Marijui susipažinus su administravimo aplinka ir suformulavus
  korekcijų ciklą.

## Vystymo etapai

| # | Etapas | Būsena | Pastabos |
|---|---|---|---|
| M1 | Harness parengimas | `DONE / HUMAN_APPROVED` | SW-001; patvirtinta 2026-12-13. |
| M2 | Produkto vizijos ir technologinio pagrindo patvirtinimas | `DONE / HUMAN_APPROVED` | SW-002; patvirtinta 2026-12-13. |
| M3 | Kompleksinis tyrimas, projektavimas ir MVP realizacija | `DONE / HUMAN_APPROVED` | SW-003; priimta 2026-12-13. Veikiantis MVP, testai, dokumentai; vizualinė kryptis patvirtinta (D-018). |
| M4 | Demonstracinės aplinkos publikavimas | `NEPRADĖTA` | `sokoladas.eu`, Sakras-admin; priklauso nuo O-005 ir atskiro publikavimo sprendimo. Publikavimo reikalavimai — [`docs/deployment.md`](docs/deployment.md#12-sw-003-publikavimo-parengtis). |
| M5 | Produkto demonstravimas ir korekcijų ciklai | `NEPRADĖTA` | Pradedama nuo administravimo aplinkos peržiūros ir SW-004 korekcijų ciklo. |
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
- Peržiūros scenarijai — SW-003 užduoties faile.

## Artimiausi žingsniai

1. Marijus savarankiškai susipažįsta su administravimo aplinka ir pateikia
   pastabas.
2. Pastabos suskirstomos į korekcijų ciklus (SW-004 ir toliau): klaidos,
   UX / dizaino šlifavimas, verslo taisyklės, atidėti darbai.
3. Su Sakras-admin suplanuojamas kontroliuojamas demonstracinės aplinkos
   publikavimas (O-005, M4) po atskiro Marijaus sprendimo.
4. Demonstravimas Violetai; verslo taisyklių tikslinimas pagal MVP prielaidas.
5. Prieš M6 sutvarkyti mokėjimų, el. laiškų, teisinių tekstų ir pristatymo
   integracijas.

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

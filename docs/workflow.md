# Užduočių ir pakeitimų darbo tvarka

Šis dokumentas aprašo projekto užduočių gyvavimo ciklą. Jis papildo
[`AGENTS.md`](../AGENTS.md) ir globalias OpenCode taisykles; nekartoja bendros
inžinerinės filosofijos.

## 1. Pagrindiniai principai

- Viena savarankiška užduotis ar korekcijų ciklas = nauja sesija.
- Vienu metu aktyvi ne daugiau kaip viena užduotis.
- Užduoties apimtis proporcinga rizikai, poveikiui ir neapibrėžtumui.
- Darbas neplečiamas tyliai. Nauji atradimai registruojami atskirai.
- Kiekvienas užduoties rezultatas turi įrodymus.
- Repozitorijos dokumentai, o ne pokalbių istorija, yra projekto atmintis.

## 2. Identifikatoriai ir failai

- Formatas: `SW-001`, `SW-002`, ...
- Failo pavadinimas: `SW-NNN-trumpas-aprasymas.md` (ASCII, mažosios raidės,
  brūkšneliai).
- Aktyvios užduotys: [`tasks/current/`](../tasks/current/).
- Užbaigtos ir žmogaus patvirtintos užduotys: [`tasks/done/`](../tasks/done/).
- Šablonas: [`tasks/template.md`](../tasks/template.md).

## 3. Statusai

| Statusas | Reikšmė | Kas nustato |
|---|---|---|
| `PLANNED` | Užduotis suformuluota, bet darbas nepradėtas. | Marijus / Današas |
| `IN_PROGRESS` | Užduotis vykdoma. | Sakras-dev |
| `BLOCKED` | Darbas sustabdytas dėl konkrečios priežasties; ji nurodyta užduotyje. | Sakras-dev |
| `READY_FOR_HUMAN_REVIEW` | Agentas įgyvendino ir patikrino darbą bei pateikė įrodymus. Tai nėra patvirtinimas. | Sakras-dev |
| `DONE / HUMAN_APPROVED` | Marijus aiškiai patvirtino rezultatą. | Marijus |

`READY_FOR_HUMAN_REVIEW` užduotis lieka `tasks/current/`, kol Marijus ją
patvirtina. Tik po patvirtinimo ji perkeliama į `tasks/done/`.

## 4. Užduoties dokumentas

Kiekvienoje užduotyje turi būti:

- tikslas ir kontekstas;
- reikalavimai;
- apimties ribos (kas įtraukta ir kas neįtraukta);
- priėmimo kriterijai;
- verifikacijos būdas ir pagrindinė komanda;
- įgyvendinimo rezultatas;
- žinomos rizikos, apribojimai ir follow-up darbai;
- užbaigimo įrašas.

Kai užduotis paprasta ir mažos rizikos, apimtis gali būti glausta. Nereikia
kartoti visos užduoties formuluotės, jei ji jau aiškiai užfiksuota ir
nesikeičia.

## 5. Vykdymo ciklas

1. **Kontekstas.** Perskaityk `AGENTS.md` nurodytus dokumentus ir aktyvią
   užduotį.
2. **Patikra.** Įsitikink, kad užduotis neprieštarauja faktinei būsenai,
   sprendimams ir produktui.
3. **Planavimas.** Rizikos proporcingai suplanuok veiksmus; didelės rizikos
   atveju užfiksuok alternatyvas ir sprendimą.
4. **Įgyvendinimas.** Dirbk tik dokumentuotoje apimtyje.
5. **Verifikacija.** Paleisk užduotyje nurodytą pagrindinę komandą ir
   reikalingas papildomas patikras.
6. **Įrašymas.** Užfiksuok rezultatą, įrodymus, nukrypimus ir likusias rizikas.
7. **Perdavimas.** Nustatyk `READY_FOR_HUMAN_REVIEW` ir pateik ataskaitą
   Marijui.
8. **Priėmimas.** Tik Marijui patvirtinus, nustatyk `DONE / HUMAN_APPROVED`,
   perkelk užduotį į `tasks/done/` ir atnaujink paveiktus dokumentus.

## 6. Verifikacija

- Kiekviena užduotis turi vieną pagrindinį atkuriamą patikros būdą. Jis gali
  apjungti kelias patikras.
- Užduoties įraše nurodyk tikslią komandą, išėjimo kodą ir trumpą rezultatą.
- Dokumentacijos ir harness pakeitimams naudok `./scripts/verify-docs.py`.
- Produkto kodo pagrindinė patikra — `./scripts/verify.sh`, aprašyta
  [`docs/development.md`](development.md#4-testavimo-strategija). Ji apima
  dokumentus, tipus, lint, vienetinius testus, produkcijos build'ą ir
  Playwright scenarijus.
- Neįmanoma ar nepatikrinta dalis turi būti aiškiai įvardyta, o ne nutylėta.

## 7. Pakeitimų istorija

[`CHANGELOG.md`](../CHANGELOG.md) skirtas reikšmingiems, verslui suprantamiems
projekto pokyčiams ir publikavimams. Jis:

- nekopijuoja Git istorijos ir nedetalizuoja kiekvieno commit ar užduoties;
- apibendrina tai, kas pasikeitė produkto, publikavimo ar projekto darbo
  prasme;
- nurodo datą, trumpą pokytį ir susijusį užduoties ID ar versiją;
- išsamesnį techninį kontekstą palieka užduotyje, sprendimų žurnale ar Git
  istorijoje.

## 8. Dokumentų suderinimas

Prieš perduodamas užduotį peržiūrai, suderink:

- užduoties įrašą;
- `TODO.md` dabartinę būseną;
- `docs/decisions.md`, jei priimtas sprendimas;
- `CHANGELOG.md`, jei pokytis reikšmingas verslui;
- kitus paveiktus dokumentus.

Jei dokumento keisti nereikia, užduoties užbaigimo įraše trumpai nurodyk
priežastį. Prieštaravimus išspręsk prieš perduodamas darbą.

## 9. Apimties kontrolė

- Nepradėk antros užduoties toje pačioje sesijoje be Marijaus leidimo.
- Naują darbą, kuris nepriklauso užduočiai, įrašyk į `TODO.md` arba kaip
  follow-up užduoties faile.
- Verslo neapibrėžtumus perduok Marijui; nekurk reikalavimų savo nuožiūra.
- Nepatvirtintas verslo taisykles MVP metu gali įgyvendinti tik kaip
  dokumentuotas MVP prielaidas
  ([`docs/decisions.md`](decisions.md#mvp-prielaidos)), aiškiai atskirtas nuo
  savininkės patvirtintų sprendimų.

## 10. Git darbo tvarka

- Šaka `main` naudojama tol, kol atsiranda realus poreikis atskirai šakai.
- Commit ir push atliekami tik su aiškiu Marijaus leidimu.
- Kiekvienas commit susiejamas su užduotimi; commit žinutėje nurodomas
  `SW-NNN`.
- Nekeisk paskelbtos Git istorijos (force push, rebase, amend) be atskiro
  susitarimo.
- Nekomituok paslapčių, `.env` failų, didelių generuotų artefaktų ar
  priklausomybių katalogų.
- Laikyk commit'us mažus ir vientisus; neįtrauk nesusijusių pakeitimų.
- Prieš commit patikrink `git status` ir paleisk užduoties pagrindinę
  verifikaciją.

# Changelog

Reikšmingi projekto pokyčiai, suprantami verslo savininkei ir Product Owner.
Taisyklės apibrėžtos
[`docs/workflow.md`](docs/workflow.md#7-pakeitimų-istorija).

Šis failas nekopijuoja Git istorijos ir nepakeičia užduočių ataskaitų. Detalus
techninis kontekstas lieka užduotyse, sprendimų žurnale ir Git istorijoje.

## Nepaskelbta

- **2026-12-16 — SW-005:** praktinės korekcijos po SW-004 peržiūros: nuotraukų
  administravimas perkeltas tiesiai į gaminio formą; darbuotojas pasirenka
  nuotraukas, mato miniatiūras ir jas įkelia tik paspaudęs „Išsaugoti
  pakeitimus“ (tas pats kelias naujam ir esamam gaminiui, be atskiro įkėlimo
  mygtuko); pagrindinės nuotraukos pasirinkimas, eiliškumas, pakeitimas,
  trynimas ir originalų išsaugojimas; reprezentacinės kortelės supaprastintos iki
  nuotraukos (2:1) ir pavadinimo, gaminių puslapiai pritaikyti 2:1
  nuotraukoms; vienas „Aprašymas“ laukas vietoje trumpo ir pilno aprašymo;
  rankiniai SEO title/meta laukai pašalinti iš darbuotojo gaminio formos;
  išsaugojimo operacija visada užbaigiama (mygtukas aktyvus, pranešimas
  „Pakeitimai išsaugoti“, klaidos pranešimas ir galimybė kartoti, galima
  išsaugoti kelis kartus be perkrovimo); administravimo sąrašų filtrai veikia
  automatiškai be „Filtruoti“ mygtuko ir be viso puslapio perkrovimo;
  sisteminėje sąsajoje vieninga „Prekės“ terminija; reprezentacinių prekių
  kainos administravimo sąraše rodomas brūkšnys; mobilusis meniu – tamsus
  šokoladinis su kreminiu tekstu ir automatiškai uždaromas pasirinkus bet
  kurią nuorodą. Spalvų paletė, Open Sans, katalogo atskyrimas ir variantų
  modelis nepakeisti. **Priimta** (`DONE / HUMAN_APPROVED`, 2026-12-16) po
  sėkmingo Marijaus praktinio priėmimo. Publikavimas į Oracle neatliktas.

- **2026-12-16 — SW-004:** reprezentacinė svetainės dalis ir el. parduotuvė
  atskirtos viename kataloge (`isPublished` / `isOnline`); įdiegtos
  hierarchinės kategorijos ir supaprastinti gaminių variantai su aktyvavimu,
  nuotraukomis, maisto informacija, krepšeliu ir užsakymo momento kopija;
  administravimo forma prisitaiko prie „Internetinė prekė“ varnelės;
  panaudota savininkės originali vizualinė medžiaga, išsaugota patvirtinta
  paletė ir titulinio puslapio struktūra. Po praktinės peržiūros trūkumai
  ištaisyti SW-005 ciklu; SW-004 nepriimtas atskirai ir saugomas
  `tasks/superseded/` istorijoje. Publikavimas neatliktas.

- **2026-12-13 — SW-003:** sukurtas veikiantis „Šokolado meistrų“ MVP:
  reprezentacinė svetainė, katalogas su paieška ir filtrais, krepšelis,
  užsakymas be registracijos, pirkėjo paskyra, lojalumo kortelė, individualių
  užsakymų ir verslo dovanų užklausos, administravimo aplinka, autentifikacija,
  automatinis nuotraukų apdorojimas, PostgreSQL schema ir demonstraciniai
  duomenys. Atliktas rinkos ir technologijų tyrimas, užfiksuota architektūra,
  MVP prielaidos ir publikavimo parengtis. Marijus ir Današas priėmė rezultatą
  kaip pirminę veikiančią MVP versiją (`DONE / HUMAN_APPROVED`); vizualinė
  kryptis patvirtinta tolesniam vystymui (D-018). Administravimo aplinka bus
  peržiūrima kitame etape. Nepublikuota; priėmimas nėra production parengtis.

- **2026-12-13 — SW-002:** perkelta patvirtinta produkto vizija v0.1 į
  [`PRODUCT.md`](PRODUCT.md); pasirinkta MVP-first kūrimo metodika (D-009);
  patvirtintas technologinis pagrindas (D-010); užfiksuota vizualinė kryptis.
  Patvirtinta (`DONE / HUMAN_APPROVED`).
- **2026-12-13 — SW-001:** sukurtas projekto darbo harness: projekto
  instrukcijos, vystymo žemėlapis, sprendimų žurnalas, publikavimo sutartis,
  užduočių tvarka ir dokumentacijos patikra. Patvirtinta
  (`DONE / HUMAN_APPROVED`).

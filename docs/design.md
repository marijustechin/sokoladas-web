# Vizualinė kryptis ir dizaino sistema

**Statusas:** patvirtinta (D-018), išsaugota SW-004 metu (D-019) ir
papildyta SW-005 praktinėmis korekcijomis (D-020, D-021; priimta 2026-12-16).
Dokumentas fiksuoja **faktinę** realizuotą paletę ir dizaino principus, o ne
alternatyvias diskusijose siūlytas paletes.

## 1. Principai

- **Mobile first.** Pirmiausia kuriama 390 px ekranui; didesniuose ekranuose
  išdėstymas plečiasi, bet nestiprina vizualinės kalbos.
- **Nuotrauka parduoda gaminį.** Nuotraukos yra pagrindinis akcentas, o UI
  (tipografija, linijos, fonai) jai netrukdo ir nedengia jos dekoracijomis.
- **Viena šriftų šeima — Open Sans.** Šriftas talpinamas lokaliai
  (`/fonts/open-sans-latin*.woff2`), be išorinių CDN.
- **Rami, šilta kremo ir šokolado estetika.** Mažai spalvų, daug oro aplink
  nuotraukas, plonos linijos, apvalūs kampai ir pill formos mygtukai.
- **Prieinamumas ir našumas.** Semantinės antraštės, `aria` būsenos, matomas
  fokusas, pakankamas kontrastas, `prefers-reduced-motion`, WebP `srcset`.
- **Lietuviška terminija.** „Pirkėjas“, o ne „klientas“.

## 2. Faktinė spalvų paletė

Faktiniai tokenai apibrėžti
[`apps/web/src/app/globals.css`](../apps/web/src/app/globals.css) `@theme`
bloke:

| Tokenas | Kodas | Paskirtis |
|---|---|---|
| `--color-chocolate-50` | `#F8F1E9` | Šviesiausias šokolado atspalvis drožlių ir aktyvių būsenų fonui |
| `--color-chocolate-100` | `#F0DFD0` | Švelnus akcentinis fonas, pakopiniai gradientai |
| `--color-chocolate-200` | `#E2C8B4` | Šilti rėmeliai ir antriniai fonai |
| `--color-chocolate-300` | `#D0AA91` | Dekoratyvios linijos, neryškūs akcentai |
| `--color-chocolate-400` | `#B98A70` | Tarpinė šokolado skalė |
| `--color-chocolate-500` | `#9D6A52` | Vidutinio sodrumo akcentai |
| `--color-chocolate-600` | `#84503A` | Nuorodų ir tekstų hover akcentai |
| `--color-chocolate-700` | `#6B3A25` | Antrinis šokolado tekstas ir nuorodos |
| `--color-chocolate-800` | `#522C1B` | **Pagrindinė prekės ženklo spalva**: antraštės, pagrindiniai mygtukai, aktyvios būsenos |
| `--color-chocolate-900` | `#3A1F14` | Gilus fonas (footer, tamsūs blokai) ir didelių antraščių tekstas |
| `--color-chocolate-950` | `#1F110B` | Tamsiausias fonas, overlay atspalviai |
| `--color-caramel` | `#B07E5B` | Karamelės akcentas: eyebrow žymos, fokuso kontūras, ikonos, akcijų žymos |
| `--color-cream` | `#EBDCCD` | Kreminiai blokai, nuotraukų fonas, šviesus tekstas ant tamsaus fono |
| `--color-paper` | `#FBF7F1` | Pagrindinis puslapio fonas |
| `--color-ink` | `#241610` | Pagrindinis tekstas |
| `--color-muted` | `#6F5849` | Antrinis / paaiškinamasis tekstas |
| `--shadow-lift` | `rgba(82, 44, 27, 0.55)` | Šešėlis iškilusiems blokams (`0 24px 60px -36px`) |

Papildomi faktiniai naudojami atspalviai:

- Administravimo darbo plotas — `#F4ECE3` (`AdminShell`).
- Pažymėjimo tekstas ant karamelės žymų — `#1F110B` (chocolate-950).
- Fokuso kontūras — `--color-caramel` (`2px`, offset `2px`).
- Pažymėjimas (`::selection`) — fonas `#522C1B`, tekstas `#EBDCCD`.

**Svarbu:** anksčiau siūlyta alternatyvi paletė nenaudojama ir negrąžinama.

## 3. Tipografija ir komponentų ritmas

- **Šeima:** Open Sans (300–800 svoriai), lokalūs WOFF2 failai.
- **Reprezentacinės nuotraukos — 2:1.** Reprezentacinių gaminių kortelėse ir
  gaminių puslapiuose naudojamas 2:1 konteineris su `object-contain`, todėl
  profesionalios 1000 × 500 px nuotraukos nerodomos apkarpytos ar deformuotos.
- **Reprezentacinė kortelė — tik nuotrauka ir pavadinimas.** Be trumpo
  aprašymo, kategorijos kartojimo, žymų, „Susipažinti“ ar rodyklės; visa
  kortelė yra nuoroda į gaminio puslapį.
- **El. parduotuvės kortelės** išlaiko kompaktiškesnį 4:5 nuotraukos formatą.
- **Display antraštė:** `font-weight: 600`, `letter-spacing: -0.035em`,
  `line-height: 0.98`; hero naudoja `clamp(2.7rem, 6.6vw, 5.3rem)`.
- **Eyebrow:** 11 px, 700, didžiosios raidės, `letter-spacing: 0.22em`,
  dažniausiai karamelės spalvos.
- **Kūno tekstas:** 13–17 px, `line-height` 1.6–1.8, pagrindinis `ink`,
  paaiškinimai `muted`.
- **Konteineris:** maks. `80rem`, mobilus `padding-inline: 1.25rem`, nuo
  `768px` — `2rem`.
- **Kampai:** kortelės ir nuotraukos `rounded-2xl` / `rounded-3xl`, mygtukai
  ir žymos — pill (`rounded-full`).
- **El. parduotuvės kortelės:** nuotrauka `aspect-[4/5]`, soft zoom hover
  (`scale 1.035`), po ja — kategorija, pavadinimas ir kaina be aprašymo.
- **Tamsūs blokai:** `chocolate-900` / `chocolate-800` su `cream` tekstu ir
  karamelės akcentais.

## 3.0. Mobilusis meniu

- Fiksuotas šoninės meniu fonas — `chocolate-900` (`#3A1F14`), punktų tekstai —
  `cream` (`#EBDCCD`), rodyklės — `caramel` (`#B07E5B`).
- Uždarymo ikona ir kiti elementai pritaikyti tamsiam fonui (`cream`, hover
  `cream/10`), logotipas naudoja kreminį variantą (`sm-logo-creme.webp`).
- Pasirinkus bet kurią navigacijos nuorodą (įskaitant esamą puslapį), meniu ir
  foninis užtemdymas pašalinami, o `body` slinktis grąžinama į įprastą būseną.

## 3.1. Nuotraukų administravimas ir originalai

- Gaminio kūrimo ir redagavimo formoje nuotraukų dalis rodoma viršuje ir yra
  aiškiai matoma. Darbuotojas pasirenka vieną ar kelias nuotraukas, mato
  miniatiūras, o jos įkeliamos paspaudus „Išsaugoti pakeitimus“ (atskiro
  įkėlimo mygtuko nereikia).
- Esamai galerijai galima pasirinkti pagrindinę (`position = 0`), keisti
  eiliškumą, pakeisti ar pašalinti nuotrauką. Sąsaja trumpa, be techninių
  optimizavimo paaiškinimų.
- **Originalas išsaugomas nepakeistu turiniu** (`/media/originals/`), o
  `/media/products/` generuojami optimizuoti 480/960/1600 px WebP variantai
  (ne didinant raiškos). Optimizavimas nėra redagavimas: kompozicija ir
  spalvos nekeičiamos, AI neprivalomas.
- Administracijoje nuotraukos peržiūrimos 2:1 konteineryje su
  `object-contain`.

## 4. Originali vizualinė medžiaga

Originalūs failai saugomi projekto kataloge `assets/` ir SW-004 metu nekeisti.
Į produktą įtrauktos optimizuotos arba tiesiogiai naudojamos kopijos:

| Originalas `assets/` | Panaudojimas produkte |
|---|---|
| `sokoladas-logo-chocolate.webp` | Šviesaus fono logotipas: header, administratoriaus panelė (`public/brand/`) |
| `sm-logo-creme.webp` | Tamsaus fono logotipas: footeris (`public/brand/`) |
| `site-identity.webp` | Prekės ženklo ikona / favicon (`public/brand/`, `src/app/icon.png`); demo „Šokoladinės figūrėlės“ nuotrauka |
| `page-not-found.webp` | 404 puslapio iliustracija (`public/brand/`) |
| `bg.webp` | Titulinio puslapio „Mūsų dirbtuvė“ bloko nuotrauka (`public/images/story-800.webp`, `story-1600.webp`) ir numatytasis Open Graph vaizdas |
| `58640fca7d90850fc3ce2991.webp` | Demo gaminio „Riešutų ir tamsaus šokolado plytelė“ nuotrauka (`seed-assets/nut-chocolate.webp`) |
| `5c091e6c2c6641059597e3aa.webp` | Demo gaminio „Triufelių rinkinys „Meistro““ nuotrauka (`seed-assets/truffle.webp`) |

Nepanaudota medžiaga lieka `assets/` kataloge; jos nereikia šalinti.
Titulinio puslapio struktūra, blokai ir paskirtis SW-004 metu neprojektuoti iš
naujo — pakeisti tik logotipai, nuotrauka ir katalogo nuorodos.

# Tyrimas: rinka, produktas ir technologijos

- **Data:** 2026-12-13
- **Vykdyta:** SW-003
- **Paskirtis:** pagrįsti produkto, dizaino ir technologinius sprendimus, o ne
  sukurti atskirą dokumentacijos projektą.

## 1. Metodas ir ribos

Tyrimas atliktas trimis kryptimis:

1. **Esama „Šokolado meistrų“ svetainė** — `sokoladomeistrai.lt` struktūra,
   navigacija, asortimento pateikimas, parduotuvių ir verslo dovanų informacija.
2. **Konkurentų ir analogų apžvalga** — Lietuvos ir užsienio šokolado prekės
   ženklai bei jų elektroninės parduotuvės.
3. **Technologijų ir praktikų tyrimas** — pasirinkto stack dokumentacija,
   našumo, prieinamumo ir krepšelio UX principai.

Ribos: tai kokybinė, proporcinga MVP apžvalga, ne kiekybinis rinkos tyrimas.
Neatlikti vartotojų interviu, A/B testai ar mokėjimų teikėjų kainodaros
palyginimas. Rūtos svetainė nebuvo pasiekiama (403), todėl jos patirtis
nevertinta.

## 2. Esamos svetainės analizė

### Ką verta išsaugoti

- **Aiškus prekės ženklo statusas.** Svetainė iš karto komunikuoja tortus,
  šokoladą ir dovanas, o ne bendrą „konditerijos“ kategoriją.
- **Fizinės parduotuvės kaip atskiras navigacijos elementas.** Adresai,
  darbo laikas ir pastabos apie uždarytas parduotuves matomi pirmame ekrane.
- **Sezoninės kampanijos ir verslo dovanos.** Kalėdinė kolekcija, verslo dovanų
  forma, personalizavimas su įmonės logotipu — tai aiški pajamų kryptis.
- **Turtingas asortimentas.** Plytelės, rinkiniai, Dubajaus šokoladas,
  triufeliai, figūrėlės, tortai, konditerija.
- **Nuotraukos ir emocinis tekstas.** Gaminiai pristatomi per skonį ir progą,
  ne tik per specifikaciją.

### Ką reikia patobulinti

- **Navigacijos perteklius.** Mega meniu, pakartoti blokai ir ilgas sąrašas
  apsunkina mobilųjį naudojimą.
- **Mišri vizualinė kalba.** Skirtingo stiliaus baneriai, popup'ai ir
  šriftai silpnina premium įspūdį.
- **Nepakankamas internetinės ir fizinės prekybos atskyrimas.** Vartotojui ne
  visada aišku, ar gaminį galima užsisakyti internetu, ar tik įsigyti vietoje.
- **Sunkiai prognozuojamas pirkimo kelias.** Krepšelis, pristatymas ir
  atsiėmimas nėra sujungti į vieną trumpą, aiškiai paaiškintą eigą.
- **Turinio ir kainų valdymas.** WordPress/WooCommerce sprendimas funkcionalus,
  bet administravimas reikalauja daug žinių ir nėra pritaikytas kasdieniam
  neprogramuotojo darbui.

### Ko atsisakyti

- Automatiškai atsidarančių rinkodaros popup'ų pirmame apsilankyme.
- Pasenusios informacijos rodymo be aiškios būsenos (uždaryta parduotuvė
  sąraše be aiškaus žymėjimo).
- Dvigubos navigacijos ir tų pačių nuorodų kartojimo.
- Bendrinio „template“ el. parduotuvės jausmo, kai nuotraukos nėra pagrindinis
  akcentas.

## 3. Ankstesnis vietinis projektas

`/home/marijus/Projektai/sokoladas` (naudotas tik skaitymui) parodė, kad
Next.js + NestJS + PostgreSQL + Prisma stack'as tinka šiam produktui, tačiau
paliko svarbių pamokų:

- **Nuotraukų pipeline'as turi būti pirmos klasės funkcija.** Neapdorotos
  telefonų nuotraukos lėtina svetainę ir darko dizainą.
- **Administravimo patogumas nėra „nice to have“.** Jei produktą sunku atnaujinti,
  svetainė greitai pasensta.
- **Demo duomenų ir tikrų duomenų atskyrimas turi būti matomas**, o ne tik
  techninis žymėjimas.
- **Testai turi tikrinti realius scenarijus**, ne tik atskirus komponentus.
- **Staging disciplina ir publikavimo sutartis** veikia: kūrimas, demonstravimas
  ir production turi likti atskirti.

Projekto kodas nekopijuotas. Perimti principai, ne implementacija.

## 4. Konkurentų apžvalga

| Prekės ženklas | Ką pastebėjome | Ką pritaikėme |
|---|---|---|
| [Chocolate Naive](https://www.chocolatenaive.com/) (LT) | stiprus „bean-to-bar“ pasakojimas, norų sąrašas, privataus prekės ženklo paslauga, aiškios kainos kortelėse | pasakojimo blokas, aiški kaina ir akcijos žyma, verslo dovanų atskiras kelias |
| [Omnom](https://omnomchocolate.com/) (IS) | paprasta kategorijų struktūra, nemokamo pristatymo slenkstis viršuje, stipri firminė fotografija | pristatymo sąlygų matomumas, švari navigacija, nuotraukų prioritetas |
| [Läderach](https://www.laderach.com/) (CH) | šalies / pristatymo pasirinkimas, premium dovanų segmentavimas, didelė produkto fotografija | dovanų akcentas, aiškus pristatymo paaiškinimas, ramus premium ritmas |
| [Dandelion Chocolate](https://www.dandelionchocolate.com/) (US) | kilmės istorijos, „melt guarantee“, dovanų ir patirčių (turai, degustacijos) jungimas | šokolado tirpimo/sezoninis perspėjimas turinyje, dovanų scenarijai |
| [Pergalė](https://pergale.lt/) (LT) | plačios produkto kategorijos, istorijos ir tvarumo turinys, kelių kalbų navigacija | kategorijų struktūra, istorijos blokas, aiškus kategorijų skaičius |

**Išvada:** sėkmingos šokolado parduotuvės parduoda ne tik produktą, o
**progą, kilmę ir patirtį**, tačiau pirkimo kelias išlieka paprastas. Mūsų
dizaino sprendimas — mažiau elementų, daugiau oro aplink nuotrauką, aiški
kaina ir prieinamumas.

## 5. Pirkimo UX principai

Remtasi Baymard krepšelio apleidimo tyrimais, Web Vitals rekomendacijomis ir
WCAG 2.2 gairėmis:

- **Kuo mažiau žingsnių.** Krepšelis → kontaktai + pristatymas → patvirtinimas.
  Registracija nėra kliūtis.
- **Galutinė suma aiški prieš patvirtinant.** Pristatymo kaina parodoma
  suvestinėje ir perskaičiuojama serveryje.
- **Klaidos prie lauko.** Validacija grąžina konkrečias lauko klaidas, ne
  bendrą „kažkas nepavyko“.
- **Būsena matoma visur.** Kaina, akcija, „tik parduotuvėje“, „neprieinama“ ir
  užsakymo būsena turi atskirus, nuoseklius žymenis.
- **Mobilus pirmas.** 390 px plotyje katalogas lieka dviejų stulpelių, o
  administravimas virsta kortelėmis.
- **Prieinamumas.** Semantiniai antraštės lygiai, klaviatūros fokusas, alt
  tekstai, aria būsenos, kontrastas, `prefers-reduced-motion`.
- **Našumas.** Iš anksto sugeneruoti WebP variantai (480/960/1600),
  `srcset`, lazy loading, savarankiškai talpinamas Open Sans, jokių trečiųjų
  šalių scriptų.

## 6. Technologijų tyrimas

Pasirinkimai pagrįsti branda, komandos patirtimi ir D-010 stack'u:

| Sprendimas | Kodėl |
|---|---|
| Next.js 16 App Router + React 19 | serverinis renderinimas, SEO, greitas pirmas turinys, patogus maršrutų grupavimas |
| Tailwind CSS 4 | mažas CSS, aiškūs dizaino tokenai, mobilus pirmas |
| NestJS 12 + Fastify 5 | struktūruotas API, validacija, testuojama verslo logika, mažas overhead |
| Zod 4 | viena sutartis tarp API ir web formų |
| Prisma 6 + PostgreSQL 17 | brandus ORM, migracijos, transakcijos, patikima kainų ir užsakymų apskaita |
| sharp | automatinis nuotraukų apdorojimas ir WebP variantai |
| Sesijos DB + `node:crypto` scrypt | paprasta, audituojama autentifikacija be išorinių paslaugų |
| Playwright + Vitest | realūs pirkėjo/administratoriaus scenarijai ir greiti vienetiniai testai |
| Docker Compose | atkuriama DEV ir demo aplinka, aiški publikavimo riba |

**Atmestos alternatyvos:** Shopify / WooCommerce / Medusa. Jos pagreitintų
paleidimą, bet apribotų individualų dizainą, administravimo patirtį ir
integracijų laisvę, o stack'as jau patvirtintas (D-010). MVP apimčiai savas
sprendimas yra proporcingas.

## 7. Šaltiniai

- Esama svetainė: <https://www.sokoladomeistrai.lt/> (žiūrėta 2026-12-13).
- Chocolate Naive: <https://www.chocolatenaive.com/>.
- Omnom Chocolate: <https://omnomchocolate.com/>.
- Läderach: <https://www.laderach.com/>.
- Dandelion Chocolate: <https://www.dandelionchocolate.com/>.
- Pergalė: <https://pergale.lt/>.
- Baymard Institute, krepšelio apleidimo statistika:
  <https://baymard.com/lists/cart-abandonment-rate>.
- Web Vitals: <https://web.dev/articles/vitals>.
- WCAG 2.2 Quick Reference: <https://www.w3.org/WAI/WCAG22/quickref/>.
- Next.js dokumentacija: <https://nextjs.org/docs>.
- NestJS dokumentacija: <https://docs.nestjs.com/>.
- Prisma dokumentacija: <https://www.prisma.io/docs>.
- Pexels licencija (demo nuotraukoms):
  <https://www.pexels.com/license/>.
- Savininkės originali vizualinė medžiaga — projekto katalogas `assets/`
  (SW-004); panaudojimas ir paletė — [`docs/design.md`](design.md).

## 8. Tyrimo įtaka sprendimams

1. **Fotografija kaip pagrindinis UI elementas** — didelės nuotraukos, mažai
   dekoratyvinių rėmelių, kremo fonas.
2. **Aiškus įsigijimo būdas** — reprezentacinė svetainės dalis ir el. parduotuvė
   atskirtos (D-019): gaminio paskirtį apibrėžia `isPublished` / `isOnline`,
   reprezentacinėse kortelėse ir puslapiuose nėra kainų, el. parduotuvėje
   rodomi tik internetu įsigyjami gaminiai, o variantai pasirenkami atskirai.
3. **Trumpas užsakymas be registracijos** — kontaktai, pristatymas, demo
   mokėjimas.
4. **Atskiras administravimas** — be viešo header/footer, su kasdieniam darbui
   reikalingais sąrašais ir formomis.
5. **Automatinis nuotraukų apdorojimas** — administratorius įkelia originalą,
   sistema paruošia WebP variantus.
6. **Demo apsauga** — `DEMO_MODE` banner'as, `noindex`, tik testinis mokėjimas
   ir aiškus demo duomenų žymėjimas.

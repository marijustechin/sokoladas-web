# Architektūra

**Statusas:** MVP architektūra, realizuota SW-003 metu ir priimta 2026-12-13
(D-018); SW-004 metu (D-019) papildyta bendru katalogu su `isPublished` /
`isOnline`, hierarchinėmis kategorijomis ir gaminių variantais. SW-005
(D-020, D-021) užbaigė praktines katalogo, nuotraukų administravimo, filtrų,
terminijos ir mobiliojo meniu korekcijas; priimta 2026-12-16. Dokumentas
aprašo faktinę būseną, o ne siekiamybę. Vizualinė sistema —
[`docs/design.md`](design.md).

## 1. Santrauka

„Šokolado meistrai“ MVP yra atskirtas frontend ir API:

```text
Naršyklė
   │  HTTPS, same-origin /api ir /media
   ▼
Next.js 16 (App Router, RSC)  ── rewrite /api, /media ──▶  NestJS 12 + Fastify 5
   │                                                          │
   │                                                          ├─ Prisma 6
   │                                                          ├─ PostgreSQL 17
   │                                                          └─ /data/uploads (WebP)
   └─ statinis CSS, šriftai, hero nuotraukos
```

- **Web** (`apps/web`) atsakingas už viešą svetainę, pirkėjo paskyrą ir
  administravimo sąsają. Serveriniai komponentai duomenis ima iš API.
- **API** (`apps/api`) atsakingas už validaciją, kainas, krepšelį, užsakymus,
  autentifikaciją, turinį ir nuotraukų apdorojimą.
- **Bendros sutartys** (`packages/contracts`) — Zod schemos ir tipai, naudojami
  abiejose pusėse.
- Naršyklė niekada nepasiekia API tiesiogiai: Next perrašo `/api/*` ir
  `/media/*` į vidinį API adresą. Tai užtikrina same-origin slapukus ir
  išvengia CORS.

## 2. Technologijų versijos

| Komponentas | Versija |
|---|---|
| Node.js | 24 (Docker), ≥22 DEV |
| pnpm | 11.26 |
| Next.js | 16.5.1 |
| React | 19.3.1 |
| Tailwind CSS | 4.3.5 |
| NestJS | 12.6.3 |
| Fastify | 5.12.8 |
| Zod | 4.6.7 |
| Prisma / @prisma/client | 6.19.3 |
| PostgreSQL | 17 (Docker) |
| sharp | 0.35.6 |
| TypeScript | 5.9.3 |
| Vitest | 4.1.12 |
| Playwright | 1.66.0 |

Versijos fiksuotos `pnpm-lock.yaml`. Atnaujinimai turi būti atskiras,
patikrintas pakeitimas.

## 3. Repozitorijos struktūra

```text
apps/
  api/       NestJS API, Prisma schema, migracijos, seed, Dockerfile
  web/       Next.js App Router svetainė ir administravimas, Dockerfile
packages/
  contracts/ Zod sutartys ir tipai
e2e/         Playwright scenarijai
scripts/     verify.sh, verify-docs.py, wait-for-db.mjs
docs/        architektūra, tyrimas, sprendimai, publikavimas
tasks/       aktyvios ir užbaigtos užduotys
```

## 4. Aplinkos

| Aplinka | Web | API | DB | Režimas |
|---|---|---|---|---|
| DEV | `localhost:3000` (`pnpm dev`) | `localhost:4000` | Docker `:5433` | demo, seed |
| Patikra | `127.0.0.1:3100` | `127.0.0.1:4100` | tas pats Docker DB | demo, seed |
| Demo (Oracle) | `sokoladas.eu:8080` per reverse proxy | vidinis `api:4000` | `db:5432` | `DEMO_MODE=1` |
| Production | `sokoladomeistrai.lt` | vidinis | atskira DB | `DEMO_MODE=0` |

Demo ir production konfigūracija skiriasi tik aplinkos kintamaisiais ir
domenais. Kodas tas pats.

## 5. Duomenų modelis

```text
User 1─n Session
User 1─n Order
User 1─n PasswordReset

Category 0─n Category            (parentId / children, neribotas gylis)
Category 1─n Product 1─n ProductImage
Product 1─n ProductVariant 0─1 ProductImage (varianto nuotrauka)
Product 1─n OrderItem
ProductVariant 1─n OrderItem     (variantId SET NULL; istorija lieka)

Store 1─n Order (pickupStore)
Order 1─n OrderItem

Page            (turinio puslapiai, Markdown)
SiteSettings    (vienas įrašas, id="main")
Inquiry         (individualūs užsakymai, verslo dovanos, kontaktai)
Counter         (užsakymų numeracijos seka)
```

Pagrindiniai sprendimai:

- **Vienas katalogas, du kontekstai.** Gaminio paskirtį ir publikavimą
  apibrėžia `isPublished` ir `isOnline`:
  - `isPublished = true, isOnline = false` → reprezentacinė dalis;
  - `isPublished = true, isOnline = true` → el. parduotuvė;
  - `isPublished = false` → viešai nerodomas.

  Gaminys niekada nerodomas abiejų katalogų listinguose vienu metu.
- **Hierarchinės kategorijos.** `Category.parentId` leidžia N vaikų ir
  neribotą gylį; ciklai tikrinami admin servise (`wouldCreateCategoryCycle`).
  Viešai matoma kategorija tik tada, kai aktyvi ji ir visi jos protėviai
  (`buildCategoryTree`). Tėvinės kategorijos listingas naudoja visų matomų
  palikuonių gaminius; kategorijų skaičiai skaičiuojami pagal kontekstą.
- **Kainos — sveikieji centai.** `Product.priceCents` gali būti `null`
  reprezentaciniams gaminiams; internetinė prekė kainą privalo turėti.
- **Užsakymo eilutės — momentinė kopija.** `OrderItem` saugo pavadinimą,
  kainą, kiekį, o variantiniam gaminiui — `variantName` ir `variantSnapshot`
  (požymis, reikšmė, sudėtis, alergenai, maistinė vertė, nuotrauka).
  Vėlesnis produkto ar varianto keitimas / trynimas istorinių užsakymų nekeičia.
- **Variantai — supaprastinti.** Vienas gaminio lygmens požymis
  (`Product.variantName`) ir `ProductVariant` įrašai (reikšmė, `isActive`,
  `imageId`, sudėtis, alergenai, maistinė vertė). Kaina ir akcija bendra.
  Vieša detalė rodo tik aktyvius variantus; variantinis gaminys be aktyvaus
  varianto nepatenka į el. parduotuvės listingus.
- **Akcija — laiko langas.** `promoPriceCents` + `promoStartsAt/promoEndsAt`;
  aktyvi kaina apskaičiuojama kiekvieno užklausimo metu.
- **Prieinamumas.** Sandėlio apskaitos MVP neturi; internetinė prekė
  parduodama tik publikuota, pažymėta `isOnline` ir turinti aktyvų variantą
  (jei variantinė).
- **Nuotraukos — atskiras įrašas ir originalas.** `ProductImage` saugo
  pagrindinį optimizuotą kelią, matmenis, WebP variantų sąrašą (JSON) ir
  originalaus failo metaduomenis (`originalPath`, `originalFilename`,
  `originalMime`, `originalSize`). Originalas saugomas `/media/originals/`,
  variantai — `/media/products/`. Variantas gali nurodyti vieną produkto
  galerijos nuotrauką; pirmoji pagal `position` yra pagrindinė.
- **Vienas aprašymas.** `Product.description` yra vienintelis gaminio
  aprašymo laukas; atskiro `shortDescription` nėra. SEO title ir meta
  description laukai lieka DB/API, bet nėra įprastos darbuotojo gaminio formos
  dalis (D-020).
- **Paieška — normalizuotas `searchText`.** Lietuviški diakritikai pašalinami
  rašant ir ieškant, todėl „karstos“ randa „Karštos kakavos rinkinys“.
  Į `searchText` įtraukiami ir varianto požymis bei reikšmės.
- **Užsakymo numeris** — `SM-{metai}-{6 skaitmenys}`, generuojamas transakcijoje
  su `Counter` įrašu. Vieša prieiga prie užsakymo — tik per atsitiktinį
  `accessToken` (DB saugomas SHA-256 hash).

## 6. Pagrindiniai srautai

### Katalogas ir kaina

1. Web serverinis komponentas kviečia `GET /api/catalog/products` su
   `context=shop` (el. parduotuvė) arba `context=showcase` (reprezentacinė
   dalis). Pagal nutylėjimą naudojamas `shop`.
2. API apskaičiuoja viešai matomas kategorijas, paverčia pasirinktą kategoriją
   jos ir palikuonių rinkiniu, filtruoja pagal `isPublished` ir konteksto
   `isOnline`, taiko paiešką ir (el. parduotuvėje) kainų diapazoną, apskaičiuoja
   aktyvią kainą ir grąžina kortelių DTO. Reprezentaciniams gaminiams kaina
   negrąžinama (`null`).
3. El. parduotuvėje papildomai atmetami variantiniai gaminiai be aktyvaus
   varianto. Kategorijų skaičiai skaičiuojami tame pačiame kontekste.
4. Gaminio detalė `GET /api/catalog/products/:slug` grąžina tik aktyvius
   variantus ir veikia abiem paskirtims; web maršrutai pagal `isOnline`
   nukreipia į tinkamą puslapį (`/parduotuve/[slug]` arba `/gaminiai/[slug]`).
5. Web atvaizduoja `srcset` variantus iš `ProductImage.variants`; pasirinkus
   variantą, jo nuotrauka (jei priskirta) rodoma pirmoji, o sudėtis / alergenai /
   maistinė vertė imami iš varianto arba gaminio.

### Krepšelis

1. Krepšelis laikomas naršyklės `localStorage` (be serverio sesijos). Eilutė
   identifikuojama `productId` ir `variantId` (paprastiems gaminiams —
   `null`), todėl skirtingi to paties gaminio variantai yra atskiros eilutės.
   Senas `sm-cart-v1` formatas be `variantId` įkeliamas suderinamai.
2. Kiekvieną kartą keičiant krepšelį web kviečia `POST /api/cart/validate` su
   gaminio ir varianto identifikatoriais.
3. API tikrina, ar gaminys publikuotas, pažymėtas `isOnline`, jo kategorija
   vieša, o pasirinktas variantas egzistuoja ir aktyvus; perskaičiuoja kainas
   pagal DB ir grąžina įspėjimus apie neprieinamus gaminius / variantus.
   Kliento kaina niekada nėra autoritetas.

### Užsakymas

1. `POST /api/orders/checkout` su kontaktais, pristatymo būdu ir krepšelio
   eilutėmis (įskaitant variantus).
2. API validuoja Zod schema, dar kartą patikrina parduotuvę, gaminius ir
   variantus, perskaičiuoja subtotal + pristatymą, sukuria užsakymą su
   momento kopijomis (`OrderItem.variantName`, `variantSnapshot`) ir grąžina
   `accessToken`.
3. Web nukreipia į `/uzsakymas/{numeris}?token=...`.
4. Pirkėjo ir administravimo užsakymų puslapiuose rodomas pasirinkto varianto
   pavadinimas; istoriniai užsakymai nepriklauso nuo vėlesnių varianto pakeitimų.
5. Demo režimu pirkėjas gali imituoti mokėjimą (`POST /orders/:number/pay`).
   Produkciniu režimu šis kelias išjungtas, kol nebus mokėjimų teikėjo.

### Administravimo sąrašų filtrai

- Produktų/prekių, užsakymų ir užklausų sąrašų filtrai yra klientiniai
  komponentai (`ProductFilters`, `OrderFilters`, `InquiryFilters`):
  pasirinkimai taikomi iš karto, tekstinė paieška — po 300 ms debounce.
- Filtrų reikšmės įrašomos į URL per `router.replace(..., { scroll: false })`,
  todėl serverinis komponentas atnaujina rezultatus be pilno puslapio
  perkrovimo, o filtrai veikia kartu; keičiant filtrą `page` parametras
  pašalinamas.
- Sisteminėje administravimo ir viešojoje sąsajoje naudojama vieninga
  „Prekės“ terminija (D-021); techniniai maršrutai ir API nekeičiami.

### Administravimas ir nuotraukos

1. Produktų forma viena; nuotraukų administravimas rodomas viršuje tiek
   kuriant, tiek redaguojant gaminį. Abiem atvejais pasirinkti failai rodomi
   kaip miniatiūros ir įkeliami tik paspaudus „Išsaugoti pakeitimus“ (atskiro
   įkėlimo mygtuko nėra): pirma išsaugomas gaminys, tada įkeliamos nuotraukos.
   Kuriant ir įkėlimui nepavykus, sukurtas gaminys atšaukiamas ir rodoma
   klaida; redaguojant jau įkeltos nuotraukos paliekamos, o nepavykusios lieka
   paruoštos kartojimui. Esamų nuotraukų eiliškumo / pagrindinės / pakeitimo /
   trynimo veiksmai veikia iš karto.
   Išsaugojimo operacija visada baigiama `finally` bloke (mygtukas grąžinamas į
   aktyvią būseną), sėkmės atveju rodomas pranešimas „Pakeitimai išsaugoti“, o
   redaguojant puslapis atnaujinamas per `router.refresh()` be privalomo
   rankinio perkrovimo.
2. Nuotraukų galerijoje galima įkelti kelias nuotraukas vienu metu, matyti
   originalo nuorodą, pasirinkti pagrindinę (perkeliama į `position = 0`),
   keisti eiliškumą, pakeisti (`POST /admin/products/:id/images/:imageId/replace`)
   ir pašalinti. Įkėlimas / keitimas išsaugo originalą ir pergeneruoja
   optimizuotas WebP versijas.
3. „Internetinė prekė“ (`isOnline`) pagal nutylėjimą nepažymėta. Pažymėjus
   rodomi kainos, akcijos, SKU ir variantų laukai; nepažymėjus jie nerodomi, o
   išsaugojus ankstesni duomenys išlieka. SEO title/meta laukų formoje nėra;
   išsaugant per API jie neištrinami, jei neperduoti.
4. Variantai išsaugomi sinchronizuojant formos sąrašą su DB: leidžiama keisti
   reikšmę, aktyvumą, nuotrauką (`ProductImage` id, priklausantis tam pačiam
   gaminiui) ir maisto informaciją.
5. Kategorijų formoje galima pasirinkti tėvinę kategoriją; serveris tikrina,
   kad ji egzistuotų ir nesukurtų ciklo. Trinti kategoriją su vaikais ar
   gaminiais draudžiama.

### Autentifikacija

1. `POST /api/auth/login` patikrina slaptažodį (`scrypt`, 16 MB, 8, 1).
2. Sukuriama `Session` eilutė, slapukas `sm_session` (`httpOnly`,
   `SameSite=Lax`, `Secure` HTTPS aplinkoje).
3. Serveriniai komponentai persiunčia slapuką į API ir gauna `user`.
4. Rolės: `ADMIN`, `EDITOR`, `CUSTOMER`. `EDITOR` negali valdyti darbuotojų.
5. Nesėkmingi prisijungimai ribojami atmintyje (6 bandymai / 15 min. vienam
   el. paštui) ir bendru Fastify rate limit.

### Nuotraukos

1. Administratorius formoje gali įkelti vieną ar kelias JPEG/PNG/WebP/AVIF/TIFF
   nuotraukas iki 15 MB vienai nuotraukai.
2. `sharp` pakoreguoja orientaciją, sumažina iki 1600 px (ne didindamas),
   pašalina metaduomenis ir sukuria 480/960/1600 WebP variantus;
   originalus baitas išsaugomas `/data/uploads/originals/{uuid}.{ext}`.
3. Optimizuoti failai rašomi į `/data/uploads/products/{uuid}-{width}.webp`
   (Docker volume). Originalai ir optimizuoti failai atkuriami kartu su DB.
4. DB įrašas saugo variantų sąrašą, alt tekstą ir originalo metaduomenis.
5. Trynimas ar pakeitimas pašalina atitinkamus DB įrašus ir failus (įskaitant
   originalą). Pakeitimas išsaugo poziciją ir alt tekstą, jei naujas
   neperduotas.

## 7. API paviršius

| Grupė | Maršrutai |
|---|---|
| Auth | `POST /auth/login`, `POST /auth/register`, `POST /auth/logout`, `GET /auth/me`, `POST /auth/password/forgot`, `POST /auth/password/reset` |
| Katalogas | `GET /catalog/products?context=shop\|showcase`, `GET /catalog/products/:slug`, `GET /catalog/products/:slug/related`, `GET /catalog/categories?context=shop\|showcase`, `GET /catalog/featured?context=...`, `GET /catalog/news?context=...`, `GET /catalog/price-range` |
| Turinys | `GET /content/settings`, `GET /content/stores`, `GET /content/pages`, `GET /content/pages/:slug` |
| Krepšelis | `POST /cart/validate` |
| Užsakymai | `POST /orders/checkout`, `GET /orders/:number`, `POST /orders/:number/pay`, `GET /orders/my` |
| Užklausos | `POST /inquiries` |
| Admin | `/admin/products`, `/admin/categories`, `/admin/pages`, `/admin/stores`, `/admin/settings`, `/admin/staff`, `/admin/orders`, `/admin/inquiries`, `/admin/stats` |
| Sveikata | `GET /health` |

Klaidos grąžinamos vienodu formatu:

```json
{ "error": { "code": "VALIDATION", "message": "…", "fieldErrors": { "email": ["…"] } } }
```

## 8. Saugumas

- Slaptažodžiai maišomi `scrypt` su atsitiktine druska; lyginimas
  `timingSafeEqual`.
- Sesijos žetonas — 32 baitai, DB saugomas tik SHA-256 hash.
- `httpOnly` + `SameSite=Lax` slapukai; CSRF papildomai tikrinamas `Origin`
  headeris mutuojantiems metodams.
- Visi admin maršrutai apsaugoti `SessionGuard` + `RolesGuard`.
- Rate limit 1200 užklausų/min IP; griežtesnis prisijungimų ribojimas.
- Failų įkėlimas: MIME ir dydžio validacija, `sharp` apdorojimas, atsitiktiniai
  failų vardai, jokių vartotojo pateiktų kelių.
- Jokių paslapčių kode ar repozitorijoje; `.env` neįtraukiamas.
- Demo režimas: `noindex`, `X-Robots-Tag`, banner'as, testinis mokėjimas tik
  `DEMO_MODE=1`, realių operacijų nebuvimas.

## 9. Našumas, SEO ir prieinamumas

- Serverinis renderinimas kiekvienam dinaminiam puslapiui (`force-dynamic`),
  nes katalogas ir turinys keičiasi iš admin.
- Nuotraukos: iš anksto sugeneruoti WebP variantai, `srcset/sizes`, `loading=lazy`
  (išskyrus pagrindines hero nuotraukas), fiksuoti pločiai/aukščiai.
- Šriftas talpinamas lokaliai (`/fonts`), be Google CDN.
- SEO: unikalūs `title`/`description`, Open Graph, `Product` JSON-LD, sitemap,
  robots, kanoniniai adresai, `noindex` demo režimu.
- Prieinamumas: semantinė struktūra, `aria-*` būsenos, fokusas, kontrastas,
  `prefers-reduced-motion`, formų klaidų asocijavimas.
- Jokių analitikos ar trečiųjų šalių scriptų MVP.

## 10. Sąmoningi apribojimai

| Sprendimas | Priežastis | Tolimesnis žingsnis |
|---|---|---|
| Krepšelis `localStorage` | paprasta, greita, nereikia sesijos | server-side krepšelis, jei atsiras poreikis |
| Fiksuotas pristatymas | trūksta sutarčių ir tarifų | Omniva / kurjerio integracija |
| Demo mokėjimas | nėra mokėjimų sutarties | Paysera / Stripe / banko sprendimas |
| El. laiškai nesiunčiami | nėra SMTP sutarties | transakcinių laiškų teikėjas |
| Lojalumo kortelė be Agnum | integracija nepatvirtinta | Agnum API / nuolaidų sinchronizavimas |
| Viena kalba | O-004 nepriimtas | `next-intl` arba lygiavertė struktūra |
| Be sandėlio apskaitos | PRODUCT.md 4 sk. | inventorizacijos modulis, jei reikės |
| Vienas varianto požymis | D-019 supaprastintas modelis | kelių požymių matrica tik esant realiam poreikiui |
| Maršrutų perjungimas pagal `isOnline` | pakeitus paskirtį keičiasi nuoroda | nuolatinis redirect žemėlapis tik suderinus SEO (O-003) |
| Visiškai `localStorage` krepšelis | D-014 sprendimas | serverinis krepšelis neprivalomas MVP |

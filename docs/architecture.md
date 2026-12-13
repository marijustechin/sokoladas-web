# Architektūra

**Statusas:** MVP architektūra, realizuota SW-003 metu ir priimta 2026-12-13
(D-018). Dokumentas aprašo faktinę būseną, o ne siekiamybę.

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

Category 1─n Product 1─n ProductImage
Product 1─n OrderItem

Store 1─n Order (pickupStore)
Order 1─n OrderItem

Page            (turinio puslapiai, Markdown)
SiteSettings    (vienas įrašas, id="main")
Inquiry         (individualūs užsakymai, verslo dovanos, kontaktai)
Counter         (užsakymų numeracijos seka)
```

Pagrindiniai sprendimai:

- **Kainos — sveikieji centai.** Jokių `Float` ar `Decimal` slankiojo kablelio
  problemų.
- **Užsakymo eilutės — momentinė kopija.** `OrderItem` saugo pavadinimą,
  kainą ir kiekį, todėl vėlesnis produkto keitimas nekeičia istorinių užsakymų.
- **Akcija — laiko langas.** `promoPriceCents` + `promoStartsAt/promoEndsAt`;
  aktyvi kaina apskaičiuojama kiekvieno užklausimo metu.
- **Prieinamumas — rankinis.** `ONLINE`, `IN_STORE_ONLY`, `SOLD_OUT`.
  Sandėlio apskaitos MVP neturi.
- **Nuotraukos — atskiras įrašas.** `ProductImage` saugo pagrindinį kelią,
  matmenis ir WebP variantų sąrašą (JSON).
- **Paieška — normalizuotas `searchText`.** Lietuviški diakritikai pašalinami
  rašant ir ieškant, todėl „karstos“ randa „Karštos kakavos rinkinys“.
- **Užsakymo numeris** — `SM-{metai}-{6 skaitmenys}`, generuojamas transakcijoje
  su `Counter` įrašu. Vieša prieiga prie užsakymo — tik per atsitiktinį
  `accessToken` (DB saugomas SHA-256 hash).

## 6. Pagrindiniai srautai

### Katalogas ir kaina

1. Web serverinis komponentas kviečia `GET /api/catalog/products`.
2. API filtruoja pagal kategoriją, paiešką ir prieinamumą, apskaičiuoja aktyvią
   kainą ir grąžina kortelių DTO.
3. Web atvaizduoja `srcset` variantus iš `ProductImage.variants`.

### Krepšelis

1. Krepšelis laikomas naršyklės `localStorage` (be serverio sesijos).
2. Kiekvieną kartą keičiant krepšelį web kviečia `POST /api/cart/validate`.
3. API perskaičiuoja kainas pagal DB, grąžina įspėjimus apie neprieinamus
   gaminius. Kliento kaina niekada nėra autoritetas.

### Užsakymas

1. `POST /api/orders/checkout` su kontaktai, pristatymo būdu ir krepšelio
   eilutėmis.
2. API validuoja Zod schema, patikrina parduotuvę ir gaminius, perskaičiuoja
   subtotal + pristatymą, sukuria užsakymą ir grąžina `accessToken`.
3. Web nukreipia į `/uzsakymas/{numeris}?token=...`.
4. Demo režimu pirkėjas gali imituoti mokėjimą (`POST /orders/:number/pay`).
   Produkciniu režimu šis kelias išjungtas, kol nebus mokėjimų teikėjo.

### Autentifikacija

1. `POST /api/auth/login` patikrina slaptažodį (`scrypt`, 16 MB, 8, 1).
2. Sukuriama `Session` eilutė, slapukas `sm_session` (`httpOnly`,
   `SameSite=Lax`, `Secure` HTTPS aplinkoje).
3. Serveriniai komponentai persiunčia slapuką į API ir gauna `user`.
4. Rolės: `ADMIN`, `EDITOR`, `CUSTOMER`. `EDITOR` negali valdyti darbuotojų.
5. Nesėkmingi prisijungimai ribojami atmintyje (6 bandymai / 15 min. vienam
   el. paštui) ir bendru Fastify rate limit.

### Nuotraukos

1. Administratorius įkelia JPEG/PNG/WebP/AVIF/TIFF iki 15 MB.
2. `sharp` pakoreguoja orientaciją, sumažina iki 1600 px, pašalina metaduomenis
   ir sukuria 480/960/1600 WebP variantus.
3. Failai rašomi į `/data/uploads/products/{uuid}-{width}.webp` (Docker volume).
4. DB įrašas saugo variantų sąrašą ir alt tekstą.
5. Trynimas pašalina ir DB įrašą, ir failus.

## 7. API paviršius

| Grupė | Maršrutai |
|---|---|
| Auth | `POST /auth/login`, `POST /auth/register`, `POST /auth/logout`, `GET /auth/me`, `POST /auth/password/forgot`, `POST /auth/password/reset` |
| Katalogas | `GET /catalog/products`, `GET /catalog/products/:slug`, `GET /catalog/products/:slug/related`, `GET /catalog/categories`, `GET /catalog/featured`, `GET /catalog/news` |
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

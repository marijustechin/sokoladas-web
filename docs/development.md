# DEV aplinka ir komandos

Šis dokumentas skirtas kūrėjui, kuris pirmą kartą paleidžia projektą arba
grįžta po pertraukos. Publikavimo tvarka —
[`deployment.md`](deployment.md).

## 1. Reikalavimai

- **Node.js ≥ 22** (DEV naudotas Node 24).
- **pnpm 11** (`corepack enable` arba `npm i -g pnpm@11`).
- **Docker** ir **Docker Compose** PostgreSQL konteineriui.
- Linux / macOS. Windows atveju rekomenduojamas WSL2.
- Portai: `3000` (web), `4000` (API), `5433` (PostgreSQL).

## 2. Pirmas paleidimas

```sh
cp .env.example .env
# Pakeiskite slaptažodžius, jei reikia. `.env` necommituojamas.
pnpm install
pnpm dev
```

`pnpm dev` automatiškai:

1. pakelia PostgreSQL konteinerį;
2. pritaiko migracijas (`prisma migrate deploy`);
3. paleidžia seed, jei DB dar neturi duomenų;
4. sukompiliuoja bendras sutartis;
5. paleidžia API (`:4000`) ir Next.js (`:3000`).

Atidarykite:

- svetainė — <http://localhost:3000>;
- administravimas — <http://localhost:3000/admin/prisijungti>;
- API sveikata — <http://localhost:4000/api/health>.

### Demonstracinės prieigos

| Rolė | El. paštas | Slaptažodis |
|---|---|---|
| Savininkė (ADMIN) | `admin@sokoladomeistrai.lt` | `Demo123!` (arba `SEED_ADMIN_PASSWORD`) |
| Darbuotoja (EDITOR) | `ausra@sokoladomeistrai.lt` | `Demo123!` |
| Pirkėjas | `pirkejas@example.com` | `Demo123!` |

Slaptažodžiai skirti **tik** demonstracinei aplinkai. Prieš bet kokį realų
paleidimą jie turi būti pakeisti.

## 3. Komandos

| Komanda | Ką daro |
|---|---|
| `pnpm dev` | DB, migracijos, seed (jei tuščia), API ir web kūrimo režimu |
| `pnpm build` | Produkcijos build visiems paketams |
| `pnpm typecheck` | TypeScript patikra |
| `pnpm lint` | ESLint (web, api) |
| `pnpm test` | Vitest vienetiniai testai (be e2e) |
| `pnpm test:e2e` | Playwright scenarijai prieš jau paleistą programą |
| `pnpm verify` | Pilna atkuriama patikra (`./scripts/verify.sh`) |
| `pnpm db:up` / `db:down` | PostgreSQL konteineris |
| `pnpm db:deploy` | Pritaikyti migracijas |
| `pnpm db:seed` | Perkurti demonstracinius duomenis |
| `pnpm db:reset` | **Sunaikina** DB ir sukuria iš naujo su migracijomis |
| `pnpm stack:up` | Pilnas Docker stack (web `:8080`) |
| `pnpm stack:down` | Sustabdyti Docker stack |

Po `db:reset` paleiskite `pnpm db:seed`, jei norite demo duomenų.

## 4. Testavimo strategija

### Vienetiniai testai (`Vitest`)

- **API:** kainos ir akcijų laiko langai, pristatymo taisyklės, būsenų
  perėjimai, slaptažodžių maišymas, Zod sutartys (krepšelis su variantais,
  gaminys, variantai, registracija), kategorijų hierarchijos matomumas,
  palikuonys ir ciklų aptikimas.
- **Web:** kainų formatavimas, daugiskaitos formos, `srcset`, lietuviško slug
  generavimas, eurų/centų konvertavimas, datos formatas.

### Scenarijų testai (`Playwright`)

`e2e/tests/` tikrina realią programą naršyklėje:

- `public.spec.ts` — pradžia, el. parduotuvės katalogas, filtrai, paieška be
  diakritikų, krepšelis, užsakymas, demo mokėjimas, patvirtinimas;
  reprezentacinių kategorijų / gaminių atskyrimas, hierarchijos veikimas bei
  variantinio gaminio pirkimas ir varianto atvaizdavimas užsakyme;
- `auth.spec.ts` — pirkėjo prisijungimas, lojalumo kortelė, registracija;
- `admin.spec.ts` — administratoriaus prisijungimas, apžvalga, užsakymai,
  gaminio su nuotrauka sukūrimas / publikavimas / ištrynimas, kelių nuotraukų
  įkėlimas, pagrindinės nuotraukos pasirinkimas, pakeitimas ir trynimas,
  reprezentacinės kortelės 2:1 ir supaprastinimas, formos prisitaikymas prie
  „Internetinė prekė“ varnelės, 1000 × 500 WebP nuotraukų išsaugojimas naujam
  ir esamam gaminiui, išsaugojimo užbaigimas (mygtuko aktyvumas, pranešimas
  „Pakeitimai išsaugoti“, nuoseklūs išsaugojimai be perkrovimo, klaidos
  pranešimas ir bandymas kartoti), variantų valdymas ir deaktyvuoto varianto
  atmetimas krepšelyje, kategorijos priskyrimas tėvinei kategorijai, užklausos.

Scenarijai naudoja sisteminį Chromium (`CHROMIUM_PATH`, numatytasis
`/usr/bin/chromium`). Jei jo nėra:

```sh
pnpm --filter @sokoladas/e2e exec playwright install chromium
```

ir nustatykite `CHROMIUM_PATH` į atsisiųsto naršyklės kelią.

### Pagrindinė patikra

```sh
./scripts/verify.sh
```

Skriptas naudoja atskirus portus (`API 4100`, `WEB 3100`), kad netrukdytų
`pnpm dev`. Jis patikrina dokumentus, priklausomybes, DB, tipus, lint, testus,
build'ą ir paleidžia Playwright. Žurnalai — `/tmp/sokoladas-verify/`.

**Pastaba:** e2e scenarijai sukuria DEMO užsakymus ir laikinas paskyras.
Tai normalu DEV aplinkoje; `pnpm db:reset && pnpm db:seed` grąžina švarą.

## 5. Duomenų bazė

- Schema: [`apps/api/prisma/schema.prisma`](../apps/api/prisma/schema.prisma).
- Migracijos: `apps/api/prisma/migrations/`.
- Seed: [`apps/api/prisma/seed.ts`](../apps/api/prisma/seed.ts).

Seed yra idempotentinis:

- kategorijos (su tėvine kategorija) atnaujinamos `upsert`;
- puslapiai, parduotuvės ir nustatymai atnaujinami `upsert`;
- gaminiai kuriami, jei jų nėra; esami demo gaminiai pritaikomi naujam
  `isOnline` / kategorijų / variantų modeliui neištrinant užsakymų;
- trūkstamos demo nuotraukos ir demo variantai sukuriami tik tada, kai jų nėra
  (išskyrus specialiai pakeičiamus originalius demo vaizdus);
- DEMO užsakymai (`SM-2026-1000xx`) ištrinami ir sukurti iš naujo (vienas su
  variantine eilute ir momento kopija);
- `SEED_SKIP_IF_INITIALIZED=1` praleidžia seed, jei DB jau turi gaminių.

### Demo duomenų taisyklė

Visi seed gaminiai turi `isDemo = true`, o jų sudėtis / alergenai pažymėti
„Demonstracinė sudėtis (nepatvirtinta)“. Reprezentaciniai gaminiai turi
`isOnline = false`, internetinės prekės — `isOnline = true`; „Šokoladinė
figūrėlė“ turi tris demo variantus. Dalis nuotraukų iliustracinės (Pexels),
dalis — savininkės originalios medžiagos iš `assets/`; žr.
[`apps/api/prisma/seed-assets/CREDITS.md`](../apps/api/prisma/seed-assets/CREDITS.md).
Vizualinė paletė ir originalios medžiagos panaudojimas —
[`docs/design.md`](design.md).

**Niekada nepateikite demo sudėties kaip tikro gaminio informacijos.**

## 6. Administravimo naudojimas

- Sistema naudoja terminą „Prekė“ (administravime ir bendroje sąsajoje).
- Prekė kuriama `/admin/produktai/naujas`.
- Sąrašų filtrai (`/admin/produktai`, `/admin/uzsakymai`, `/admin/uzklausos`)
  veikia automatiškai: pasirinkimai taikomi iškart, paieška — po trumpo
  debounce, be atskiro „Filtruoti“ mygtuko ir be pilno puslapio perkrovimo.
  Reprezentacinėms prekėms kainos stulpelyje rodomas brūkšnys „—“.
- Nuotraukos: gaminio formos viršuje matoma „Gaminio nuotraukos“ dalis tiek
  kuriant, tiek redaguojant. Darbuotojas pasirenka vieną ar kelias nuotraukas,
  mato miniatiūras ir spaudžia „Išsaugoti pakeitimus“ — sistema išsaugo gaminį
  ir įkelia nuotraukas (atskiro įkėlimo mygtuko nėra). Esamoms nuotraukoms
  galima pasirinkti pagrindinę („Padaryti pagrindine“), keisti eiliškumą,
  pakeisti („Pakeisti“) ir pašalinti. Sistema išsaugo originalą ir paruošia
  optimizuotas 480/960/1600 px WebP versijas (ne didindama raiškos).
- Publikavimas: pažymėti „Paskelbtas svetainėje“.
- Paskirtis: „Internetinė prekė“ pagal nutylėjimą nepažymėta. Jei
  nepažymėta, gaminys rodomas reprezentacinėje dalyje (`/kategorijos/[slug]`,
  `/gaminiai/[slug]`), o kainos, akcijos ir variantų laukai nerodomi. Pažymėjus
  atsiranda kaina, akcija, SKU ir variantai. Išjungus varnelę ar publikavimą,
  duomenys netrinami.
- Aprašymas: vienas laukas „Aprašymas“ (be atskiro trumpo aprašymo).
  Darbuotojo formoje nėra SEO title / meta description laukų.
- Variantai: įvardyti požymį (pvz., „Šokolado rūšis“), pridėti reikšmių,
  pažymėti aktyvumą, prireikus priskirti produkto galerijos nuotrauką ir įvesti
  individualią sudėtį / alergenus / maistinę vertę.
- Akcija: įvesti akcijos kainą ir laiko langą; kaina perskaičiuojama automatiškai.
- Kategorijos: `/admin/kategorijos`, galima pasirinkti tėvinę kategoriją;
  ciklinės priklausomybės ir trynimas su vaikais draudžiami.
- Užsakymai: `/admin/uzsakymai`, būsena keičiama tik leistinais perėjimais;
  eilutėse rodomas pasirinkto varianto pavadinimas.
- Turinys: `/admin/puslapiai` (Markdown), `/admin/parduotuves`,
  `/admin/nustatymai`.
- Darbuotojai: `/admin/darbuotojai` (tik ADMIN).

## 7. Dažnos problemos

| Simptomas | Sprendimas |
|---|---|
| `ECONNREFUSED localhost:5433` | `pnpm db:up && pnpm db:wait` |
| Web rodo „Kraunama…“ | ar API veikia `:4000`? `curl localhost:4000/api/health` |
| Nuotraukos 404 | ar `apps/api/uploads/products` yra failų? perkurkite `pnpm db:seed` |
| `pnpm dev` lūžta dėl seed | `pnpm db:deploy`, tada `pnpm db:seed` |
| Docker build negali atsisiųsti paketų | šiame DEV kompiuteryje reikia `network: host` (jau nustatyta `compose.yaml`) |
| E2E negali paleisti Chromium | nustatykite `CHROMIUM_PATH` arba įdiekite Playwright naršyklę |
| Portai užimti | sustabdykite senus `next dev` / `nest start` procesus |

## 8. Konvencijos

- Dokumentai ir naudotojo sąsaja — lietuvių kalba. Kodas, kintamieji ir commit
  žinutės — anglų kalba su `SW-NNN` nuoroda.
- Kainos visur centais (`priceCents`), formatavimas tik UI.
- Validacija — Zod schemos `packages/contracts`; API niekada nepasitiki klientu.
- Naujas verslo sprendimas → `docs/decisions.md`; nepatvirtinta taisyklė →
  MVP prielaida.
- Slaptažodžiai, raktai ir `.env` neįtraukiami į Git.
- Prieš commit: `pnpm verify` (arba bent `pnpm typecheck && pnpm lint && pnpm test`).

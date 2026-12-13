# Publikavimo sutartis

**Statusas:** publikavimo sutartis su SW-003 technine parengtimi (12 skyrius).
Konkrečios infrastruktūros komandos ir galutinė Nginx/TLS konfigūracija lieka
Sakro-admin atsakomybė.

## 1. Aplinkos

| Aplinka | Kur | Operatorius | Paskirtis | Pagrindiniai apribojimai |
|---|---|---|---|---|
| DEV | Marijaus CachyOS kompiuteris | Sakras-dev | Kūrimas, lokalūs testai, dokumentacija | Jokio ryšio su production; jokių realių paslapčių. |
| Demo / test | Oracle Ubuntu serveris, `sokoladas.eu` | Sakras-admin | Produkto demonstravimas ir priėmimo testai | Neindeksuojama; maksimaliai artima production; neturi trikdyti esamų servisų. |
| Production | `sokoladomeistrai.lt` | Sakras-admin | Galutinis produktas | Tik po produkto priėmimo ir duomenų bei SEO migracijos parengties. |

## 2. Bendradarbiavimo principas

```text
Sakras-dev parengia ir patikrina versiją
        ↓
Marijus duoda nurodymą publikuoti konkrečią versiją
        ↓
Sakras-admin publikuoja tiksliai nurodytą versiją
        ↓
Sakras-admin verifikuoja ir pateikia įrodymus
        ↓
Sakras-dev suderina dokumentus su faktine būsena
```

- Sakras-dev niekada nepublikuoja į demo ar production aplinką.
- Sakras-admin nepublikuoja nepatvirtintos ar netiksliai identifikuotos
  versijos.
- Marijus neprivalo vykdyti publikavimo komandų rankiniu būdu.
- Skubus ar negrįžtamas veiksmas atliekamas tik su aiškiu Marijaus nurodymu.

## 3. Versijos identifikatorius

Publikavimui turi būti naudojamas vienareikšmis, atkuriamas versijos
identifikatorius:

- šiame etape — pilnas Git commit SHA ir šaka;
- atsiradus build artefaktams — papildomai nekintantis artefakto identifikatorius
  (pavyzdžiui, image digest arba build ID), jei architektūra to reikalauja.

Neleidžiama publikuoti „naujausios“ ar kitaip neapibrėžtos versijos. Jei
publikavimo metu naudojamas artefaktas skiriasi nuo patikrinto DEV aplinkoje,
publikavimas sustabdomas.

## 4. Sakras-dev atsakomybė prieš publikavimą

Sakras-dev pateikia:

- užduoties rezultatą ir `READY_FOR_HUMAN_REVIEW` statusą;
- tikslią versijos identifikaciją;
- lokalią verifikaciją: komandą, išėjimo kodą ir rezultatą;
- reikalingus konfigūracijos pakeitimus ir jų reikšmes be paslapčių;
- duomenų migracijų ar schemos pakeitimų aprašymą;
- žinomas rizikas, apribojimus ir rollback ypatumus;
- atnaujintus projekto dokumentus.

## 5. Sakras-admin atsakomybė publikavimo metu

Sakras-admin:

- publikuoja tik Marijaus nurodytą versiją;
- prieš rizikingus pakeitimus užtikrina atsarginę kopiją ir patikrina jos
  atkūrimo galimybę;
- turi aiškų rollback planą, jei publikavimas nepavyksta;
- atlieka serverio, konfigūracijos ir publikuoto produkto patikras;
- neužfiksuoja paslapčių viešuose loguose ar ataskaitose;
- pateikia publikavimo ataskaitą su įrodymais.

## 6. Demo / testavimo aplinka

- Staging turi būti maksimaliai artima production: tos pačios pagrindinės
  technologijos, konfigūracijos principai ir patikros.
- Staging privalo būti apsaugota nuo paieškos sistemų indeksavimo.
- Tiksli apsaugos priemonė (autentifikacija, IP ribojimas, `noindex` ir pan.)
  parenkama kartu su architektūra.
- Staging neturi naudoti realių klientų duomenų ar production paslapčių be
  atskiro sprendimo.
- Demo publikavimas yra techninės peržiūros veiksmas, o ne produkto priėmimas.
- Iki atskiro publikavimo sprendimo esamos `sokoladas.eu` demonstracinės
  aplinkos nekeisti ir `sokoladomeistrai.lt` production domeno neliesti
  (D-008).
- Nauja aplinka neturi trikdyti esamų `sokoladas` projekto servisų; domenų ir
  infrastruktūros suderinamumas sprendžiamas atskirai (žr. O-005
  [`docs/decisions.md`](decisions.md#o-005--domenų-ir-staging-aplinkos-suderinamumas)).

## 7. Production

Production publikavimas galimas tik kai:

1. produktas priimtas (etapas M7);
2. duomenų ir SEO migracija parengta (etapas M6);
3. atsarginės kopijos ir rollback galimybė patikrintos;
4. Marijus aiškiai nurodė publikuoti;
5. DNS, TLS ir konfigūracijos pakeitimai suderinti.

Po publikavimo Sakras-admin patikrina bent jau pagrindinius maršrutus,
prisijungimą, katalogą, krepšelį ir užsakymo eigą pagal tuo metu patvirtintą
specifikaciją.

## 8. Konfigūracija ir paslaptys

- Sakras-dev dokumentuoja **kokie** konfigūracijos parametrai reikalingi, jų
  reikšmę ir elgesį.
- Sakras-admin atsako už paslapčių saugojimą, perdavimą, teises ir rotaciją.
- Paslaptys, raktai, tokenai ir `.env` failai niekada neįtraukiami į
  repozitoriją, dokumentus ar užduočių failus.
- Dokumentuose nurodoma tik kur paslaptys saugomos ir kas už jas atsako.

## 9. Atsarginės kopijos ir rollback

- Prieš rizikingą publikavimą ar migraciją atsarginė kopija privaloma.
- Atsarginės kopijos atkūrimas turi būti patikrintas, ne tik deklaruotas.
- Duomenų migracijos gali būti negrįžtamos; tokiu atveju rollback planas
  aprašomas prieš publikavimą.
- Rollback metu grąžinama ankstesnė versija ir, jei reikia, suderinama
  duomenų būsena. Atsakomybė už rollback — Sakras-admin.

## 10. Publikavimo ataskaita

Sakras-admin pateikia:

- versijos identifikatorių ir aplinką;
- publikavimo datą ir laiką;
- atliktas patikras ir jų rezultatus;
- atsarginės kopijos būseną;
- rollback parengtį;
- nukrypimus nuo sutarties ar netikėtus rezultatus;
- follow-up darbus.

## 11. Kas dar neapibrėžta

SW-003 apibrėžė programos architektūrą ir Docker pagrindą. Vis dar
neapibrėžta ir iki production privalo būti sutarta:

- CI/CD pipeline'as ir automatinis publikavimas;
- monitoringas, aliarmai ir centralizuoti žurnalai;
- paslapčių saugykla ir rotacija;
- zero-downtime publikavimo būdas;
- mokėjimų, el. laiškų, „Omniva“ ir „Agnum“ integracijų konfigūracija;
- TLS, HSTS ir galutinė CSP politika;
- production duomenų ir SEO migracija (O-003, O-005).

## 12. SW-003 publikavimo parengtis

Šiame skyriuje aprašyta **faktinė MVP publikavimo parengtis**, skirta
Sakrui-admin. Tai nėra leidimas publikuoti: publikavimui reikia atskiro
Marijaus nurodymo.

### 12.1 Artefaktai

- Du Docker image'ai statomi iš to paties commit'o:
  - `sokoladas-web-api` (`apps/api/Dockerfile`);
  - `sokoladas-web-web` (`apps/web/Dockerfile`).
- Publikuojama tik su konkrečiu commit SHA ir image digest.
- Web image build metu įkompiliuojami:
  - `API_INTERNAL_URL` (numatytasis `http://api:4000`);
  - `NEXT_PUBLIC_SITE_URL`;
  - `NEXT_PUBLIC_DEMO_MODE`.
- Pasikeitus šiems kintamiesiems, reikia **perstatyti web image**, ne tik
  pakeisti runtime env.

### 12.2 Reikalingi kintamieji

| Kintamasis | Pavyzdys | Pastaba |
|---|---|---|
| `POSTGRES_USER` | `sokoladas` | DB vartotojas |
| `POSTGRES_PASSWORD` | *(paslaptis)* | Saugoma Sakro-admin |
| `POSTGRES_DB` | `sokoladas` | DB pavadinimas |
| `DATABASE_URL` | `postgresql://…@db:5432/…` | API konteineriui |
| `WEB_ORIGIN` | `https://sokoladas.eu` | CSRF origin; be galinio `/` |
| `DEMO_MODE` | `1` | Demo: 1, production: 0 |
| `PAYMENTS_MODE` | `demo` | Production: `disabled` |
| `NEXT_PUBLIC_DEMO_MODE` | `1` | Įkompiliuojama web build metu |
| `NEXT_PUBLIC_SITE_URL` | `https://sokoladas.eu` | SEO / Open Graph |
| `SEED_ADMIN_EMAIL` | `admin@…` | Tik demo |
| `SEED_ADMIN_PASSWORD` | *(paslaptis)* | Tik demo, pakeisti po paleidimo |
| `UPLOADS_DIR` | `/data/uploads` | Privalo būti volume |

`SESSION_COOKIE_NAME`, `SESSION_TTL_DAYS` turi numatytąsias reikšmes.
`COOKIE_SECURE` nustatomas automatiškai pagal `WEB_ORIGIN` (HTTPS → `true`).

### 12.3 Tinklo topologija

```text
Internetas
   │ 80/443
   ▼
Nginx / TLS
   │ proxy_pass http://127.0.0.1:8080
   ▼
web:3000  ── /api, /media ──▶  api:4000  ──▶  db:5432
                                         └──▶  /data/uploads
```

- Į išorę atidaromas tik web portas (per reverse proxy).
- API ir DB nepasiekiami iš interneto; `compose.yaml` DB portą riša prie
  `127.0.0.1`, o API porto iš viso neskelbia.
- `trustProxy=true`, todėl Nginx privalo siųsti `X-Forwarded-For` ir
  `X-Forwarded-Proto`.
- `/api/health` naudojamas kaip API healthcheck.

### 12.4 Paleidimas

1. Paruošti `.env` (be paslapčių repozitorijoje).
2. `docker compose up -d --build`.
3. API konteineris paleidžiant atlieka `prisma migrate deploy`.
4. Jei `SEED_ON_START=1` ir DB tuščia, įkeliami demo duomenys.
5. Palaukti, kol API healthcheck tampa `healthy`, tada web.
6. Patikrinti:
   - `GET /api/health` → `{"status":"ok"}`;
   - pagrindinis puslapis, katalogas, gaminio puslapis;
   - `/admin/prisijungti` ir prisijungimas demo paskyra;
   - nuotraukos įkėlimas ir atvaizdavimas;
   - užsakymo sukūrimas ir demo apmokėjimas.

### 12.5 Saugos ir demo režimo reikalavimai

- `DEMO_MODE=1` privalo būti įjungtas demonstracinėje aplinkoje.
- `robots.txt` draudžia viską; visi atsakymai turi `X-Robots-Tag: noindex`.
- Demo banner'as matomas viešoje svetainėje.
- `PAYMENTS_MODE=demo` leidžia tik imitacinį mokėjimą; realių mokėjimų nėra.
- Demo administratoriaus slaptažodis turi būti pakeistas iškart po pirmo
  prisijungimo (arba nustatytas unikalus `SEED_ADMIN_PASSWORD`).
- Staging neturi naudoti realių pirkėjų duomenų.

### 12.6 Resursai

Minimalus demonstracinis profilis:

- 2 vCPU, 4 GB RAM, 20 GB disko;
- PostgreSQL duomenų volume `db-data`;
- nuotraukų volume `uploads`;
- atskiras backup katalogas.

Didesnis srautas ar reali prekyba reikalauja atskiro dydžio nustatymo.

### 12.7 Atsarginės kopijos ir atkūrimas

Prieš kiekvieną publikavimą:

```sh
# DB
docker compose exec -T db pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc > backup.dump

# Nuotraukos
docker run --rm -v sokoladas-web_uploads:/data -v "$PWD":/backup alpine   tar czf /backup/uploads.tar.gz -C /data .
```

Atkūrimas turi būti išbandytas ne production aplinkoje. Nuotraukų ir DB
atsarginės kopijos turi būti suderintos: DB įrašai nurodo failus, todėl
atkuriamos kartu.

### 12.8 Rollback

- Grąžinamas ankstesnis image digest.
- Jei migracija negrįžtama, grąžinama DB atsarginė kopija.
- Web ir API versijos turi būti suderintos (to paties commit'o).
- Po rollback patikrinama: health, katalogas, krepšelis, admin prisijungimas.

### 12.9 Ką būtina padaryti prieš realią prekybą

- Pakeisti visus demo slaptažodžius ir išjungti demo seed.
- Įjungti realų mokėjimų teikėją ir apmokėjimo būsenos sinchronizavimą.
- Įjungti transakcinius el. laiškus.
- Patvirtinti pristatymo tarifus, geografiją ir „Omniva“ sutartį.
- Suvesti tikrą asortimentą, sudėtį, alergenus ir nuotraukas.
- Teisiškai patvirtinti privatumo, slapukų, pristatymo ir grąžinimo tekstus.
- Įjungti analitiką tik su sutikimu (jei reikalinga).
- Suplanuoti SEO peradresavimus ir indeksavimo stebėjimą (O-003).
- Nustatyti monitoringą, backup grafiką ir aliarmus.
- `DEMO_MODE=0`, `PAYMENTS_MODE` realus, `NEXT_PUBLIC_DEMO_MODE=0` ir
  perstatyti web image.


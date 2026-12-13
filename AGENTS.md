# AGENTS.md — sokoladas-web projekto taisyklės

Šis failas yra pagrindinis projekto įėjimas. Jis papildo globalias
`~/.config/opencode/AGENTS.md` taisykles; globalios taisyklės galioja visur, o
čia pateikiamos projekto specifikos taisyklės ir būtini jų patikslinimai.
Projekto specifikos klausimais šis failas ir kiti projekto dokumentai turi
pirmenybę, bet negali panaikinti globalių saugumo reikalavimų ar Marijaus
autorizacijos taisyklių.

## 1. Projektas

Kuriame naują savarankišką „Šokolado meistrų“ reprezentacinę svetainę ir
elektroninę parduotuvę. Verslo savininkė — Violeta Počobut.

- Tai **naujas projektas**, o ne ankstesnio
  `/home/marijus/Projektai/sokoladas` projekto refactoringas ar tęsinys.
  Ankstesnis projektas gali būti naudojamas tik kaip skaitymui skirtas
  informacijos šaltinis; jo failų nekeisk.
- [`PRODUCT.md`](PRODUCT.md) yra Product Owner patvirtinta pradinė produkto
  vizija v0.1, skirta MVP realizacijai, bet **ne galutinė verslo savininkės
  patvirtinta funkcinė specifikacija** (D-002, D-009). Produkto įgyvendinimas
  negali remtis išgalvotais reikalavimais; nepatvirtintos verslo taisyklės
  registruojamos kaip MVP prielaidos.
- Technologinis pagrindas patvirtintas (D-010): TypeScript, Next.js (App
  Router), Tailwind CSS, NestJS, Fastify, Zod, PostgreSQL, Prisma ORM, Docker
  ir Docker Compose. Konkrečios versijos, papildomos bibliotekos, architektūra,
  duomenų bazės schema ir autentifikacija parenkamos SW-003 metu.

## 2. Konteksto atkūrimas naujoje sesijoje

Kiekvieną sesiją pradėk tokia tvarka:

1. Perskaityk šį failą.
2. Perskaityk [`PRODUCT.md`](PRODUCT.md), turėdamas omenyje jo statusą.
3. Perskaityk [`TODO.md`](TODO.md) — dabartinė būsena ir vystymo etapai.
4. Perskaityk [`docs/decisions.md`](docs/decisions.md) — priimti sprendimai ir
   atviri klausimai.
5. Perskaityk [`docs/workflow.md`](docs/workflow.md) — užduočių ciklas,
   statusai ir verifikacija.
6. Jei užduotis susijusi su publikavimu ar aplinkomis, perskaityk
   [`docs/deployment.md`](docs/deployment.md).
7. Perskaityk aktyvią užduotį `tasks/current/`. Aktyvi užduotis turi būti ne
   daugiau kaip viena.
8. Patikrink Git būseną: `git status --short --branch` ir
   `git log --oneline -10`.
9. Jei reikia istorinio konteksto, perskaityk susijusį `tasks/done/` įrašą.

Pokalbių istorija nėra patikimas projekto atminties šaltinis. Jei dokumentai ir
faktinė būsena nesutampa, vadovaukis skyriumi
[„Prieštaravimai ir dokumentų autoritetas“](#7-prieštaravimai-ir-dokumentų-autoritetas).

## 3. Vaidmenys ir atsakomybė

Globalūs vaidmenys galioja; projekte jie konkretizuojami taip:

| Narys | Vaidmuo | Atsakomybė |
|---|---|---|
| Violeta | Verslo savininkė | Verslo poreikiai, taisyklės, turinys ir sprendimai savo srities klausimais. |
| Marijus | Product Owner | Prioritetai, užduočių priėmimas, galutiniai produkto ir verslo sprendimai. |
| Današas | Product & Solution Architect | Produkto projektavimas, reikalavimų formulavimas, užduočių rengimas, rezultatų vertinimas. |
| Sakras-dev | Lead Software Engineer | Techninis tyrimas, architektūra, įgyvendinimas, testavimas, techninė dokumentacija. |
| Sakras-admin | System Administrator | Serverio, publikavimo, atsarginių kopijų ir eksploatavimo patikimumo darbai. |
| Iblisas | Independent Auditor | Nepriklausomas auditas pagal poreikį. |

Sakras-dev turi didelę inžinerinę ir kūrybinę laisvę, bet negali savarankiškai
keisti patvirtintų verslo reikalavimų ar produkto logikos. Abejotini verslo
sprendimai pateikiami Marijui.

## 4. Užduočių tvarka

- Užduotys numeruojamos `SW-001`, `SW-002`, ... ir saugomos `tasks/current/`.
- Viena savarankiška užduotis ar korekcijų ciklas = nauja sesija.
- Vienu metu vykdoma ne daugiau kaip viena aktyvi užduotis, nebent Marijus
  aiškiai leidžia kitaip.
- Kiekviena užduotis turi tikslą, apimtį, priėmimo kriterijus ir vieną
  atkuriamą pagrindinę verifikacijos komandą.
- Statusai ir jų reikšmės apibrėžti [`docs/workflow.md`](docs/workflow.md).
  `READY_FOR_HUMAN_REVIEW` reiškia agento parengtą ir patikrintą darbą, o ne
  žmogaus patvirtinimą.
- Tik aiškiai Marijui patvirtinus, užduotis žymima `DONE / HUMAN_APPROVED` ir
  perkeliama į `tasks/done/`.
- Naujai atrastas darbas registruojamas kaip atskiras follow-up, o ne tyliai
  įtraukiamas į vykdomos užduoties apimtį.
- Po priėmimo atnaujinami susiję projekto dokumentai.

## 5. DEV ir infrastruktūros riba

**DEV aplinka:** Marijaus CachyOS kompiuteris, OpenCode ir Sakras-dev.

Sakras-dev:

- įgyvendina produktą ir atlieka lokalią verifikaciją;
- užtikrina produkto parengtį publikavimui;
- atlieka commit ir push tik gavęs aiškų leidimą;
- pateikia tikslų publikuotinos versijos identifikatorių;
- dokumentuoja konfigūracijos, migracijų ir eksploatavimo reikalavimus.

**Demonstracinė / testavimo aplinka:** Oracle Ubuntu serveris, domenas
`sokoladas.eu`, Sakras-admin.

Iki atskiro publikavimo sprendimo esamos `sokoladas.eu` demonstracinės
aplinkos nekeisti ir production domeno `sokoladomeistrai.lt` neliesti. O-005
nėra M2 ar M3 blokatorius; kontroliuojamas demonstracinės aplinkos pakeitimas
planuojamas su Sakras-admin atskiroje infrastruktūros sesijoje (D-008).

**Production:** `sokoladomeistrai.lt`, tik priėmus produktą ir pasirengus
duomenų bei SEO migracijai.

Sakras-admin, gavęs Marijaus nurodymą:

- publikuoja nurodytą versiją;
- atlieka serverio ir publikuoto produkto verifikaciją;
- užtikrina atsargines kopijas, atkūrimą ir rollback;
- pateikia publikavimo rezultatą ir įrodymus.

Sakras-dev neatlieka Oracle serverio administravimo veiksmų ir nesijungia prie
jo be atskiro įgaliojimo. Marijus neturi rankiniu būdu vykdyti publikavimo
komandų. Detali publikavimo sutartis —
[`docs/deployment.md`](docs/deployment.md).

## 6. Projekto apribojimai

- Produkto kodą kurk tik tam skirtoje įgyvendinimo užduotyje, remdamasis
  `PRODUCT.md` v0.1 ir D-009. Nepatvirtintas verslo taisykles registruok kaip
  MVP prielaidas, o ne pateik kaip patvirtintus sprendimus.
- Nekurk technologinių sprendimų „iš anksto“. Stack patvirtintas (D-010), o
  konkrečios versijos, papildomos bibliotekos, repozitorijos organizavimas ir
  architektūra parenkami SW-003 metu, atlikus tyrimą, ir fiksuojami
  `docs/decisions.md` bei `docs/architecture.md`.
- Nekeisk `PRODUCT.md` turinio be atskiro sprendimo ir užduoties.
- Nelaikyk `PRODUCT.md` v0.1 galutine specifikacija ir nekurk reikalavimų,
  kurių nepatvirtino Marijus ar Violeta.
- Nelaikyk paslapčių, raktų, tokenų ar `.env` failų repozitorijoje ar
  dokumentuose. Aprašyk, kur paslaptys saugomos ir kas už jas atsako.
- Neatlik commit, push, deploy ar kitų negrįžtamų veiksmų be aiškaus leidimo.
- Neliesk kitų projektų failų.
- Staging aplinka neturi būti indeksuojama paieškos sistemų.
- Kurk tik tokius dokumentus, kurių turinys realiai reikalingas. Tušti ar
  struktūrą imituojantys dokumentai nepriimtini.
- `docs/architecture.md` ir `docs/development.md` kuriami tada, kai atsiranda
  realus dokumentuotinas turinys (pasirinkta architektūra, komandos, testai,
  konvencijos).

## 7. Prieštaravimai ir dokumentų autoritetas

Faktinė projekto būsena svarbiau už dokumentų aprašymą. Jei dokumentai
prieštarauja vienas kitam arba faktams:

1. Sustok ir aiškiai įvardyk prieštaravimą.
2. Nesiimk tyliai pasirinkti „patogesnio“ varianto.
3. Patikrink atitinkamą autoritetą:
   - verslo reikalavimai — `PRODUCT.md` v0.1 kaip patvirtinta pradinė vizija ir
     vėlesni savininkės patvirtinti sprendimai; v0.1 nėra galutinė funkcinė
     specifikacija;
   - priimti sprendimai — `docs/decisions.md`;
   - einamoji užduotis — `tasks/current/`;
   - bendra kryptis — `TODO.md`;
   - procesas — šis failas ir `docs/workflow.md`.
4. Jei reikia, pateik klausimą Marijui arba Današui ir užfiksuok sprendimą.
5. Po sprendimo atnaujink paveiktus dokumentus.

Jei užduotis prieštarauja repozitorijos faktams (neteisingas kelias, projektas,
stack, pasenusi prielaida), sustok ir pranešk prieš ką nors keisdamas.

## 8. Verifikacija ir dokumentų atitiktis

- Dokumentacijos ir harness pakeitimams naudok
  `./scripts/verify-docs.py` (arba `python3 scripts/verify-docs.py`).
- Kiekviena užduotis turi savo pagrindinę verifikacijos komandą, užfiksuotą
  užduoties faile.
- Niekada neteisk, kad testai ar patikros praėjo, jei jų nepaleidai. Nurodyk,
  kas nepatikrinta, kokios rizikos ir nukrypimai.
- Baigdamas užduotį suderink rezultatą su užduoties įrašu, `TODO.md`,
  `docs/decisions.md` ir kitais paveiktais dokumentais. Jei dokumento keisti
  nereikia, tai trumpai pagrįsk užduoties užbaigimo įraše.

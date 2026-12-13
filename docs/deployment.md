# Publikavimo sutartis

**Statusas:** pradinė publikavimo sutartis. Tai nėra runbook'as ir neaprašo
konkrečių komandų. Publikavimo mechanizmai bus apibrėžti pasirinkus produkto
architektūrą ir užfiksuoti atskiruose infrastruktūros dokumentuose.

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

## 11. Kol neapibrėžta

Kol produkto architektūra ir publikavimo mechanizmas nepatvirtinti,
sąmoningai neapibrėžiama:

- hostingas ir publikavimo orkestravimas (Docker ir Docker Compose patvirtinti
  kaip technologinis pagrindas, bet publikavimo būdas dar nepasirinktas);
- CI/CD įrankiai ir pipeline'ai;
- proxy, TLS ir sertifikatų valdymas;
- duomenų bazių migracijų įrankiai;
- zero-downtime publikavimo būdas;
- monitoringo ir aliarmų sprendimas;
- paslapčių saugykla.

Šių sričių komandos ir konfigūracijos nekuriamos anksčiau, nei atsiranda
konkretus poreikis ir patvirtinta architektūra.

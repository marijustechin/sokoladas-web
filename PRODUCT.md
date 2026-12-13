# „Šokolado meistrai“ — produkto vizija v0.1

- **Dokumento statusas:** Product Owner (Marijus) patvirtinta pradinė produkto
  vizija, skirta MVP realizacijai. Tai **ne** galutinė verslo savininkės
  (Violetos) patvirtinta funkcinė specifikacija (D-002, D-009).
- **Šaltinis:** Marijaus parengta „Sokolado meistrų“ produkto specifikacija
  v0.1, 2026-12-13; perkelta vykdant SW-002.
- **Susiję sprendimai:** dokumento statusas ir kūrimo metodika — D-002, D-009;
  technologinis pagrindas — D-010
  ([`docs/decisions.md`](docs/decisions.md)).
- **Kaip naudoti:** MVP realizacijos pagrindas. Sąmoningas dokumento
  abstraktumas nėra trūkumas: detalės priimamos kuriant MVP. Nepatvirtintos
  verslo taisyklės gali būti įgyvendintos kaip dokumentuotos, lengvai
  pakeičiamos MVP prielaidos, tačiau negali būti pateikiamos kaip savininkės
  patvirtinti sprendimai.

## 1. Svetainės vizija

Naujoji svetainė turi perteikti „Šokolado meistrų“ išskirtinumą, rankų darbo
gaminių kokybę ir Violetos, prekės ženklo įkūrėjos bei įkvėpėjos, istoriją.
Pirkėjas turi lengvai atrasti gaminius, išsirinkti dovaną, užsisakyti internetu
arba sužinoti, kur įsigyti gaminį gyvai.

## 2. Dizainas ir pirkėjo patirtis

Patvirtinta vizualinė kryptis:

- Pirmiausia kuriama mobiliesiems telefonams (mobile first), tačiau vienodai
  patogu ir didesniuose ekranuose.
- Viena šriftų šeima — **Open Sans**.
- Spalvos:
  - šokolado — `#522C1B`;
  - karamelės — `#B07E5B`;
  - kremo — `#EBDCCD`.
- Modernus, šiltas, neperkrautas dizainas.
- Kokybiškos gaminių nuotraukos yra pagrindinis vizualinis ir pardavimo
  akcentas. Nuotrauka turi pardavinėti gaminį, o UI turi jai netrukdyti.
- Lietuviška terminija: „pirkėjas“, o ne „klientas“.

Pirkėjo patirties principai:

- Aiški navigacija, suprantami tekstai ir kuo mažiau nereikalingų pirkimo
  žingsnių.
- Šilta, elegantiška ir neperkrauta estetika: šokolado, karamelės ir kremo
  spalvos.
- Nuosekli tipografija; svarbu skaitomumas ir taisyklingos lietuviškos raidės.

Konkreti dizaino sistema, kompozicija, navigacija, komponentai ir puslapių
struktūra paliekami Sakro-dev kūrybinei laisvei SW-003 metu.

## Prekės ženklas ir asortimentas

### 3. Reprezentacinė svetainės dalis

Svetainėje pristatoma įmonė, jos istorija, gaminiai ir paslaugos. Pagrindinis
puslapis padeda atrasti aktualų asortimentą, naujienas, sezoninius pasiūlymus ir
svarbiausias paslaugas.

- Fizinių parduotuvių sąrašas: adresai, kontaktai, darbo laikas ir patogi
  nuoroda į žemėlapį. Informaciją galima atnaujinti administravimo aplinkoje.
- Aiškiai matomos individualių užsakymų, verslo dovanų ir kontaktų skiltys.

### 4. Produktų katalogas

Bendrame kataloge pristatomi ir internetu parduodami gaminiai, ir tie, kuriuos
galima įsigyti tik fizinėse parduotuvėse. Pirkėjui aiškiai nurodoma, kaip
konkretų gaminį galima įsigyti; tik fizinei prekybai skirti gaminiai nededami į
internetinį krepšelį.

- Patogus naršymas pagal kategorijas, paieška ir asortimentui tinkami filtrai.
- Produkto puslapyje — kokybiškos nuotraukos, pavadinimas, vienas aiškus
  aprašymas, aktuali kaina, kai taikoma, bei įsigijimo galimybė.
- Maisto produktams taikoma privaloma informacija, įskaitant sudėtį, alergenus,
  svorį, laikymo sąlygas ir maistinę vertę, kai reikalinga.
- Administravimo sistema turi leisti paslėpti nebeaktualų gaminį, pažymėti
  laikinai neprieinamą ir valdyti sezoniškumą. Atskiros sandėlio apskaitos
  neplanuojama, kol nepaaiškės konkretus poreikis.

### 5. Kainos, naujienos ir akcijos

Darbuotojas gali nustatyti įprastą ir akcijos kainą, akcijos pradžią bei
pabaigą. Akcija įsigalioja ir baigiasi automatiškai; nereikia rankiniu būdu
keisti kainos nustatytu laiku. Pirkėjui aiškiai matomi žymėjimai „Naujiena“ ir
„Akcija“, aktuali kaina bei taikoma ankstesnė kaina. Įgyvendinant turi būti
įvertinti galiojantys kainų ir nuolaidų skelbimo reikalavimai.

### 6. Individualūs užsakymai ir verslo dovanos

Siūloma sukurti pirminės užklausos formą proginiams tortams, individualiems
šokolado gaminiams ir verslo dovanoms. Pirkėjas nurodo datą, pageidavimus,
kiekį, kontaktus, prireikus įkelia pavyzdį. Užklausa nėra automatiškai
patvirtintas užsakymas: darbuotojas susisiekia ir suderina kainą, terminą bei
galutinį gaminį.

## Apsipirkimas ir užsakymų vykdymas

### 7. Pirkimas internetu

Pirkimo procesas turi būti trumpas, aiškus ir patikimas: gaminio pasirinkimas,
krepšelis, pristatymo arba atsiėmimo pasirinkimas, atsiskaitymas ir užsakymo
patvirtinimas. Prieš apmokant pirkėjas mato galutinę sumą, įskaitant pristatymo
kainą.

Siūloma leisti pirkti be registracijos. Paskyra suteiktų papildomos naudos
(užsakymų istoriją, lojalumo kortelę), tačiau neturėtų tapti kliūtimi įsigyti
prekę.

### 8. Registracija ir pirkėjo paskyra

Patogi registracija bei prisijungimas el. paštu, „Google“ arba „Facebook“
paskyra. Tas pats pirkėjas gali naudoti skirtingus prisijungimo būdus
neprarasdamas paskyros ar jos istorijos. Paskyrų susiejimas atliekamas saugiai,
patvirtinus tapatybę; numatomas slaptažodžio nustatymas ir atkūrimas.

### 9. Atsiskaitymas

Numatomi įvairūs patogūs atsiskaitymo būdai: bankiniai mokėjimai (pvz.,
„Swedbank“, „Luminor“), „Google Pay“, „Apple Pay“, „PayPal“ ir kiti tinkami
būdai. Konkretus paslaugų teikėjas ir mokėjimų sąrašas bus parinkti įvertinus
įmonės sutartis, kainodarą ir galimybes. Mokėjimo būsena turi būti patikimai
susiejama su užsakymu.

### 10. Pristatymas ir atsiėmimas

- Pirkėjas gali pasirinkti atsiimti internetu įsigytas prekes fizinėje
  parduotuvėje. Konkretūs atsiėmimo taškai ir sąlygos bus suderinti.
- Numatoma integracija su „Omniva“, jeigu patvirtinama esama sutartis ir
  tinkamos paslaugos. Aptarsime paštomatus, kurjerį, siuntų etiketes bei
  sekimą.
- Siekiama sudaryti galimybę prekiauti tarptautiniu mastu; realistiška pradinė
  kryptis — Europa ir Jungtinė Karalystė, įskaitant užsienyje gyvenančius
  lietuvius. Užsakymus priimsime iš šalių, į kurias galima teisėtai ir
  patikimai pristatyti gaminius.
- Pristatymo tarifai, nemokamo pristatymo riba, terminai ir specialios sąlygos
  karštomis dienomis bus aptartos su savininke.

### 11. Užsakymų eiga ir pranešimai

Darbuotojas mato gautus užsakymus ir jų būsenas: gautas, apmokėtas, ruošiamas,
išsiųstas arba paruoštas atsiimti, užbaigtas; taip pat atšaukimo ir pinigų
grąžinimo atvejus. Siūlomi automatiniai el. laiškai pirkėjui apie užsakymą,
apmokėjimą ir pristatymą ar atsiėmimą. Sąskaitų išrašymo ir perdavimo į apskaitą
tvarką būtina suderinti.

## Lojalumas ir svetainės administravimas

### 12. Skaitmeninė lojalumo kortelė

Prisijungęs pirkėjas savo telefone mato asmeninę lojalumo kortelę su brūkšniniu
kodu. Atsiskaitant fizinėje parduotuvėje darbuotojas nuskaito kodą, o su
„Agnum“ apskaitos sistema susieta nuolaidų sistema pritaiko pirkėjui
priklausančią nuolaidą.

Anksčiau „Agnum“ atstovai nurodė, kad tokia integracija įmanoma, tačiau
konkrečias technines ir sutartines sąlygas dar reikia patikrinti. Nuolaida gali
būti fiksuota (pavyzdžiui, 7 %) arba priklausyti nuo apsipirkimų. Dydis,
kaupimo taisyklės, taikymas internetu ir derinimas su kitomis akcijomis bus
nustatyti kartu su savininke.

### 13. Dovanų kuponai

Siūloma prekiauti dovanų kuponais. Pirkėjas galėtų įsigyti pasirinktos vertės
skaitmeninį kuponą ir padovanoti kitam asmeniui. Reikės suderinti, ar kuponai
galios internetu, fizinėse parduotuvėse ar abiejose vietose, jų galiojimo bei
dalinio panaudojimo taisykles ir sąsają su apskaita.

### 14. Patogi administravimo aplinka

Svetainę numatoma administruoti be programuotojo pagalbos. Kasdienius produktų
ir kainų pakeitimus galės atlikti Aušra; Violeta galės turėti savininkės
prieigą. Tikslus darbuotojų teisių paskirstymas bus suderintas.

- Produktų, kategorijų, nuotraukų, kainų, akcijų ir svetainės turinio valdymas,
  taip pat parduotuvių informacijos atnaujinimas.
- Užsakymų bei individualių užklausų peržiūra ir tvarkymas, patogus darbas
  kompiuteriu ir telefonu.
- Automatinis nuotraukų apdorojimas: darbuotojas gali įkelti originalią
  telefono nuotrauką, o sistema paruošia tinkamos raiškos ir dydžio WebP
  versijas skirtingiems ekranams. Nereikia savarankiškai konvertuoti failų ar
  keisti jų dydžio.
- Siūlomos paprastos pardavimo ataskaitos: užsakymų skaičius, apyvarta ir
  populiariausi gaminiai.

### 15. Papildomos administravimo ir rinkodaros galimybės

Aptarimui siūloma pagalba rengiant produktų aprašymus, SEO tekstus ir vertimus
naudojant dirbtinį intelektą. Darbuotojas patvirtina turinį; sudėtis, alergenai
ir kiti gaminio faktai negali būti išgalvojami. Naujienlaiškiai, atsiliepimai
bei kitos rinkodaros priemonės įtraukiamos tik įvertinus jų naudą ir poreikį.

## Kokybė, matomumas ir tolesni žingsniai

### 16. SEO ir svetainės sparta

Dabartinė sokoladomeistrai.lt svetainė jau turi organinį lankytojų srautą.
Svarbu jį išsaugoti ir sudaryti sąlygas augimui. Naujoji svetainė turi būti
greita, patogi naudotis telefonu ir tinkamai suprantama paieškos sistemoms.
Numatomos aiškios puslapių antraštės, adresai, aprašymai, optimizuotos
nuotraukos bei struktūruota produktų informacija.

Prieš pereinant prie naujos svetainės bus įvertinti esami puslapiai ir jų
adresai, parengti reikalingi peradresavimai, suplanuotas turinio perkėlimas ir
indeksavimo stebėjimas. Bandomoji svetainė sokoladas.eu nebus indeksuojama;
galutinė svetainė veiks sokoladomeistrai.lt. Konkretūs lankomumo augimo
rezultatai iš anksto negarantuojami.

### 17. Informacija pirkėjams ir patikimumas

Svetainėje pateikiama aiški pirkimo instrukcija, parduotuvės taisyklės,
mokėjimo, pristatymo, grąžinimo bei skundų nagrinėjimo sąlygos, privatumo ir
slapukų informacija bei kontaktai. Turinys derinamas su faktine įmonės veikla
ir taikomais reikalavimais. Taip pat numatoma asmens duomenų apsauga, saugūs
mokėjimai, prieinamumas ir patikimas duomenų atkūrimas.

### 18. Projekto įgyvendinimas ir peržiūra

Vykdant tyrimą ir MVP realizaciją bus atliktas šiuolaikinių elektroninių
parduotuvių, dizaino, pirkimo patirties ir technologinių gerųjų praktikų
tyrimas. Konkrečios techninės priemonės parenkamos pagal verslo poreikius, o ne
vien pagal jų naujumą (D-009, D-010).

Pirmoji veikianti svetainės versija bus pateikta peržiūrai adresu sokoladas.eu.
Violeta ir atsakingi darbuotojai galės išbandyti tiek pirkėjo, tiek
administravimo aplinką, pateikti pastabas. Po peržiūros ir reikalingų korekcijų
bus pasirengta perėjimui į pagrindinį domeną. Iki tol dabartinė svetainė lieka
veikti.

### 19. Aptarimo dokumentas

Ši versija apibrėžia siekiamą produktą, tačiau nėra galutinė techninė ar
komercinė sutartis. Darbų apimtis, prioritetai, terminai ir įgyvendinimo
sąlygos bus tikslinami po savininkės peržiūros. Papildomus pageidavimus galima
rašyti kaip komentarus ties atitinkamu dokumento skyriumi.

## Atviri verslo klausimai

Šie klausimai yra iš produkto vizijos v0.1. Jie **nėra** patvirtinti
reikalavimai; atsakymai derinami su savininke ir fiksuojami sprendimų žurnale.

1. **Lojalumo programa.** Kokio dydžio nuolaida būtų tinkama? Ar ji fiksuota,
   ar didėja pagal pirkimų sumą? Ar taikoma internetu, ar sumuojama su akcijomis?
2. **Apskaita ir „Agnum“.** Kaip dabar tvarkomi internetiniai užsakymai,
   sąskaitos ir nuolaidos? Kas atsakingas už bendravimą su „Agnum“ atstovais?
3. **Mokėjimai ir pristatymas.** Kokios sutartys galioja su mokėjimo ir siuntų
   paslaugų teikėjais? Ar turime „Omniva“ sutartį ir kokias paslaugas ji apima?
4. **Atsiėmimas ir siuntimo geografija.** Kuriose parduotuvėse galima atsiimti
   prekes? Į kurias šalis siunčiame pradžioje, kokiomis sąlygomis? Ar būtini
   sezoniniai apribojimai?
5. **Individualūs užsakymai.** Kokią informaciją turi pateikti pirkėjas,
   norintis užsisakyti tortą, individualų gaminį ar verslo dovanas? Kas toliau
   derins užklausas?
6. **Dovanų kuponai.** Ar pradedame prekiauti kuponais? Kokios vertės, kur
   galios, kokios panaudojimo sąlygos?
7. **Asortimentas ir turinys.** Kurie gaminiai parduodami internetu, kurie tik
   fizinėse parduotuvėse? Ar turime aktualias nuotraukas, sudėtį, alergenų
   informaciją ir kitą reikalingą turinį? Ką perkeliame iš senos svetainės?
8. **Kalbos ir administravimas.** Ar pradžioje pakanka lietuvių kalbos, ar
   reikalinga ir anglų? Kokias teises turės Aušra bei kiti darbuotojai?
9. **Papildomos galimybės.** Ar pageidaujama pirkimo be registracijos, pardavimo
   ataskaitų, atsiliepimų, naujienlaiškių ar pagalbos rengiant turinį?
10. **Prioritetai ir pastabos.** Kas naujoje svetainėje svarbiausia? Kurių šiame
    dokumente siūlomų funkcijų nereikia arba kurias vertėtų atidėti? Ko dar
    trūksta?

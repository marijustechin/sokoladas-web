# „Šokolado meistrai“ — produkto vizija v0.1

- **Dokumento statusas:** Product Owner (Marijus) patvirtinta pradinė produkto
  vizija, skirta MVP realizacijai. Tai **ne** galutinė verslo savininkės
  (Violetos) patvirtinta funkcinė specifikacija (D-002, D-009).
- **Šaltinis:** Marijaus parengta „Sokolado meistrų“ produkto specifikacija
  v0.1, 2026-12-13; perkelta vykdant SW-002.
- **Susiję sprendimai:** dokumento statusas ir kūrimo metodika — D-002, D-009;
  technologinis pagrindas — D-010; katalogo atskyrimas, hierarchinės
  kategorijos, variantai ir vizualinės krypties išsaugojimas — D-019
  ([`docs/decisions.md`](docs/decisions.md)). Faktinė paletė ir dizaino
  taisyklės — [`docs/design.md`](docs/design.md).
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
- Faktinė patvirtinta paletė (D-018, D-019; pilni tokenai —
  [`docs/design.md`](docs/design.md)):
  - pagrindinė šokolado — `#522C1B` (skalė nuo `#F8F1E9` iki `#1F110B`);
  - karamelės akcentas — `#B07E5B`;
  - kremo — `#EBDCCD`;
  - popieriaus fonas — `#FBF7F1`;
  - tekstas — `#241610`, antrinis tekstas — `#6F5849`.
- Modernus, šiltas, neperkrautas dizainas. Anksčiau diskusijose siūlyta
  alternatyvi paletė nenaudojama ir negrąžinama.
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

Svetainė reprezentuoja visą įmonės veiklą, o elektroninė parduotuvė yra
savarankiška jos funkcinė dalis. Lankytojui turi būti aišku, kur jis susipažįsta
su fizinių parduotuvių asortimentu, o kur apsiperka internetu.

- Pagrindinėje navigacijoje pateikiamos tiesioginės nuorodos į aktualių
  reprezentacinių kategorijų listingus ir „El. parduotuvė“; atskiro bendro
  puslapio „Mūsų gaminiai“ nereikia.
- Reprezentacinėse kategorijose ir gaminių puslapiuose rodomi publikuojami
  neinternetiniai gaminiai, pagrindinis akcentas — nuotrauka ir aktuali
  informacija; kainos, nuolaidos, krepšelis ir kiekio pasirinkimas nerodomi.
  Galimas kvietimas „Pirk internetu“, vedantis į el. parduotuvę arba aktualią
  jos kategoriją. Reprezentacinėse kortelėse paliekama tik nuotrauka ir gaminio
  pavadinimas, o visa kortelė yra nuoroda. Profesionalių reprezentacinių
  nuotraukų (orientaciškai 1000 × 500 px, 2:1) kompozicija nerodoma apkarpyta
  ar deformuota; nuotraukų originalai išsaugomi, o optimizuotos versijos
  paruošiamos techniškai nekeičiant kompozicijos.
- Fizinių parduotuvių sąrašas: adresai, kontaktai, darbo laikas ir patogi
  nuoroda į žemėlapį. Informaciją galima atnaujinti administravimo aplinkoje.
- Aiškiai matomos individualių užsakymų, verslo dovanų ir kontaktų skiltys.
  Fizinių parduotuvių likučių apskaita nekuriama; individualūs užsakymai lieka
  atskira paslauga.

### 4. Produktų katalogas

Vienas bendras gaminių duomenų modelis ir viena administravimo forma. Gaminio
publikavimą ir paskirtį apibrėžia `isPublished` ir `isOnline` (pagal
nutylėjimą `false`):

- `isPublished = true, isOnline = false` — reprezentacinė svetainės dalis;
- `isPublished = true, isOnline = true` — elektroninė parduotuvė;
- `isPublished = false` — gaminys viešai nerodomas.

Gaminys nedubliuojamas abiejų katalogų listinguose. Elektroninėje parduotuvėje
visuose viešuose sąrašuose, rekomendacijose, kategorijų skaičiuose, paieškoje ir
filtruose rodomi tik aktualiai internetu įsigyjami gaminiai.

- **Hierarchinės kategorijos.** Viena bendra kategorijų hierarchija be
  prekybos kanalų tipų: kategorija gali turėti N vaikinių kategorijų, gylis
  neribojamas, ciklinės priklausomybės neleidžiamos. Tėvinės kategorijos
  listingas apima jos ir visų palikuonių gaminius pagal pasirinktą kontekstą.
  Neaktyvi kategorija ir jos palikuonys viešai nerodomi.
- **Elektroninė parduotuvė.** Gaminiai su internetine prekyba naršomi pagal
  kategorijas, ieškoma, filtruojama pagal kainų diapazoną ir rūšiuojama;
  išsaugomos akcijos, krepšelis ir užsakymo procesas.
- **Paprasti variantai.** Gaminys gali turėti vieną laisvai įvardijamą
  varianto požymį (pvz., šokolado rūšis) ir pasirinkimo reikšmes; visiems
  variantams taikoma viena kaina ir bendra akcija. Variantai gali būti
  aktyvuojami/deaktyvuojami, turėti savo galerijos nuotrauką, sudėtį,
  alergenus ir maistinę vertę. Pirkėjas renkasi aktyvų variantą, o pasirinkimas
  atnaujina informaciją ir nuotrauką. Variklis kuriamas tik šiam modeliui, be
  atributų matricų ar individualių variantų kainų.
- **Krepšelis ir užsakymas.** Krepšelio eilutė identifikuoja gaminį ir
  variantą; skirtingi variantai gali būti atskiros eilutės. Serveris tikrina
  gaminio ir varianto prieinamumą, o užsakyme išsaugoma pasirinkto varianto
  momentinė kopija. Vėlesni pakeitimai istorinių užsakymų nekeičia.
- Produkto puslapyje — kokybiškos nuotraukos, pavadinimas, vienas aiškus
  aprašymas, aktuali informacija, o el. parduotuvėje — kaina ir įsigijimo
  galimybė.
- Gaminio formoje yra vienas „Aprašymas“ laukas (atskiro trumpo aprašymo
  nelaikoma). Gaminio formoje darbuotojas neprivalo pildyti SEO title ar meta
  description — šie techniniai elementai valdomi sistema, o vėliau išmaniuoju
  SEO. Nuotraukų įkėlimas, pagrindinės nuotraukos pasirinkimas, eiliškumo
  keitimas, pakeitimas ir šalinimas yra tiesiogiai prieinami gaminio formoje.
- Maisto produktams taikoma privaloma informacija, įskaitant sudėtį, alergenus,
  svorį, laikymo sąlygas ir maistinę vertę, kai reikalinga.
- Administravimo sistema leidžia paslėpti nebeaktualų gaminį ir laikinai
  išjungti internetinę prekybą ar publikavimą neištrinant anksčiau įvestų
  duomenų. Atskiros sandėlio apskaitos neplanuojama, kol nepaaiškės konkretus
  poreikis.

### 5. Kainos, naujienos ir akcijos

Darbuotojas gali nustatyti įprastą ir akcijos kainą, akcijos pradžią bei
pabaigą. Akcija įsigalioja ir baigiasi automatiškai; nereikia rankiniu būdu
keisti kainos nustatytu laiku. Elektroninėje parduotuvėje pirkėjui aiškiai
matomi žymėjimai „Naujiena“ ir „Akcija“, aktuali kaina bei taikoma ankstesnė
kaina; reprezentacinėje dalyje kainos ir nuolaidos nerodomos. Įgyvendinant turi
būti įvertinti galiojantys kainų ir nuolaidų skelbimo reikalavimai.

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

- Prekių, kategorijų, nuotraukų, kainų, akcijų ir svetainės turinio valdymas,
  taip pat parduotuvių informacijos atnaujinimas. Administravimo sąrašuose
  paieška ir filtrai veikia automatiškai, be atskiro patvirtinimo mygtuko.
  Sisteminėje sąsajoje vartojamas terminas „prekė“ (apima ir gaminius, ir
  kavą, arbatą, dovanų aksesuarus).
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

/**
 * Demonstraciniai duomenys.
 *
 * VISI gaminiai, jų sudėtis, alergenai ir nuotraukos yra iliustraciniai
 * (`isDemo = true`). Tai nėra patvirtinta „Šokolado meistrų“ asortimento
 * informacija. Parduotuvių adresai paimti iš viešos informacijos ir turi būti
 * patikrinti prieš publikavimą.
 */
import "../src/config/load-env";
import { PrismaClient } from "@prisma/client";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { hashPassword } from "../src/auth/password";
import { MediaService } from "../src/admin/media.service";
import { normalizeSearch } from "../src/common/search";
import type { PrismaService } from "../src/prisma/prisma.service";

const prisma = new PrismaClient();
const media = new MediaService(prisma as unknown as PrismaService);
const now = new Date();
const day = 86_400_000;

function date(offsetDays: number): Date {
  return new Date(now.getTime() + offsetDays * day);
}

async function seedStaff(): Promise<void> {
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@sokoladomeistrai.lt";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "Demo123!";

  await prisma.user.upsert({
    where: { email: adminEmail },
    create: {
      email: adminEmail,
      name: "Violeta (demo savininkė)",
      passwordHash: await hashPassword(adminPassword),
      role: "ADMIN",
    },
    update: {},
  });

  await prisma.user.upsert({
    where: { email: "ausra@sokoladomeistrai.lt" },
    create: {
      email: "ausra@sokoladomeistrai.lt",
      name: "Aušra (demo darbuotoja)",
      passwordHash: await hashPassword(adminPassword),
      role: "EDITOR",
    },
    update: {},
  });

  await prisma.user.upsert({
    where: { email: "pirkejas@example.com" },
    create: {
      email: "pirkejas@example.com",
      name: "Demo Pirkėjas",
      phone: "+370 600 00000",
      passwordHash: await hashPassword(adminPassword),
      role: "CUSTOMER",
      loyaltyCardNumber: "SM202600001",
    },
    update: {},
  });
}

async function seedSettings(): Promise<void> {
  await prisma.siteSettings.upsert({
    where: { id: "main" },
    create: {
      id: "main",
      heroTitle: "Rankų darbo šokoladas, kuriam laikas neturi skubėti",
      heroSubtitle:
        "Mažos partijos, atrinkti kakavos skoniai ir dovanos, kurios pasakoja istoriją. Gaminame Vilniuje.",
      announcement: "Demonstracinė aplinka — gaminiai ir kainos iliustraciniai.",
      shippingFeeCents: 350,
      freeShippingThresholdCents: 4000,
      contactEmail: "info@sokoladomeistrai.lt",
      contactPhone: "+370 612 81837",
      instagramUrl: "https://www.instagram.com/sokoladomeistrai/",
      facebookUrl: "https://www.facebook.com/sokoladomeistrai/",
      pickupNote:
        "Pasirinktoje parduotuvėje užsakymą paruošiame per 1–2 darbo dienas. Atsiėmimas nemokamas.",
      deliveryNote:
        "Pristatome Lietuvoje per 2–4 darbo dienas. Užsakymams iki 40 € taikomas 3,50 € pristatymo mokestis.",
    },
    update: {},
  });
}

async function seedCategories(): Promise<Record<string, string>> {
  const categories = [
    {
      slug: "sokolado-plyteles",
      name: "Šokolado plytelės",
      description: "Vieno kilmės šokoladas, kruopščiai atrinkti skoniai ir rankų darbo detalės.",
      position: 1,
    },
    {
      slug: "triufeliai",
      name: "Triufeliai",
      description: "Trapūs lukštai, švelnus įdaras ir maži netikėti akcentai.",
      position: 2,
    },
    {
      slug: "dovanu-rinkiniai",
      name: "Dovanų rinkiniai",
      description: "Sukomplektuotos dovanos verslui, šeimai ir sau.",
      position: 3,
    },
    {
      slug: "konditerija",
      name: "Konditerija",
      description: "Tortai, sausainiai ir kepiniai — įsigyjami fizinėse parduotuvėse.",
      position: 4,
    },
  ];

  const ids: Record<string, string> = {};
  for (const category of categories) {
    const row = await prisma.category.upsert({
      where: { slug: category.slug },
      create: category,
      update: category,
    });
    ids[category.slug] = row.id;
  }
  return ids;
}

async function seedStores(): Promise<Record<string, string>> {
  const stores = [
    {
      name: "Jeruzalės parduotuvė",
      city: "Vilnius",
      address: "Jeruzalės g. 16",
      phone: "+370 612 81837",
      openingHours: "I–VII 10:00–20:00",
      mapUrl: "https://maps.google.com/?q=Jeruzalės+g.+16,+Vilnius",
      position: 1,
    },
    {
      name: "CUP parduotuvė",
      city: "Vilnius",
      address: "Upės g. 9, PC „CUP“",
      phone: "+370 612 81837",
      openingHours: "I–VII 10:00–21:00",
      mapUrl: "https://maps.google.com/?q=Upės+g.+9,+Vilnius",
      position: 2,
    },
    {
      name: "Kauno parduotuvė",
      city: "Kaunas",
      address: "Savanorių pr. 255, PC „Hyper Maxima“",
      phone: "+370 612 81837",
      openingHours: "I–VII 10:00–21:00",
      mapUrl: "https://maps.google.com/?q=Savanorių+pr.+255,+Kaunas",
      position: 3,
    },
  ];

  const ids: Record<string, string> = {};
  for (const store of stores) {
    const existing = await prisma.store.findFirst({ where: { name: store.name } });
    const row = existing
      ? await prisma.store.update({ where: { id: existing.id }, data: store })
      : await prisma.store.create({ data: store });
    ids[store.name] = row.id;
  }
  return ids;
}

const PAGES = [
  {
    slug: "apie-mus",
    title: "Apie mus",
    body: `## Šokoladas, gimęs iš kantrybės

„Šokolado meistrai“ — tai maža konditerijos dirbtuvė, kurioje šokoladas temperuojamas rankomis, o receptai brandinami metų metus. Mūsų istorija prasidėjo nuo vieno klausimo: kaip šokoladas gali skambėti?

> **Demonstracinis turinys.** Šis tekstas parengtas MVP demonstracijai. Galutinę įmonės istoriją, datas ir faktus turi patvirtinti savininkė Violeta Počobut.

## Ką darome kitaip

- Perkame nedideles kakavos pupelių partijas ir jas atrenkame pagal skonį, ne pagal kainą.
- Šokoladą gaminame mažomis partijomis, kad kiekviena plytelė išlaikytų trapų „lūžį“.
- Deriname klasikinius receptus su netikėtais lietuviškais akcentais.

## Dirbtuvės

Mūsų virtuvėje kvepia kakava, skrudintais riešutais ir karamelė. Kiekvieną gaminį čia paliečia žmogaus rankos — nuo temperavimo iki paskutinio įvyniojimo.`,
  },
  {
    slug: "pristatymas-ir-atsiemimas",
    title: "Pristatymas ir atsiėmimas",
    body: `## Pristatymas

Šiuo metu pristatome **Lietuvoje**. Užsakymą paruošiame per 1–2 darbo dienas, pristatymas paprastai užtrunka 2–4 darbo dienas.

- Pristatymo mokestis — **3,50 €**.
- Užsakymams nuo **40 €** pristatymas nemokamas.
- Karštomis vasaros dienomis šokolado siuntas siunčiame tik su vėsinimu arba siūlome atsiėmimą parduotuvėje.

## Atsiėmimas

Užsakymą galite atsiimti pasirinktoje parduotuvėje. Atsiėmimas nemokamas. Paruošę užsakymą, susisieksime nurodytu telefonu ar el. paštu.

> **Demonstracinė informacija.** Tarifai, terminai ir geografija yra MVP prielaidos. Galutines sąlygas tvirtina savininkė.`,
  },
  {
    slug: "grazinimas",
    title: "Grąžinimas ir skundai",
    body: `## Grąžinimas

Maisto produktams taikomos specialios grąžinimo taisyklės. Jei gavote sugadintą ar netinkamos kokybės gaminį, susisiekite su mumis per 24 valandas nuo pristatymo ir pridėkite nuotrauką.

## Skundai

Skundus nagrinėjame per 5 darbo dienas. Dėl individualių užsakymų sąlygos suderinamos prieš gamybą.

> **Demonstracinė informacija.** Šis tekstas nėra teisinė konsultacija ir turi būti suderintas su savininke bei teisininku prieš publikavimą.`,
  },
  {
    slug: "privatumas",
    title: "Privatumo politika",
    body: `## Kokius duomenis renkame

- Užsakymui įvykdyti: vardą, el. paštą, telefoną, pristatymo ar atsiėmimo duomenis.
- Paskyrai: el. paštą, slaptažodžio maišą, užsakymų istoriją.
- Užklausoms: kontaktus ir jūsų pateiktą informaciją.

## Kiek laiko saugome

Užsakymų duomenis saugome tiek, kiek reikalauja apskaitos ir vartotojų teisių apsaugos taisyklės. Tikslius terminus turi patvirtinti savininkė.

## Jūsų teisės

Galite prašyti susipažinti su savo duomenimis, juos ištaisyti ar ištrinti. Susisiekite: info@sokoladomeistrai.lt.

> **Demonstracinė informacija.** Privatumo politika turi būti peržiūrėta teisininko prieš realią prekybą.`,
  },
  {
    slug: "slapukai",
    title: "Slapukai",
    body: `## Būtinieji slapukai

Svetainė naudoja būtinuosius slapukus prisijungimui ir krepšeliui. Be jų svetainė negali tinkamai veikti.

## Analitika

MVP versijoje analitikos įrankiai **neįdiegti**. Jei ateityje bus naudojama analitika, ji bus įjungiama tik gavus sutikimą.

> **Demonstracinė informacija.** Slapukų politika turi būti suderinta su faktiniais įrankiais prieš publikavimą.`,
  },
  {
    slug: "kontaktai",
    title: "Kontaktai",
    body: `## Susisiekite

- **E-parduotuvė:** info@sokoladomeistrai.lt, +370 612 81837
- **Individualūs užsakymai:** uzsakymai@sokoladomeistrai.lt
- **Konditerija ir tortai:** +370 691 81928

## Rekvizitai

Įmonės rekvizitai bus įtraukti suderinus su savininke. Demonstracinėje versijoje jie sąmoningai nenurodomi.

> **Demonstracinė informacija.** Kontaktai paimti iš viešos informacijos ir turi būti patikrinti.`,
  },
  {
    slug: "dazni-klausimai",
    title: "Dažni klausimai",
    body: `### Ar galima pirkti be registracijos?

Taip. Užsakymui pakanka kontaktų ir pristatymo duomenų. Paskyra suteikia užsakymų istoriją ir lojalumo kortelę.

### Ar visus gaminius galima užsisakyti internetu?

Ne. Dalis konditerijos gaminių parduodama tik fizinėse parduotuvėse — tai aiškiai nurodyta gaminio puslapyje.

### Kaip užsisakyti individualų tortą?

Užpildykite individualaus užsakymo formą. Tai dar nėra patvirtintas užsakymas: susisieksime, suderinsime kainą, terminą ir dizainą.

### Ar turite lojalumo kortelę?

Taip. Prisijungę pirkėjai mato skaitmeninę kortelę su brūkšniniu kodu. Nuolaidų taisyklės dar derinamos su savininke.`,
  },
];

async function seedPages(): Promise<void> {
  for (const page of PAGES) {
    await prisma.page.upsert({
      where: { slug: page.slug },
      create: { ...page, status: "PUBLISHED", isSystem: true },
      update: { ...page, isSystem: true },
    });
  }
}

interface SeedProduct {
  slug: string;
  name: string;
  category: string;
  shortDescription: string;
  description: string;
  composition: string;
  allergens: string;
  weightGrams: number;
  storage: string;
  priceCents: number;
  promoPriceCents?: number;
  promoEndsInDays?: number;
  promoExpired?: boolean;
  availability?: "ONLINE" | "IN_STORE_ONLY" | "SOLD_OUT";
  isNew?: boolean;
  isFeatured?: boolean;
  image: string;
}

const PRODUCTS: SeedProduct[] = [
  {
    slug: "tamsaus-sokolado-luzheniai",
    name: "Tamsaus šokolado lūženiai",
    category: "sokolado-plyteles",
    shortDescription: "Traškūs tamsaus šokolado gabalėliai kasdieniam malonumui.",
    description:
      "Nereguliarios formos lūženiai iš tamsaus šokolado — patogūs valgyti, gražūs ant stalo ir puikiai tinka prie kavos. Maža partija, rankomis laužyta plytelė.",
    composition:
      "Demonstracinė sudėtis (nepatvirtinta): kakavos masė, cukrus, kakavos sviestas, emulsiklis sojų lecitinas.",
    allergens: "Demonstraciniai alergenai (nepatvirtinta): gali būti sojų, pieno pėdsakų.",
    weightGrams: 200,
    storage: "Laikyti vėsioje, sausoje vietoje (iki +20 °C).",
    priceCents: 890,
    isFeatured: true,
    image: "dark-pieces",
  },
  {
    slug: "pienisko-sokolado-plytele",
    name: "Pieniško šokolado plytelė",
    category: "sokolado-plyteles",
    shortDescription: "Švelni, kreminė plytelė su švelniai skrudinto pieno natomis.",
    description:
      "Klasikinė pieno šokolado plytelė, kuri tirpsta lėtai ir palieka švelnų karamelēs prieskonį. Pati geriausia paprasta dovana — arba paguoda sau.",
    composition:
      "Demonstracinė sudėtis (nepatvirtinta): cukrus, kakavos sviestas, pieno milteliai, kakavos masė, emulsiklis sojų lecitinas.",
    allergens: "Demonstraciniai alergenai (nepatvirtinta): pienas, soja; gali būti riešutų pėdsakų.",
    weightGrams: 90,
    storage: "Laikyti vėsioje, sausoje vietoje (iki +20 °C).",
    priceCents: 540,
    isNew: true,
    image: "milk-pieces",
  },
  {
    slug: "riesutu-ir-tamsaus-sokolado-plytele",
    name: "Riešutų ir tamsaus šokolado plytelė",
    category: "sokolado-plyteles",
    shortDescription: "Tamsus šokoladas su skrudintais riešutais ir jūros druska.",
    description:
      "Didinga tekstūrų kombinacija: tamsus šokoladas, skrudinti riešutai ir vos juntama jūros druska. Plytelė, kurią norisi laužyti po gabalėlį.",
    composition:
      "Demonstracinė sudėtis (nepatvirtinta): kakavos masė, cukrus, migdolai, lazdynų riešutai, jūros druska, kakavos sviestas.",
    allergens: "Demonstraciniai alergenai (nepatvirtinta): migdolai, lazdynų riešutai; gali būti pieno pėdsakų.",
    weightGrams: 100,
    storage: "Laikyti vėsioje, sausoje vietoje.",
    priceCents: 620,
    promoPriceCents: 490,
    promoEndsInDays: 20,
    isNew: true,
    isFeatured: true,
    image: "dark-nuts",
  },
  {
    slug: "triufeliu-rinkinys-meistro",
    name: "Triufelių rinkinys „Meistro“",
    category: "triufeliai",
    shortDescription: "Aštuoni triufeliai su tamsaus šokolado lukštu ir šilku įdaru.",
    description:
      "Rinkinyje — aštuoni rankų darbo triufeliai. Kiekvienas aplietas tamsiu šokoladu ir baigtas plonu karamelės brūkšniu. Dovana, kuri atrodo brangiai, bet išlieka nuoširdi.",
    composition:
      "Demonstracinė sudėtis (nepatvirtinta): kakavos masė, cukrus, grietinėlė, kakavos sviestas, sviestas, jūros druska.",
    allergens: "Demonstraciniai alergenai (nepatvirtinta): pienas; gali būti riešutų pėdsakų.",
    weightGrams: 160,
    storage: "Laikyti vėsioje vietoje (iki +18 °C).",
    priceCents: 1490,
    promoPriceCents: 1190,
    promoEndsInDays: 12,
    isFeatured: true,
    image: "truffles-close",
  },
  {
    slug: "dovanu-rinkinys-baltasis",
    name: "Dovanų rinkinys „Baltasis“",
    category: "dovanu-rinkiniai",
    shortDescription: "Minimali dėžutė su atrinktais šokoladiniais saldumynais.",
    description:
      "Baltos dėžutės estetika ir šokolado turinys: rinkinyje — keturi skirtingi saldumynai, įvynioti į kremą popierių. Tinka verslo dovanai ir šeimos šventei.",
    composition:
      "Demonstracinė sudėtis (nepatvirtinta): sudėtis priklauso nuo rinkinio gaminių.",
    allergens: "Demonstraciniai alergenai (nepatvirtinta): pienas, riešutai, soja; žr. atskirų gaminių etiketes.",
    weightGrams: 280,
    storage: "Laikyti vėsioje, sausoje vietoje.",
    priceCents: 3200,
    isFeatured: true,
    image: "gift-white",
  },
  {
    slug: "karstos-kakavos-rinkinys",
    name: "Karštos kakavos rinkinys",
    category: "dovanu-rinkiniai",
    shortDescription: "Tirštas kakavos gėrimas ir cinamono lazdelės šaltam vakarui.",
    description:
      "Rinkinyje — kakavos milteliai tirštam, šiltam gėrimui ir kvapnios cinamono lazdelės. Užtenka keliems vakarams ir vienam geram pokalbiui.",
    composition:
      "Demonstracinė sudėtis (nepatvirtinta): kakavos milteliai, cukrus, pieno milteliai, cinamonas.",
    allergens: "Demonstraciniai alergenai (nepatvirtinta): pienas.",
    weightGrams: 250,
    storage: "Laikyti sausoje vietoje, sandariai uždarytą.",
    priceCents: 1250,
    image: "hot-cocoa",
  },
  {
    slug: "sokoladiniai-braunis",
    name: "Šokoladiniai braunis",
    category: "konditerija",
    shortDescription: "Tirštas, drėgnas braunis su tamsaus šokolado gabalėliais.",
    description:
      "Kepame fizinėse parduotuvėse: tirštas braunis su traškia plutele ir drėgnu vidumi. Geriausias šiltas, su šaukštu grietinėlės.",
    composition:
      "Demonstracinė sudėtis (nepatvirtinta): sviestas, tamsus šokoladas, cukrus, kiaušiniai, kvietiniai miltai, kakava.",
    allergens: "Demonstraciniai alergenai (nepatvirtinta): glitimas, kiaušiniai, pienas, soja.",
    weightGrams: 120,
    storage: "Laikyti kambario temperatūroje, suvartoti per 3 dienas.",
    priceCents: 280,
    availability: "IN_STORE_ONLY",
    image: "brownies",
  },
  {
    slug: "sviestiniai-sausainiai-su-sokoladu",
    name: "Sviestiniai sausainiai su šokoladu",
    category: "konditerija",
    shortDescription: "Trapūs sviestiniai sausainiai su šokolado gabalėliais.",
    description:
      "Paprasti, geri sausainiai: daug sviesto, šokolado gabalėliai ir plona traški plutele. Kepame nedidelėmis partijomis kiekvieną rytą.",
    composition:
      "Demonstracinė sudėtis (nepatvirtinta): kvietiniai miltai, sviestas, cukrus, kiaušiniai, kakavos masė.",
    allergens: "Demonstraciniai alergenai (nepatvirtinta): glitimas, pienas, kiaušiniai.",
    weightGrams: 180,
    storage: "Laikyti sandarioje dėžutėje, sausoje vietoje.",
    priceCents: 780,
    availability: "IN_STORE_ONLY",
    image: "cookies",
  },
  {
    slug: "sokoladinis-tortas-klasika",
    name: "Šokoladinis tortas „Klasika“",
    category: "konditerija",
    shortDescription: "Šokoladinis biskvitas, ganache ir plonas karamelės sluoksnis.",
    description:
      "Tortas, kurį kepame fizinėse parduotuvėse. Šokoladinis biskvitas, šilkinis ganache ir plonas sūrios karamelės sluoksnis. Dydį ir užrašą suderinsime individualiai.",
    composition:
      "Demonstracinė sudėtis (nepatvirtinta): kvietiniai miltai, kiaušiniai, cukrus, kakava, sviestas, grietinėlė.",
    allergens: "Demonstraciniai alergenai (nepatvirtinta): glitimas, kiaušiniai, pienas.",
    weightGrams: 1200,
    storage: "Laikyti šaldytuve (+2…+6 °C), suvartoti per 48 val.",
    priceCents: 2800,
    availability: "IN_STORE_ONLY",
    image: "cake-classic",
  },
  {
    slug: "tortu-asorti",
    name: "Tortų asorti",
    category: "konditerija",
    shortDescription: "Kasdienis tortų pasirinkimas fizinėse parduotuvėse.",
    description:
      "Kiekvieną dieną parduotuvėse sukame skirtingus tortus: nuo klasikinio šokoladinio iki sezoninių vaisių. Užeikite — paragausime ir padėsime išsirinkti.",
    composition:
      "Demonstracinė sudėtis (nepatvirtinta): sudėtis priklauso nuo pasirinkto torto.",
    allergens: "Demonstraciniai alergenai (nepatvirtinta): glitimas, kiaušiniai, pienas, riešutai.",
    weightGrams: 1000,
    storage: "Laikyti šaldytuve (+2…+6 °C).",
    priceCents: 3200,
    availability: "IN_STORE_ONLY",
    image: "cake-berries",
  },
  {
    slug: "praline-asorti",
    name: "Pralinė asorti",
    category: "triufeliai",
    shortDescription: "Rankų darbo pralinė įvairovė, renkama parduotuvėje.",
    description:
      "Parduotuvėje renkate savo dėžutę: tamsaus, pieno ir baltojo šokolado pralinė su riešutais, vaisiais ir karamelė. Kiekvienas gabalėlis — mažas eksperimentas.",
    composition:
      "Demonstracinė sudėtis (nepatvirtinta): sudėtis priklauso nuo pasirinktų pralinė.",
    allergens: "Demonstraciniai alergenai (nepatvirtinta): pienas, riešutai, soja.",
    weightGrams: 100,
    storage: "Laikyti vėsioje, sausoje vietoje.",
    priceCents: 1600,
    availability: "IN_STORE_ONLY",
    image: "pralines-shop",
  },
];

async function seedProducts(categoryIds: Record<string, string>): Promise<Record<string, string>> {
  const ids: Record<string, string> = {};
  const assetsDir = path.join(process.cwd(), "prisma", "seed-assets");

  for (const product of PRODUCTS) {
    const existing = await prisma.product.findUnique({ where: { slug: product.slug } });
    if (existing) {
      ids[product.slug] = existing.id;
      continue;
    }

    const promoStartsAt =
      product.promoPriceCents != null ? date(-2) : null;
    const promoEndsAt =
      product.promoPriceCents != null
        ? product.promoExpired
          ? date(-1)
          : date(product.promoEndsInDays ?? 14)
        : null;

    const row = await prisma.product.create({
      data: {
        slug: product.slug,
        name: product.name,
        categoryId: categoryIds[product.category],
        shortDescription: product.shortDescription,
        description: product.description,
        searchText: normalizeSearch(
          [product.name, product.shortDescription, product.description].join(" "),
        ),
        composition: product.composition,
        allergens: product.allergens,
        weightGrams: product.weightGrams,
        storage: product.storage,
        nutrition: "",
        priceCents: product.priceCents,
        promoPriceCents: product.promoPriceCents ?? null,
        promoStartsAt,
        promoEndsAt,
        availability: product.availability ?? "ONLINE",
        isPublished: true,
        isNew: product.isNew ?? false,
        isFeatured: product.isFeatured ?? false,
        isDemo: true,
        sku: `DEMO-${product.slug.slice(0, 12).toUpperCase()}`,
        seoTitle: `${product.name} | Šokolado meistrai`,
        seoDescription: product.shortDescription.slice(0, 300),
      },
    });
    ids[product.slug] = row.id;

    try {
      const files = await readdir(assetsDir);
      const match = files.find((file) => file.startsWith(`${product.image}.`));
      if (!match) throw new Error(`nerastas failas ${product.image}.*`);
      const buffer = await readFile(path.join(assetsDir, match));
      const processed = await media.processImage(buffer);
      const largest = processed.variants[processed.variants.length - 1];

      await prisma.productImage.create({
        data: {
          productId: row.id,
          path: largest.path,
          width: processed.width,
          height: processed.height,
          alt: product.name,
          position: 0,
          variants: processed.variants,
        },
      });
    } catch (error) {
      console.warn(
        `Įspėjimas: ${product.slug} nuotrauka neįkelta (${(error as Error).message}).`,
      );
    }
  }

  return ids;
}

async function seedOrders(
  productIds: Record<string, string>,
  storeIds: Record<string, string>,
): Promise<void> {
  await prisma.order.deleteMany({ where: { number: { startsWith: "SM-2026-1000" } } });

  const demoBuyer = await prisma.user.findUnique({ where: { email: "pirkejas@example.com" } });
  const items = [
    {
      productId: productIds["triufeliu-rinkinys-meistro"],
      name: "Triufelių rinkinys „Meistro“",
      slug: "triufeliu-rinkinys-meistro",
      unitPriceCents: 1190,
      quantity: 2,
    },
    {
      productId: productIds["tamsaus-sokolado-luzheniai"],
      name: "Tamsaus šokolado lūženiai",
      slug: "tamsaus-sokolado-luzheniai",
      unitPriceCents: 890,
      quantity: 1,
    },
  ];

  const subtotal = items.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0);
  const settings = await prisma.siteSettings.findUnique({ where: { id: "main" } });
  const shipping = (settings?.shippingFeeCents ?? 350);

  const base = {
    customerName: "Demo Pirkėjas",
    email: "pirkejas@example.com",
    phone: "+370 600 00000",
    fulfillment: "PICKUP" as const,
    pickupStoreId: storeIds["Jeruzalės parduotuvė"],
    subtotalCents: subtotal,
    shippingCents: 0,
    totalCents: subtotal,
    isDemo: true,
    userId: demoBuyer?.id,
  };

  const statuses = [
    { number: "SM-2026-100001", status: "COMPLETED" as const, paymentStatus: "PAID" as const },
    { number: "SM-2026-100002", status: "PREPARING" as const, paymentStatus: "PAID" as const },
    { number: "SM-2026-100003", status: "NEW" as const, paymentStatus: "UNPAID" as const },
  ];

  for (const [index, status] of statuses.entries()) {
    await prisma.order.create({
      data: {
        ...base,
        accessToken: `seed-demo-${index + 1}-${Date.now()}`,
        number: status.number,
        status: status.status,
        paymentStatus: status.paymentStatus,
        paymentRef: status.paymentStatus === "PAID" ? `DEMO-SEED-${index + 1}` : null,
        notes: index === 2 ? "Prašau paruošti atsiėmimui penktadienį." : "",
        createdAt: new Date(now.getTime() - (index + 1) * 2 * day),
        items: {
          create: items.map((item) => ({
            ...item,
            lineTotalCents: item.unitPriceCents * item.quantity,
          })),
        },
      },
    });
  }

  // Pristatymo pavyzdys, kad admin matytų abu vykdymo būdus.
  await prisma.order.create({
    data: {
      ...base,
      accessToken: `seed-demo-4-${Date.now()}`,
      number: "SM-2026-100004",
      status: "SHIPPED",
      paymentStatus: "PAID",
      paymentRef: "DEMO-SEED-4",
      fulfillment: "DELIVERY",
      pickupStoreId: null,
      deliveryCity: "Kaunas",
      deliveryAddress: "Laisvės al. 1",
      deliveryPostalCode: "LT-44234",
      shippingCents: shipping,
      totalCents: subtotal + shipping,
      createdAt: new Date(now.getTime() - 8 * day),
      items: {
        create: items.map((item) => ({
          ...item,
          lineTotalCents: item.unitPriceCents * item.quantity,
        })),
      },
    },
  });

  await prisma.counter.upsert({
    where: { key: "order" },
    create: { key: "order", value: 100004 },
    update: { value: 100004 },
  });
}

async function seedInquiries(): Promise<void> {
  const existing = await prisma.inquiry.count();
  if (existing > 0) return;

  await prisma.inquiry.createMany({
    data: [
      {
        type: "CUSTOM_ORDER",
        name: "Demo Užsakovas",
        email: "demo@example.com",
        phone: "+370 600 11111",
        preferredDate: "2027-01-15",
        quantity: 1,
        city: "Vilnius",
        message:
          "Sveiki, norėčiau 20 cm torto gimtadieniui su tamsaus šokolado ganache ir sezoninėmis uogomis. Ar galėtumėte pasiūlyti dizainą?",
        isDemo: true,
      },
      {
        type: "BUSINESS_GIFT",
        name: "Demo Įmonė",
        email: "dovonos@example.com",
        phone: "+370 600 22222",
        company: "Demo Įmonė, UAB",
        quantity: 120,
        budget: "20–30 €",
        city: "Kaunas",
        message:
          "Ieškome kalėdinių dovanų partneriams: 120 vienetų, norėtume logotipo ant pakuotės. Kada galėtumėte pateikti pasiūlymą?",
        status: "IN_PROGRESS",
        isDemo: true,
      },
    ],
  });
}

async function main(): Promise<void> {
  if (process.env.SEED_SKIP_IF_INITIALIZED === "1") {
    const products = await prisma.product.count();
    if (products > 0) {
      console.log("Duomenų bazė jau inicializuota — seed praleistas.");
      return;
    }
  }

  await media.ensureDirectories();
  await seedStaff();
  await seedSettings();
  const categoryIds = await seedCategories();
  const storeIds = await seedStores();
  await seedPages();
  const productIds = await seedProducts(categoryIds);
  await seedOrders(productIds, storeIds);
  await seedInquiries();

  console.log("Demonstraciniai duomenys paruošti.");
  console.log(`Administratorius: ${process.env.SEED_ADMIN_EMAIL ?? "admin@sokoladomeistrai.lt"}`);
  console.log("Darbuotojo (EDITOR) paskyra: ausra@sokoladomeistrai.lt");
  console.log("Pirkėjo paskyra: pirkejas@example.com");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

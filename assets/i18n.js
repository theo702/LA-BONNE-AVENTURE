/* La Bonne Aventure — i18n top 10 languages + DE
   Usage:
     - Mark text with data-i18n="key" (or data-i18n-html / data-i18n-placeholder / data-i18n-aria)
     - Call LBA_I18N.mount() once; language follows the phone/browser locale automatically
*/
(function (global) {
  var LANGS = ['fr', 'en', 'zh', 'hi', 'es', 'ar', 'bn', 'pt', 'ru', 'ur', 'de'];
  var LABELS = { fr: 'FR', en: 'EN', zh: '中文', hi: 'हिंदी', es: 'ES', ar: 'عربي', bn: 'বাংলা', pt: 'PT', ru: 'RU', ur: 'اردو', de: 'DE' };
  var NAMES = { fr: 'Français', en: 'English', zh: '中文', hi: 'हिन्दी', es: 'Español', ar: 'العربية', bn: 'বাংলা', pt: 'Português', ru: 'Русский', ur: 'اردو', de: 'Deutsch' };

  var D = {
    'nav.account': {
      fr: "Mon espace",
      en: "My account",
      es: "Mi espacio",
      de: "Mein Bereich",
      zh: "我的账户",
      hi: "मेरा खाता",
      ar: "حسابي",
      bn: "আমার অ্যাকাউন্ট",
      pt: "A minha conta",
      ru: "Мой кабинет",
      ur: "میرا اکاؤنٹ"
    },
    'nav.home': {
      fr: "Accueil",
      en: "Home",
      es: "Inicio",
      de: "Start",
      zh: "首页",
      hi: "होम",
      ar: "الرئيسية",
      bn: "হোম",
      pt: "Início",
      ru: "Главная",
      ur: "ہوم"
    },
    'nav.back': {
      fr: "← Retour",
      en: "← Back",
      es: "← Volver",
      de: "← Zurück",
      zh: "← 返回",
      hi: "← वापस",
      ar: "← رجوع",
      bn: "← ফিরে যান",
      pt: "← Voltar",
      ru: "← Назад",
      ur: "← واپس"
    },
    'nav.legal': {
      fr: "Mentions légales",
      en: "Legal notice",
      es: "Aviso legal",
      de: "Impressum",
      zh: "法律声明",
      hi: "कानूनी सूचना",
      ar: "الإشعار القانوني",
      bn: "আইনি নোটিশ",
      pt: "Aviso legal",
      ru: "Юридическая информация",
      ur: "قانونی نوٹس"
    },
    'hero.kick': {
      fr: "Maison d'hôtes · Aix-les-Bains",
      en: "Guesthouse · Aix-les-Bains",
      es: "Casa de huéspedes · Aix-les-Bains",
      de: "Gästehaus · Aix-les-Bains",
      zh: "民宿 · Aix-les-Bains",
      hi: "गेस्टहाउस · Aix-les-Bains",
      ar: "بيت ضيافة · Aix-les-Bains",
      bn: "গেস্টহাউস · Aix-les-Bains",
      pt: "Casa de hóspedes · Aix-les-Bains",
      ru: "Гостевой дом · Aix-les-Bains",
      ur: "گیسٹ ہاؤس · Aix-les-Bains"
    },
    'hero.h1.a': {
      fr: "Un studio",
      en: "A studio",
      es: "Un estudio",
      de: "Ein Studio",
      zh: "一间工作室公寓",
      hi: "एक स्टूडियो",
      ar: "استوديو",
      bn: "একটি স্টুডিও",
      pt: "Um estúdio",
      ru: "Студия",
      ur: "ایک اسٹوڈیو"
    },
    'hero.h1.b': {
      fr: "au cœur d'Aix",
      en: "in the heart of Aix",
      es: "en el corazón de Aix",
      de: "im Herzen von Aix",
      zh: "位于艾克斯市中心",
      hi: "ऐक्स के हृदय में",
      ar: "في قلب إكس",
      bn: "এইক্সের হৃদয়ে",
      pt: "no coração de Aix",
      ru: "в самом сердце Экса",
      ur: "ایکس کے دل میں"
    },
    'hero.p': {
      fr: "Face au lac du Bourget, aux thermes et à la ville — un cocon ~25 m² pour se sentir chez soi.",
      en: "By Lake Bourget, the spas and the town — a ~25 m² cocoon that feels like home.",
      es: "Junto al lago del Bourget, las termas y el centro — un rincón de ~25 m² para sentirte como en casa.",
      de: "Am Lac du Bourget, den Thermen und der Stadt — ein ~25 m² Cocoon zum Ankommen.",
      zh: "毗邻 Lac du Bourget、温泉与市中心——约 25 m² 的温馨小窝，宾至如归。",
      hi: "Lac du Bourget, स्पा और शहर के पास — ~25 m² का कोकून जो घर जैसा लगे।",
      ar: "بجانب Lac du Bourget والمنتجعات الحرارية والمدينة — عشّ مريح بمساحة ~25 m² يشعر كالمنزل.",
      bn: "Lac du Bourget, স্পা ও শহরের পাশে — ~25 m²-এর আরামদায়ক কুকুন যা বাড়ির মতো লাগে।",
      pt: "Junto ao Lac du Bourget, às termas e à cidade — um casulo de ~25 m² que parece casa.",
      ru: "У Lac du Bourget, терм и города — уютный кокон ~25 m², где чувствуешь себя как дома.",
      ur: "Lac du Bourget، سپا اور شہر کے قریب — تقریباً 25 m² کا آرام دہ کوکون جو گھر جیسا لگے۔"
    },
    'hero.cta.book': {
      fr: "Voir les disponibilités",
      en: "Check availability",
      es: "Ver disponibilidad",
      de: "Verfügbarkeit prüfen",
      zh: "查看空房",
      hi: "उपलब्धता देखें",
      ar: "تحقق من التوافر",
      bn: "উপলব্ধতা দেখুন",
      pt: "Ver disponibilidade",
      ru: "Проверить наличие",
      ur: "دستیابی دیکھیں"
    },
    'hero.cta.discover': {
      fr: "Découvrir le logement",
      en: "Discover the flat",
      es: "Descubrir el alojamiento",
      de: "Die Unterkunft entdecken",
      zh: "探索公寓",
      hi: "फ्लैट जानें",
      ar: "اكتشف الشقة",
      bn: "ফ্ল্যাটটি আবিষ্কার করুন",
      pt: "Descobrir o apartamento",
      ru: "Открыть квартиру",
      ur: "فلیٹ دریافت کریں"
    },
    'sec.logement.kicker': {
      fr: "Le logement",
      en: "The flat",
      es: "El alojamiento",
      de: "Die Unterkunft",
      zh: "公寓",
      hi: "फ्लैट",
      ar: "الشقة",
      bn: "ফ্ল্যাট",
      pt: "O apartamento",
      ru: "Квартира",
      ur: "فلیٹ"
    },
    'sec.logement.h2': {
      fr: "Un studio <span class=\"it\">entièrement rénové</span>",
      en: "A <span class=\"it\">fully renovated</span> studio",
      es: "Un estudio <span class=\"it\">completamente renovado</span>",
      de: "Ein <span class=\"it\">komplett renoviertes</span> Studio",
      zh: "一间<span class=\"it\">全面翻新</span>的工作室公寓",
      hi: "एक <span class=\"it\">पूरी तरह नवीनीकृत</span> स्टूडियो",
      ar: "استوديو <span class=\"it\">مجدَّد بالكامل</span>",
      bn: "একটি <span class=\"it\">সম্পূর্ণ সংস্কারকৃত</span> স্টুডিও",
      pt: "Um estúdio <span class=\"it\">totalmente renovado</span>",
      ru: "Студия <span class=\"it\">полностью обновлённая</span>",
      ur: "ایک <span class=\"it\">مکمل طور پر تجدید شدہ</span> اسٹوڈیو"
    },
    'sec.logement.pull': {
      fr: "25 m² en plein hypercentre d'Aix-les-Bains, refait à neuf. Lit queen size, kitchenette complète, clim réversible, et un patio privé rien qu'à vous pour le café du matin. Commerces, restaurants et gare à pied — le lac du Bourget à 5 min en voiture.",
      en: "25 m² in the heart of Aix-les-Bains, fully renovated. Queen-size bed, complete kitchenette, reversible air conditioning, and a private patio just for you for morning coffee. Shops, restaurants and station on foot — Lake Bourget 5 min by car.",
      es: "25 m² en pleno centro de Aix-les-Bains, totalmente renovado. Cama queen size, cocina completa, climatización reversible y un patio privado solo para ti. Comercios, restaurantes y estación a pie — el lago Bourget a 5 min en coche.",
      de: "25 m² mitten im Zentrum von Aix-les-Bains, komplett renoviert. Queensize-Bett, vollausgestattete Küchenzeile, reversible Klimaanlage und eine private Terrasse nur für Sie. Geschäfte, Restaurants und Bahnhof zu Fuß — Lac du Bourget 5 min mit dem Auto.",
      zh: "25 m²，位于 Aix-les-Bains 市中心，全面翻新。Queen 尺寸大床、齐全厨具区、可逆空调，以及专属私密露台，适合清晨品咖啡。商店、餐厅与车站步行即达——Lac du Bourget 驾车 5 分钟。",
      hi: "Aix-les-Bains के हृदय में 25 m², पूरी तरह नवीनीकृत। Queen आकार का बिस्तर, पूर्ण किचननेट, रिवर्सिबल एयर कंडीशनिंग, और सुबह की कॉफ़ी के लिए आपका निजी पैटियो। दुकानें, रेस्तराँ और स्टेशन पैदल — Lac du Bourget कार से 5 मिनट।",
      ar: "25 m² في قلب Aix-les-Bains، مجدَّد بالكامل. سرير بحجم Queen، مطبخ صغير كامل، تكييف عكسي، وفناء خاص لقهوة الصباح. محلات ومطاعم ومحطة سيراً على الأقدام — Lac du Bourget خلال 5 دقائق بالسيارة.",
      bn: "Aix-les-Bains-এর হৃদয়ে 25 m², সম্পূর্ণ সংস্কারকৃত। Queen সাইজের বিছানা, সম্পূর্ণ কিচেনেট, রিভার্সিবল এয়ার কন্ডিশনিং, এবং সকালের কফির জন্য আপনার ব্যক্তিগত প্যাটিও। দোকান, রেস্তোরাঁ ও স্টেশন হেঁটে — Lac du Bourget গাড়িতে ৫ মিনিট।",
      pt: "25 m² no coração de Aix-les-Bains, totalmente renovado. Cama Queen, kitchenette completa, ar condicionado reversível e um pátio privado só para si para o café da manhã. Comércios, restaurantes e estação a pé — Lac du Bourget a 5 min de carro.",
      ru: "25 m² в самом сердце Aix-les-Bains, полностью обновлённая. Кровать Queen, полноценная кухня, реверсивный кондиционер и частный патио для утреннего кофе. Магазины, рестораны и вокзал пешком — Lac du Bourget 5 мин на машине.",
      ur: "Aix-les-Bains کے دل میں 25 m²، مکمل تجدید شدہ۔ Queen سائز کا بستر، مکمل کچنٹی، ریورسیبل ایئر کنڈیشنگ، اور صبح کی کافی کے لیے آپ کا نجی پیٹیو۔ دکانیں، ریسٹورنٹ اور اسٹیشن پیدل — Lac du Bourget گاڑی سے 5 منٹ۔"
    },
    'fact.m2': {
      fr: "Hypercentre, à pied de tout",
      en: "Town centre, everything on foot",
      es: "Hipercentro, todo a pie",
      de: "Zentrum, alles zu Fuß",
      zh: "市中心，步行可达一切",
      hi: "शहर केंद्र, सब पैदल",
      ar: "وسط المدينة، كل شيء سيراً",
      bn: "শহর কেন্দ্র, সবকিছু হেঁটে",
      pt: "Centro da cidade, tudo a pé",
      ru: "Центр города, всё пешком",
      ur: "شہر کا مرکز، سب کچھ پیدل"
    },
    'fact.bed': {
      fr: "Matelas neuf, stores occultants",
      en: "New mattress, blackout blinds",
      es: "Colchón nuevo, persianas opacas",
      de: "Neue Matratze, Verdunkelungsrollos",
      zh: "全新床垫，遮光窗帘",
      hi: "नया गद्दा, ब्लैकआउट ब्लाइंड्स",
      ar: "مرتبة جديدة، ستائر معتمة",
      bn: "নতুন ম্যাট্রেস, ব্ল্যাকআউট ব্লাইন্ডস",
      pt: "Colchão novo, estores blackout",
      ru: "Новый матрас, блэкаут-шторы",
      ur: "نیا گدا، بلیک آؤٹ بلائنڈز"
    },
    'fact.lake': {
      fr: "À 5 min en voiture",
      en: "5 min by car",
      es: "A 5 min en coche",
      de: "5 Min. mit dem Auto",
      zh: "驾车 5 分钟",
      hi: "कार से 5 मिनट",
      ar: "5 دقائق بالسيارة",
      bn: "গাড়িতে ৫ মিনিট",
      pt: "5 min de carro",
      ru: "5 мин на машине",
      ur: "گاڑی سے 5 منٹ"
    },
    'fact.ac': {
      fr: "Frais l’été, chaud l’hiver",
      en: "Cool in summer, warm in winter",
      es: "Frío en verano, calor en invierno",
      de: "Kühl im Sommer, warm im Winter",
      zh: "夏凉冬暖",
      hi: "गर्मी में ठंडा, सर्दी में गर्म",
      ar: "بارد صيفاً، دافئ شتاءً",
      bn: "গ্রীষ্মে ঠান্ডা, শীতে উষ্ণ",
      pt: "Fresco no verão, quente no inverno",
      ru: "Прохладно летом, тепло зимой",
      ur: "گرمی میں ٹھنڈا، سردی میں گرم"
    },
    'fact.checkin': {
      fr: "Boîte à clés 24h/24",
      en: "Lockbox, any time",
      es: "Caja de llaves, a cualquier hora",
      de: "Schlüsselbox, jederzeit",
      zh: "钥匙盒，随时入住",
      hi: "लॉकबॉक्स, कभी भी",
      ar: "صندوق مفاتيح، في أي وقت",
      bn: "লকবক্স, যেকোনো সময়",
      pt: "Caixa de chaves, a qualquer hora",
      ru: "Ключница, в любое время",
      ur: "لاک باکس، کسی بھی وقت"
    },
    'fact.extras': {
      fr: "Terrasse avec mobilier",
      en: "Terrace with furniture",
      es: "Terraza con mobiliario",
      de: "Terrasse mit Möbeln",
      zh: "带家具的露台",
      hi: "फर्नीचर वाली टेरेस",
      ar: "تراس مع أثاث",
      bn: "আসবাবসহ টেরেস",
      pt: "Terraço com mobiliário",
      ru: "Терраса с мебелью",
      ur: "فرنیچر والا ٹیرس"
    },
    'sec.amenities.h3': {
      fr: "Équipements",
      en: "Amenities",
      es: "Equipamiento",
      de: "Ausstattung",
      zh: "设施",
      hi: "सुविधाएँ",
      ar: "المرافق",
      bn: "সুবিধাসমূহ",
      pt: "Equipamentos",
      ru: "Удобства",
      ur: "سہولیات"
    },
    'amen.ac': {
      fr: "Clim et chauffage réversibles",
      en: "Reversible air conditioning and heating",
      es: "Climatización y calefacción reversibles",
      de: "Reversible Klima- und Heizung",
      zh: "可逆空调",
      hi: "रिवर्सिबल एयर कंडीशनिंग",
      ar: "تكييف عكسي",
      bn: "রিভার্সিবল এয়ার কন্ডিশনিং",
      pt: "Ar condicionado reversível",
      ru: "Реверсивный кондиционер",
      ur: "ریورسیبل ایئر کنڈیشنگ"
    },
    'amen.wifi': {
      fr: "Wi-Fi fibre (38 Mbps)",
      en: "Fibre Wi-Fi (38 Mbps)",
      es: "WiFi fibra 38 Mbps",
      de: "Glasfaser-WLAN 38 Mbps",
      zh: "光纤 WiFi 38 Mbps",
      hi: "फ़ाइबर WiFi 38 Mbps",
      ar: "واي فاي ألياف 38 Mbps",
      bn: "ফাইবার WiFi ৩৮ Mbps",
      pt: "WiFi fibra 38 Mbps",
      ru: "Оптоволокно WiFi 38 Mbps",
      ur: "فائبر WiFi 38 Mbps"
    },
    'amen.kitchen': {
      fr: "Cuisine équipée",
      en: "Fully equipped kitchen",
      es: "Cocina equipada",
      de: "Vollausgestattete Küche",
      zh: "设备齐全的厨房",
      hi: "पूर्ण सुसज्जित रसोई",
      ar: "مطبخ مجهز بالكامل",
      bn: "সম্পূর্ণ সজ্জিত রান্নাঘর",
      pt: "Cozinha totalmente equipada",
      ru: "Полностью оборудованная кухня",
      ur: "مکمل لیس کچن"
    },
    'amen.patio': {
      fr: "Patio privé avec mobilier",
      en: "Private patio with furniture",
      es: "Patio privado con mobiliario",
      de: "Private Terrasse mit Möbeln",
      zh: "带家具的私密露台",
      hi: "फर्नीचर वाला निजी पैटियो",
      ar: "فناء خاص مع أثاث",
      bn: "আসবাবসহ ব্যক্তিগত প্যাটিও",
      pt: "Pátio privado com mobiliário",
      ru: "Частное патио с мебелью",
      ur: "فرنیچر والا نجی پیٹیو"
    },
    'amen.coffee': {
      fr: "Nespresso et cafetière à filtre, dosettes offertes",
      en: "Nespresso and filter coffee machine, free pods",
      es: "Nespresso y cafetera de filtro, cápsulas gratis",
      de: "Nespresso und Filterkaffeemaschine, Kapseln gratis",
      zh: "Nespresso 和滴滤咖啡机，胶囊免费",
      hi: "Nespresso और फ़िल्टर कॉफ़ी मशीन, कैप्सूल मुफ़्त",
      ar: "Nespresso وآلة قهوة بالفلتر، الكبسولات مجانية",
      bn: "Nespresso ও ফিল্টার কফি মেশিন, ক্যাপসুল ফ্রি",
      pt: "Nespresso e cafeteira de filtro, cápsulas oferecidas",
      ru: "Nespresso и капельная кофеварка, капсулы бесплатно",
      ur: "Nespresso اور فلٹر کافی مشین، کیپسول مفت"
    },
    'amen.fridge': {
      fr: "Réfrigérateur-congélateur",
      en: "Fridge-freezer",
      es: "Frigorífico-congelador",
      de: "Kühl-Gefrierkombination",
      zh: "冰箱 + 冷冻室",
      hi: "फ्रिज + फ्रीज़र",
      ar: "ثلاجة + فريزر",
      bn: "ফ্রিজ + ফ্রিজার",
      pt: "Frigorífico + congelador",
      ru: "Холодильник + морозилка",
      ur: "فریج + فریزر"
    },
    'amen.shower': {
      fr: "Douche",
      en: "Shower",
      es: "Ducha",
      de: "Dusche",
      zh: "淋浴间",
      hi: "शावर रूम",
      ar: "غرفة دش",
      bn: "শাওয়ার রুম",
      pt: "Casa de banho com duche",
      ru: "Душевая",
      ur: "شاور روم"
    },
    'amen.hairdryer': {
      fr: "Sèche-cheveux",
      en: "Hair dryer",
      es: "Secador de pelo",
      de: "Haartrockner",
      zh: "吹风机",
      hi: "हेयर ड्रायर",
      ar: "مجفف شعر",
      bn: "হেয়ার ড্রায়ার",
      pt: "Secador de cabelo",
      ru: "Фен",
      ur: "ہیئر ڈرائر"
    },
    'amen.checkin': {
      fr: "Arrivée autonome, 24 h/24",
      en: "Self check-in, 24/7",
      es: "Entrada autónoma, 24 h",
      de: "Selbst-Check-in, rund um die Uhr",
      zh: "自助入住（钥匙盒）",
      hi: "स्वयं चेक-इन (लॉकबॉक्स)",
      ar: "تسجيل وصول ذاتي (صندوق مفاتيح)",
      bn: "স্ব-চেক-ইন (লকবক্স)",
      pt: "Check-in autónomo (caixa de chaves)",
      ru: "Самостоятельный заезд (ключница)",
      ur: "خود چیک اِن (لاک باکس)"
    },
    'amen.pets': {
      fr: "Animaux acceptés",
      en: "Pets allowed",
      es: "Se admiten mascotas",
      de: "Haustiere erlaubt",
      zh: "可携带宠物",
      hi: "पालतू जानवर अनुमत",
      ar: "الحيوانات الأليفة مسموحة",
      bn: "পোষা প্রাণী অনুমোদিত",
      pt: "Animais de estimação permitidos",
      ru: "Можно с питомцами",
      ur: "پالتو جانوروں کی اجازت"
    },
    'amen.parking': {
      fr: "Parking collectif gratuit, juste devant",
      en: "Free shared parking right outside",
      es: "Aparcamiento comunitario gratuito, justo delante",
      de: "Kostenloser Gemeinschaftsparkplatz direkt vor dem Haus",
      zh: "门前免费公共停车位",
      hi: "ठीक सामने मुफ़्त साझा पार्किंग",
      ar: "موقف مشترك مجاني أمام المبنى مباشرة",
      bn: "ঠিক সামনে বিনামূল্যের যৌথ পার্কিং",
      pt: "Estacionamento coletivo gratuito, mesmo em frente",
      ru: "Бесплатная общая парковка прямо перед домом",
      ur: "بالکل سامنے مفت مشترکہ پارکنگ"
    },
    'amen.smoke': {
      fr: "Détecteur de fumée et de bruit",
      en: "Smoke and noise detector",
      es: "Detector de humo y de ruido",
      de: "Rauch- und Lärmmelder",
      zh: "烟雾探测器",
      hi: "स्मोक डिटेक्टर",
      ar: "كاشف دخان",
      bn: "স্মোক ডিটেক্টর",
      pt: "Detetor de fumo",
      ru: "Датчик дыма",
      ur: "دھواں اور شور کا ڈیٹیکٹر"
    },
    'amen.g.room': {
      fr: "Chambre et confort", en: "Bedroom and comfort", es: "Dormitorio y confort", de: "Schlafbereich und Komfort",
      zh: "卧室与舒适", hi: "शयनकक्ष और आराम", ar: "غرفة النوم والراحة", bn: "শোবার ঘর ও আরাম",
      pt: "Quarto e conforto", ru: "Спальня и комфорт", ur: "سونے کا کمرہ اور آرام"
    },
    'amen.g.kitchen': {
      fr: "Cuisine", en: "Kitchen", es: "Cocina", de: "Küche",
      zh: "厨房", hi: "रसोई", ar: "المطبخ", bn: "রান্নাঘর",
      pt: "Cozinha", ru: "Кухня", ur: "باورچی خانہ"
    },
    'amen.g.bath': {
      fr: "Salle d'eau", en: "Shower room", es: "Cuarto de ducha", de: "Duschbad",
      zh: "淋浴间", hi: "स्नानघर", ar: "غرفة الدش", bn: "স্নানঘর",
      pt: "Casa de banho", ru: "Душевая", ur: "باتھ روم"
    },
    'amen.g.out': {
      fr: "Extérieur et services", en: "Outdoor and services", es: "Exterior y servicios", de: "Außenbereich und Services",
      zh: "户外与服务", hi: "बाहर और सेवाएँ", ar: "الخارج والخدمات", bn: "বাইরে ও সেবা",
      pt: "Exterior e serviços", ru: "Снаружи и услуги", ur: "باہر اور خدمات"
    },
    'amen.bed': {
      fr: "Lit Queen, matelas neuf", en: "Queen bed, new mattress", es: "Cama Queen, colchón nuevo", de: "Queensize-Bett, neue Matratze",
      zh: "Queen 大床，全新床垫", hi: "Queen बिस्तर, नया गद्दा", ar: "سرير Queen، مرتبة جديدة", bn: "Queen বিছানা, নতুন ম্যাট্রেস",
      pt: "Cama Queen, colchão novo", ru: "Кровать Queen, новый матрас", ur: "Queen بستر، نیا گدا"
    },
    'amen.linen': {
      fr: "Linge de lit en coton, cintres", en: "Cotton bed linen, hangers", es: "Ropa de cama de algodón, perchas", de: "Bettwäsche aus Baumwolle, Kleiderbügel",
      zh: "棉质床品、衣架", hi: "कॉटन बिस्तर का लिनेन, हैंगर", ar: "مفارش قطن، علاقات", bn: "সুতির বিছানার চাদর, হ্যাঙ্গার",
      pt: "Roupa de cama em algodão, cabides", ru: "Хлопковое бельё, вешалки", ur: "کاٹن بیڈ لینن، ہینگرز"
    },
    'amen.blinds': {
      fr: "Stores occultants", en: "Blackout blinds", es: "Estores opacos", de: "Verdunkelungsrollos",
      zh: "遮光窗帘", hi: "ब्लैकआउट ब्लाइंड्स", ar: "ستائر معتمة", bn: "ব্ল্যাকআউট ব্লাইন্ডস",
      pt: "Estores blackout", ru: "Блэкаут-шторы", ur: "بلیک آؤٹ بلائنڈز"
    },
    'amen.screen': {
      fr: "Vidéoprojecteur grand écran, Free TV, Netflix, YouTube, Disney+ et Prime Video",
      en: "Large projector, Free TV, Netflix, YouTube, Disney+ and Prime Video",
      es: "Proyector de gran pantalla, Free TV, Netflix, YouTube, Disney+ y Prime Video",
      de: "Großbild-Beamer, Free TV, Netflix, YouTube, Disney+ und Prime Video",
      zh: "大屏投影仪，Free TV、Netflix、YouTube、Disney+ 和 Prime Video",
      hi: "बड़ी स्क्रीन प्रोजेक्टर, Free TV, Netflix, YouTube, Disney+ और Prime Video",
      ar: "جهاز عرض كبير، Free TV وNetflix وYouTube وDisney+ وPrime Video",
      bn: "বড় স্ক্রিন প্রজেক্টর, Free TV, Netflix, YouTube, Disney+ ও Prime Video",
      pt: "Projetor de grande ecrã, Free TV, Netflix, YouTube, Disney+ e Prime Video",
      ru: "Большой проектор, Free TV, Netflix, YouTube, Disney+ и Prime Video",
      ur: "بڑی اسکرین پروجیکٹر، Free TV، Netflix، YouTube، Disney+ اور Prime Video"
    },
    'amen.hob': {
      fr: "Plaques à induction (2 feux)", en: "Induction hob (2 rings)", es: "Placa de inducción (2 fuegos)", de: "Induktionskochfeld (2 Zonen)",
      zh: "电磁炉（2 个炉头）", hi: "इंडक्शन हॉब (2 बर्नर)", ar: "موقد حثي (عينان)", bn: "ইনডাকশন হব (২ বার্নার)",
      pt: "Placa de indução (2 bocas)", ru: "Индукционная плита (2 конфорки)", ur: "انڈکشن ہوب (2 برنر)"
    },
    'amen.micro': {
      fr: "Micro-ondes", en: "Microwave", es: "Microondas", de: "Mikrowelle",
      zh: "微波炉", hi: "माइक्रोवेव", ar: "ميكروويف", bn: "মাইক্রোওয়েভ",
      pt: "Micro-ondas", ru: "Микроволновка", ur: "مائیکروویو"
    },
    'amen.kettle': {
      fr: "Bouilloire", en: "Kettle", es: "Hervidor", de: "Wasserkocher",
      zh: "电热水壶", hi: "केतली", ar: "غلاية", bn: "কেটলি",
      pt: "Chaleira elétrica", ru: "Чайник", ur: "کیتلی"
    },
    'amen.dishes': {
      fr: "Vaisselle, verres et ustensiles", en: "Crockery, glasses and utensils", es: "Vajilla, vasos y utensilios", de: "Geschirr, Gläser und Utensilien",
      zh: "餐具、杯子和厨具", hi: "बर्तन, गिलास और उपकरण", ar: "أطباق وأكواب وأدوات", bn: "বাসন, গ্লাস ও সরঞ্জাম",
      pt: "Loiças, copos e utensílios", ru: "Посуда, стаканы и утварь", ur: "برتن، گلاس اور اوزار"
    },
    'amen.soap': {
      fr: "Gel douche, shampoing et savon", en: "Shower gel, shampoo and soap", es: "Gel de ducha, champú y jabón", de: "Duschgel, Shampoo und Seife",
      zh: "沐浴露、洗发水和香皂", hi: "शावर जेल, शैम्पू और साबुन", ar: "جل استحمام وشامبو وصابون", bn: "শাওয়ার জেল, শ্যাম্পু ও সাবান",
      pt: "Gel de banho, champô e sabonete", ru: "Гель для душа, шампунь и мыло", ur: "شاور جیل، شیمپو اور صابن"
    },
    'amen.laundry': {
      fr: "Laverie automatique à proximité", en: "Laundrette nearby", es: "Lavandería automática cerca", de: "Waschsalon in der Nähe",
      zh: "附近有自助洗衣店", hi: "पास में लॉन्ड्रेट", ar: "مغسلة آلية قريبة", bn: "কাছাকাছি লন্ড্রেট",
      pt: "Lavandaria automática perto", ru: "Прачечная рядом", ur: "قریب لانڈری"
    },
    'gallery.studio': {
      fr: "Le studio en images",
      en: "The studio in pictures",
      es: "El estudio en imágenes",
      de: "Das Studio in Bildern",
      zh: "工作室公寓图集",
      hi: "चित्रों में स्टूडियो",
      ar: "الاستوديو بالصور",
      bn: "ছবিতে স্টুডিও",
      pt: "O estúdio em imagens",
      ru: "Студия в фотографиях",
      ur: "تصاویر میں اسٹوڈیو"
    },
    'cap.night': {
      fr: "Le coin nuit",
      en: "Sleeping area",
      es: "Zona de noche",
      de: "Schlafbereich",
      zh: "睡眠区",
      hi: "सोने का क्षेत्र",
      ar: "منطقة النوم",
      bn: "ঘুমানোর এলাকা",
      pt: "Zona de dormir",
      ru: "Спальная зона",
      ur: "سونے کا علاقہ"
    },
    'cap.live': {
      fr: "Pièce à vivre",
      en: "Living area",
      es: "Salón",
      de: "Wohnbereich",
      zh: "起居区",
      hi: "लिविंग एरिया",
      ar: "منطقة المعيشة",
      bn: "লিভিং এরিয়া",
      pt: "Zona de estar",
      ru: "Гостиная зона",
      ur: "لِونگ ایریا"
    },
    'cap.kitchen': {
      fr: "Cuisine équipée",
      en: "Equipped kitchen",
      es: "Cocina equipada",
      de: "Ausgestattete Küche",
      zh: "设备齐全的厨房",
      hi: "सुसज्जित रसोई",
      ar: "مطبخ مجهز",
      bn: "সজ্জিত রান্নাঘর",
      pt: "Cozinha equipada",
      ru: "Оборудованная кухня",
      ur: "لیس کچن"
    },
    'cap.yard': {
      fr: "La cour",
      en: "The courtyard",
      es: "El patio",
      de: "Der Hof",
      zh: "庭院",
      hi: "आँगन",
      ar: "الفناء",
      bn: "উঠোন",
      pt: "O pátio",
      ru: "Двор",
      ur: "صحن"
    },
    'cap.cinema': {
      fr: "Espace cinéma",
      en: "Cinema corner",
      es: "Rincón de cine",
      de: "Kino-Ecke",
      zh: "家庭影院",
      hi: "सिनेमा कॉर्नर",
      ar: "ركن السينما",
      bn: "সিনেমা কর্নার",
      pt: "Cantinho de cinema",
      ru: "Кинозона",
      ur: "سنیما کارنر"
    },
    'cap.bath': {
      fr: "Salle d'eau",
      en: "Bathroom",
      es: "Baño",
      de: "Bad",
      zh: "浴室",
      hi: "बाथरूम",
      ar: "الحمام",
      bn: "বাথরুম",
      pt: "Casa de banho",
      ru: "Ванная",
      ur: "باتھ روم"
    },
    'why.h3': {
      fr: "Pourquoi réserver <span class=\"it\">en direct</span> ?",
      en: "Why book <span class=\"it\">direct</span>?",
      es: "¿Por qué reservar <span class=\"it\">en directo</span>?",
      de: "Warum <span class=\"it\">direkt</span> buchen?",
      zh: "为何<span class=\"it\">直接</span>预订？",
      hi: "<span class=\"it\">सीधे</span> बुक क्यों करें?",
      ar: "لماذا الحجز <span class=\"it\">مباشرة</span>؟",
      bn: "কেন <span class=\"it\">সরাসরি</span> বুক করবেন?",
      pt: "Porquê reservar <span class=\"it\">direto</span>?",
      ru: "Почему бронировать <span class=\"it\">напрямую</span>?",
      ur: "<span class=\"it\">براہِ راست</span> بک کیوں کریں؟"
    },
    'why.p': {
      fr: "En réservant ici, vous payez moins qu’une plateforme — et chaque nuit compte pour votre fidélité : débloquez une réduction sur un prochain séjour.",
      en: "Book here and pay less than on a platform — every night builds your loyalty: unlock a discount on a future stay.",
      es: "Al reservar aquí pagas menos que en una plataforma — y cada noche cuenta para tu fidelidad: desbloquea un descuento en una próxima estancia.",
      de: "Hier buchst du günstiger als über eine Plattform — jede Nacht zählt für deine Treue: hol dir einen Rabatt für den nächsten Aufenthalt.",
      zh: "在此预订比平台更省，且每晚累计忠诚积分，解锁下次住宿折扣。",
      hi: "यहाँ बुक करें और प्लेटफ़ॉर्म से सस्ता पाएँ — हर रात आपकी वफ़ादारी में जुड़ती है: अगले प्रवास पर छूट अनलॉक करें।",
      ar: "احجز هنا وادفع أقل من المنصة — كل ليلة تُحسب لولائك: افتح خصمًا على إقامة قادمة.",
      bn: "এখানে বুক করুন, প্ল্যাটফর্মের চেয়ে কম খরচ — প্রতি রাত আনুগতিকতায় যোগ হয়: পরের থাকায় ছাড় আনলক করুন।",
      pt: "Reserve aqui e pague menos do que numa plataforma — cada noite conta para a fidelidade: desbloqueie um desconto na próxima estadia.",
      ru: "Бронируйте здесь дешевле, чем на платформе — каждая ночь копит лояльность: откройте скидку на следующий визит.",
      ur: "یہاں بک کریں اور پلیٹ فارم سے سستا پائیں — ہر رات وفاداری میں شمار ہوتی ہے: اگلے قیام پر رعایت کھولیں۔"
    },
    'why.fees': {
      fr: "frais de plateforme",
      en: "platform fees",
      es: "comisiones de plataforma",
      de: "Plattformgebühren",
      zh: "平台费用",
      hi: "प्लेटफ़ॉर्म शुल्क",
      ar: "رسوم المنصة",
      bn: "প্ল্যাটফর্ম ফি",
      pt: "taxas de plataforma",
      ru: "комиссии платформы",
      ur: "پلیٹ فارم فیس"
    },
    'why.direct': {
      fr: "avec l'hôte",
      en: "with the host",
      es: "con el anfitrión",
      de: "mit dem Gastgeber",
      zh: "与房东",
      hi: "मेज़बान के साथ",
      ar: "مع المضيف",
      bn: "হোস্টের সাথে",
      pt: "com o anfitrião",
      ru: "с хозяином",
      ur: "میزبان کے ساتھ"
    },
    'why.flex': {
      fr: "sur mesure",
      en: "tailored",
      es: "a medida",
      de: "maßgeschneidert",
      zh: "量身定制",
      hi: "अनुकूलित",
      ar: "مخصّص",
      bn: "মাপসই",
      pt: "à medida",
      ru: "индивидуально",
      ur: "حسبِ ضرورت"
    },
    'why.direct.label': {
      fr: "Direct",
      en: "Direct",
      es: "Directo",
      de: "Direkt",
      zh: "直接",
      hi: "सीधा",
      ar: "مباشر",
      bn: "সরাসরি",
      pt: "Direto",
      ru: "Напрямую",
      ur: "براہِ راست"
    },
    'why.flex.label': {
      fr: "Flexible",
      en: "Flexible",
      es: "Flexible",
      de: "Flexibel",
      zh: "灵活",
      hi: "लचीला",
      ar: "مرن",
      bn: "নমনীয়",
      pt: "Flexível",
      ru: "Гибко",
      ur: "لچکدار"
    },
    'why.loyalty.label': {
      fr: "Fidélité",
      en: "Loyalty",
      es: "Fidelidad",
      de: "Treue",
      zh: "忠诚",
      hi: "वफ़ादारी",
      ar: "ولاء",
      bn: "আনুগতিকতা",
      pt: "Fidelidade",
      ru: "Лояльность",
      ur: "وفاداری"
    },
    'why.loyalty': {
      fr: "−10 % offerts après vos nuits en direct",
      en: "−10% unlocked after your direct nights",
      es: "−10 % tras tus noches en directo",
      de: "−10 % nach deinen Direktnächten",
      zh: "直接入住晚数累计后享 −10%",
      hi: "सीधी रातों के बाद −10% अनलॉक",
      ar: "−10٪ بعد لياليك المباشرة",
      bn: "সরাসরি রাতের পর −১০% আনলক",
      pt: "−10 % após as suas noites diretas",
      ru: "−10 % после ночей при прямом бронировании",
      ur: "براہِ راست راتوں کے بعد −۱۰٪"
    },
    'why.loyalty.cta': {
      fr: "Voir mon espace fidélité →",
      en: "Open my loyalty space →",
      es: "Ver mi espacio de fidelidad →",
      de: "Zum Treuebereich →",
      zh: "查看我的忠诚空间 →",
      hi: "मेरा वफ़ादारी स्पेस देखें →",
      ar: "مساحة الولاء →",
      bn: "আমার আনুগতিকতা স্পেস →",
      pt: "Ver o meu espaço de fidelidade →",
      ru: "Моя программа лояльности →",
      ur: "میرا وفاداری اسپیس →"
    },
    'sec.aix.kicker': {
      fr: "Aux alentours",
      en: "Nearby",
      es: "Alrededores",
      de: "In der Nähe",
      zh: "周边",
      hi: "आस-पास",
      ar: "بالقرب",
      bn: "কাছাকাছি",
      pt: "Nas proximidades",
      ru: "Рядом",
      ur: "قریب"
    },
    'sec.aix.h2': {
      fr: "Aix-les-Bains, <span class=\"it\">à vivre</span>",
      en: "Aix-les-Bains, <span class=\"it\">to experience</span>",
      es: "Aix-les-Bains, <span class=\"it\">para vivir</span>",
      de: "Aix-les-Bains, <span class=\"it\">erleben</span>",
      zh: "Aix-les-Bains，<span class=\"it\">值得体验</span>",
      hi: "Aix-les-Bains, <span class=\"it\">अनुभव करने योग्य</span>",
      ar: "Aix-les-Bains، <span class=\"it\">لتُعاش</span>",
      bn: "Aix-les-Bains, <span class=\"it\">অনুভব করার মতো</span>",
      pt: "Aix-les-Bains, <span class=\"it\">para viver</span>",
      ru: "Aix-les-Bains, <span class=\"it\">чтобы прожить</span>",
      ur: "Aix-les-Bains، <span class=\"it\">تجربہ کرنے کے لیے</span>"
    },
    'sec.aix.lede': {
      fr: "Lac du Bourget, abbaye d’Hautecombe, thermes et montagnes — le meilleur d’Aix à portée de main.",
      en: "Lake Bourget, Hautecombe Abbey, spas and mountains — the best of Aix within easy reach.",
      es: "Lago del Bourget, abadía de Hautecombe, termas y montañas: lo mejor de Aix al alcance.",
      de: "Lac du Bourget, Abtei Hautecombe, Thermen und Berge — das Beste von Aix in Reichweite.",
      zh: "Lac du Bourget、Hautecombe 修道院、温泉与群山——艾克斯精华近在咫尺。",
      hi: "Lac du Bourget, Hautecombe ऐबी, स्पा और पहाड़ — ऐक्स का सर्वश्रेष्ठ आसानी से पहुँच में।",
      ar: "Lac du Bourget ودير Hautecombe والمنتجعات الحرارية والجبال — أفضل ما في إكس في متناول اليد.",
      bn: "Lac du Bourget, Hautecombe অ্যাবি, স্পা ও পাহাড় — এইক্সের সেরা সহজেই পৌঁছানোর মধ্যে।",
      pt: "Lac du Bourget, abadia de Hautecombe, termas e montanhas — o melhor de Aix ao alcance.",
      ru: "Lac du Bourget, аббатство Hautecombe, термы и горы — лучшее Экса рядом.",
      ur: "Lac du Bourget، Hautecombe ایبی، سپا اور پہاڑ — ایکس کا بہترین قریب۔"
    },
    'cap.jardins': {
      fr: "Jardins fleuris",
      en: "Flower gardens",
      es: "Jardines en flor",
      de: "Blumenparks",
      zh: "花团锦簇的花园",
      hi: "फूलों के बगीचे",
      ar: "حدائق مزهرة",
      bn: "ফুলের বাগান",
      pt: "Jardins floridos",
      ru: "Цветущие сады",
      ur: "پھولوں کے باغات"
    },
    'cap.hautecombe': {
      fr: "Abbaye d’Hautecombe",
      en: "Hautecombe Abbey",
      es: "Abadía de Hautecombe",
      de: "Abtei Hautecombe",
      zh: "Hautecombe 修道院",
      hi: "Hautecombe ऐबी",
      ar: "دير Hautecombe",
      bn: "Hautecombe অ্যাবি",
      pt: "Abadia de Hautecombe",
      ru: "Аббатство Hautecombe",
      ur: "Hautecombe ایبی"
    },
    'cap.casino': {
      fr: "Casino Grand Cercle",
      en: "Grand Cercle Casino",
      es: "Casino Grand Cercle",
      de: "Casino Grand Cercle",
      zh: "Casino Grand Cercle",
      hi: "Casino Grand Cercle",
      ar: "Casino Grand Cercle",
      bn: "Casino Grand Cercle",
      pt: "Casino Grand Cercle",
      ru: "Casino Grand Cercle",
      ur: "Casino Grand Cercle"
    },
    'cap.mountains': {
      fr: "Les montagnes en hiver",
      en: "The mountains in winter",
      es: "Las montañas en invierno",
      de: "Die Berge im Winter",
      zh: "冬日群山",
      hi: "सर्दियों में पहाड़",
      ar: "الجبال في الشتاء",
      bn: "শীতে পাহাড়",
      pt: "As montanhas no inverno",
      ru: "Горы зимой",
      ur: "سردیوں میں پہاڑ"
    },
    'sec.avis.kicker': {
      fr: "Avis des voyageurs",
      en: "Guest reviews",
      es: "Opiniones de viajeros",
      de: "Gästebewertungen",
      zh: "住客评价",
      hi: "अतिथि समीक्षाएँ",
      ar: "آراء الضيوف",
      bn: "অতিথি রিভিউ",
      pt: "Avaliações dos hóspedes",
      ru: "Отзывы гостей",
      ur: "مہمانوں کے جائزے"
    },
    'sec.avis.h2': {
      fr: "Ils ont <span class=\"it\">adoré</span>",
      en: "They <span class=\"it\">loved</span> it",
      es: "Les ha <span class=\"it\">encantado</span>",
      de: "Sie haben es <span class=\"it\">geliebt</span>",
      zh: "他们<span class=\"it\">爱上了</span>这里",
      hi: "उन्होंने इसे <span class=\"it\">पसंद</span> किया",
      ar: "لقد <span class=\"it\">أحبّوه</span>",
      bn: "তারা এটিকে <span class=\"it\">ভালোবেসেছে</span>",
      pt: "Eles <span class=\"it\">adoraram</span>",
      ru: "Им это <span class=\"it\">понравилось</span>",
      ur: "انہوں نے اسے <span class=\"it\">پسند</span> کیا"
    },
    'sec.avis.summary': {
      fr: "5 avis vérifiés",
      en: "5 verified reviews",
      es: "5 reseñas verificadas",
      de: "5 verifizierte Bewertungen",
      zh: "5 条已验证评价",
      hi: "5 सत्यापित समीक्षाएँ",
      ar: "5 آراء موثّقة",
      bn: "৫টি যাচাইকৃত রিভিউ",
      pt: "5 avaliações verificadas",
      ru: "5 проверенных отзывов",
      ur: "5 تصدیق شدہ جائزے"
    },
    'sec.avis.google': {
      fr: "Laisser un avis Google",
      en: "Leave a Google review",
      es: "Dejar una reseña en Google",
      de: "Google-Bewertung hinterlassen",
      zh: "留下 Google 评价",
      hi: "Google समीक्षा दें",
      ar: "اترك تقييماً على Google",
      bn: "Google রিভিউ দিন",
      pt: "Deixar uma avaliação no Google",
      ru: "Оставить отзыв в Google",
      ur: "Google جائزہ دیں"
    },
    'sec.avis.prev': {
      fr: "Avis précédent",
      en: "Previous review",
      es: "Reseña anterior",
      de: "Vorherige Bewertung",
      zh: "上一条评价",
      hi: "पिछली समीक्षा",
      ar: "الرأي السابق",
      bn: "পূর্ববর্তী রিভিউ",
      pt: "Avaliação anterior",
      ru: "Предыдущий отзыв",
      ur: "پچھلا جائزہ"
    },
    'sec.avis.next': {
      fr: "Avis suivant",
      en: "Next review",
      es: "Reseña siguiente",
      de: "Nächste Bewertung",
      zh: "下一条评价",
      hi: "अगली समीक्षा",
      ar: "الرأي التالي",
      bn: "পরবর্তী রিভিউ",
      pt: "Avaliação seguinte",
      ru: "Следующий отзыв",
      ur: "اگلا جائزہ"
    },
    'sec.avis.carousel': {
      fr: "Avis des voyageurs",
      en: "Guest reviews",
      es: "Opiniones de viajeros",
      de: "Gästebewertungen",
      zh: "住客评价",
      hi: "अतिथि समीक्षाएँ",
      ar: "آراء الضيوف",
      bn: "অতিথি রিভিউ",
      pt: "Avaliações dos hóspedes",
      ru: "Отзывы гостей",
      ur: "مہمانوں کے جائزے"
    },
    'sec.book.kicker': {
      fr: "Disponibilités & réservation",
      en: "Availability & booking",
      es: "Disponibilidad y reserva",
      de: "Verfügbarkeit & Buchung",
      zh: "空房与预订",
      hi: "उपलब्धता और बुकिंग",
      ar: "التوافر والحجز",
      bn: "উপলব্ধতা ও বুকিং",
      pt: "Disponibilidade e reserva",
      ru: "Наличие и бронирование",
      ur: "دستیابی اور بکنگ"
    },
    'sec.book.h2': {
      fr: "Choisissez vos <span class=\"it\">dates</span>",
      en: "Choose your <span class=\"it\">dates</span>",
      es: "Elige tus <span class=\"it\">fechas</span>",
      de: "Wähle deine <span class=\"it\">Daten</span>",
      zh: "选择您的<span class=\"it\">日期</span>",
      hi: "अपनी <span class=\"it\">तिथियाँ</span> चुनें",
      ar: "اختر <span class=\"it\">تواريخك</span>",
      bn: "আপনার <span class=\"it\">তারিখ</span> বেছে নিন",
      pt: "Escolha as suas <span class=\"it\">datas</span>",
      ru: "Выберите свои <span class=\"it\">даты</span>",
      ur: "اپنی <span class=\"it\">تاریخیں</span> منتخب کریں"
    },
    'sec.book.lede': {
      fr: "Réservation en direct, sans frais de plateforme — cumulez des points fidélité pour une réduction sur votre prochain séjour.",
      en: "Book direct, no platform fees — earn loyalty points for a discount on your next stay.",
      es: "Reserva directa, sin comisiones — acumula puntos de fidelidad para un descuento en tu próxima estancia.",
      de: "Direktbuchung ohne Plattformgebühren — sammle Treuepunkte für einen Rabatt beim nächsten Aufenthalt.",
      zh: "直接预订，无平台费——累积忠诚积分，下次住宿享折扣。",
      hi: "सीधी बुकिंग, कोई प्लेटफ़ॉर्म शुल्क नहीं — अगले प्रवास पर छूट के लिए पॉइंट कमाएँ।",
      ar: "احجز مباشرة بدون رسوم منصة — اجمع نقاط الولاء لخصم على إقامتك القادمة.",
      bn: "সরাসরি বুকিং, প্ল্যাটফর্ম ফি নেই — পরের থাকায় ছাড়ের জন্য পয়েন্ট জমান।",
      pt: "Reserve direto, sem taxas — acumule pontos de fidelidade para um desconto na próxima estadia.",
      ru: "Бронируйте напрямую без комиссий — копите баллы лояльности для скидки на следующий визит.",
      ur: "براہِ راست بک، کوئی پلیٹ فارم فیس نہیں — اگلے قیام کی رعایت کے لیے پوائنٹس کمائیں۔"
    },
    'sec.book.fallback': {
      fr: "Chargement du calendrier de réservation…<br><small>Si rien ne s'affiche, vérifiez votre connexion ou réessayez.</small>",
      en: "Loading the booking calendar…<br><small>If nothing appears, check your connection or try again.</small>",
      es: "Cargando el calendario de reservas…<br><small>Si no aparece nada, comprueba tu conexión o inténtalo de nuevo.</small>",
      de: "Buchungskalender wird geladen…<br><small>Wenn nichts erscheint, prüfe deine Verbindung oder versuche es erneut.</small>",
      zh: "正在加载预订日历…<br><small>若无显示，请检查网络连接或重试。</small>",
      hi: "बुकिंग कैलेंडर लोड हो रहा है…<br><small>यदि कुछ न दिखे, कनेक्शन जाँचें या पुनः प्रयास करें।</small>",
      ar: "جاري تحميل تقويم الحجز…<br><small>إن لم يظهر شيء، تحقق من الاتصال أو أعد المحاولة.</small>",
      bn: "বুকিং ক্যালেন্ডার লোড হচ্ছে…<br><small>কিছু না দেখালে সংযোগ পরীক্ষা করুন বা আবার চেষ্টা করুন।</small>",
      pt: "A carregar o calendário de reservas…<br><small>Se nada aparecer, verifique a ligação ou tente novamente.</small>",
      ru: "Загрузка календаря бронирования…<br><small>Если ничего не появляется, проверьте соединение или попробуйте снова.</small>",
      ur: "بکنگ کیلنڈر لوڈ ہو رہا ہے…<br><small>اگر کچھ نظر نہ آئے تو کنکشن چیک کریں یا دوبارہ کوشش کریں۔</small>"
    },
    'sec.book.fine': {
      fr: "Paiement sécurisé par Stripe · confirmation immédiate · taxe de séjour en supplément.",
      en: "Secure payment via Stripe · instant confirmation · tourist tax extra.",
      es: "Pago seguro con Stripe · confirmación inmediata · tasa turística aparte.",
      de: "Sichere Zahlung über Stripe · sofortige Bestätigung · Kurtaxe extra.",
      zh: "通过 Stripe 安全支付 · 即时确认 · 旅游税另计。",
      hi: "Stripe के माध्यम से सुरक्षित भुगतान · तत्काल पुष्टि · पर्यटक कर अतिरिक्त।",
      ar: "دفع آمن عبر Stripe · تأكيد فوري · ضريبة سياحية إضافية.",
      bn: "Stripe দিয়ে নিরাপদ পেমেন্ট · তাৎক্ষণিক নিশ্চিতকরণ · পর্যটক কর অতিরিক্ত।",
      pt: "Pagamento seguro via Stripe · confirmação imediata · taxa turística extra.",
      ru: "Безопасная оплата через Stripe · мгновенное подтверждение · туристический налог отдельно.",
      ur: "Stripe کے ذریعے محفوظ ادائیگی · فوری تصدیق · سیاحتی ٹیکس الگ۔"
    },
    'sec.book.airbnb': {
      fr: "Vous préférez passer par Airbnb&nbsp;? <a href=\"https://www.airbnb.fr/h/labonneaventure\" target=\"_blank\" rel=\"noopener\">Voir l’annonce</a>",
      en: "Prefer Airbnb&nbsp;? <a href=\"https://www.airbnb.fr/h/labonneaventure\" target=\"_blank\" rel=\"noopener\">View the listing</a>",
      es: "¿Prefieres Airbnb&nbsp;? <a href=\"https://www.airbnb.fr/h/labonneaventure\" target=\"_blank\" rel=\"noopener\">Ver el anuncio</a>",
      de: "Lieber über Airbnb&nbsp;? <a href=\"https://www.airbnb.fr/h/labonneaventure\" target=\"_blank\" rel=\"noopener\">Zur Anzeige</a>",
      zh: "更喜欢 Airbnb&nbsp;？ <a href=\"https://www.airbnb.fr/h/labonneaventure\" target=\"_blank\" rel=\"noopener\">查看房源</a>",
      hi: "Airbnb&nbsp;? पसंद है <a href=\"https://www.airbnb.fr/h/labonneaventure\" target=\"_blank\" rel=\"noopener\">लिस्टिंग देखें</a>",
      ar: "تفضل Airbnb&nbsp;؟ <a href=\"https://www.airbnb.fr/h/labonneaventure\" target=\"_blank\" rel=\"noopener\">عرض الإعلان</a>",
      bn: "Airbnb&nbsp;? পছন্দ <a href=\"https://www.airbnb.fr/h/labonneaventure\" target=\"_blank\" rel=\"noopener\">লিস্টিং দেখুন</a>",
      pt: "Prefere Airbnb&nbsp;? <a href=\"https://www.airbnb.fr/h/labonneaventure\" target=\"_blank\" rel=\"noopener\">Ver o anúncio</a>",
      ru: "Предпочитаете Airbnb&nbsp;? <a href=\"https://www.airbnb.fr/h/labonneaventure\" target=\"_blank\" rel=\"noopener\">Смотреть объявление</a>",
      ur: "Airbnb&nbsp;؟ پسند ہے <a href=\"https://www.airbnb.fr/h/labonneaventure\" target=\"_blank\" rel=\"noopener\">فہرست دیکھیں</a>"
    },
    'sec.book.instagram': {
      fr: "Suivez-nous sur Instagram", en: "Follow us on Instagram", es: "Síguenos en Instagram", de: "Folge uns auf Instagram",
      zh: "在 Instagram 上关注我们", hi: "Instagram पर हमें फ़ॉलो करें", ar: "تابعونا على Instagram", bn: "Instagram-এ আমাদের ফলো করুন",
      pt: "Siga-nos no Instagram", ru: "Подписывайтесь на нас в Instagram", ur: "Instagram پر ہمیں فالو کریں"
    },
    'sec.book.whatsapp': {
      fr: "Une question ? Écrivez-moi sur WhatsApp",
      en: "A question? Message me on WhatsApp",
      es: "¿Una pregunta? Escríbeme por WhatsApp",
      de: "Eine Frage? Schreib mir auf WhatsApp",
      zh: "有问题？通过 WhatsApp 联系我",
      hi: "कोई प्रश्न? WhatsApp पर संदेश भेजें",
      ar: "سؤال؟ راسلني على WhatsApp",
      bn: "প্রশ্ন আছে? WhatsApp-এ মেসেজ করুন",
      pt: "Uma pergunta? Envie-me mensagem no WhatsApp",
      ru: "Вопрос? Напишите мне в WhatsApp",
      ur: "سوال؟ WhatsApp پر پیغام بھیجیں"
    },
    'footer.credit': {
      fr: "La Bonne Aventure · Aix-les-Bains ·",
      en: "La Bonne Aventure · Aix-les-Bains ·",
      es: "La Bonne Aventure · Aix-les-Bains ·",
      de: "La Bonne Aventure · Aix-les-Bains ·",
      zh: "La Bonne Aventure · Aix-les-Bains ·",
      hi: "La Bonne Aventure · Aix-les-Bains ·",
      ar: "La Bonne Aventure · Aix-les-Bains ·",
      bn: "La Bonne Aventure · Aix-les-Bains ·",
      pt: "La Bonne Aventure · Aix-les-Bains ·",
      ru: "La Bonne Aventure · Aix-les-Bains ·",
      ur: "La Bonne Aventure · Aix-les-Bains ·"
    },
    'extras.kicker': {
      fr: "Petits plus",
      en: "Little extras",
      es: "Pequeños extras",
      de: "Kleine Extras",
      zh: "小额加项",
      hi: "छोटे अतिरिक्त",
      ar: "إضافات صغيرة",
      bn: "ছোটো অতিরিক্ত",
      pt: "Pequenos extras",
      ru: "Маленькие дополнения",
      ur: "چھوٹی اضافی چیزیں"
    },
    'extras.h2': {
      fr: "Vos <span class=\"it\">extras</span>",
      en: "Your <span class=\"it\">extras</span>",
      es: "Tus <span class=\"it\">extras</span>",
      de: "Deine <span class=\"it\">Extras</span>",
      zh: "您的<span class=\"it\">加项服务</span>",
      hi: "आपके <span class=\"it\">एक्स्ट्रा</span>",
      ar: "الـ<span class=\"it\">إضافات</span> الخاصة بك",
      bn: "আপনার <span class=\"it\">এক্সট্রা</span>",
      pt: "Os seus <span class=\"it\">extras</span>",
      ru: "Ваши <span class=\"it\">дополнения</span>",
      ur: "آپ کے <span class=\"it\">ایکسٹراز</span>"
    },
    'extras.lede': {
      fr: "Prolongez le plaisir : réservez et payez vos options en ligne, en quelques secondes.",
      en: "Extend the pleasure: book and pay for your options online in seconds.",
      es: "Prolonga el placer: reserva y paga tus opciones en línea en unos segundos.",
      de: "Verlängere den Genuss: buche und bezahle deine Optionen online in Sekunden.",
      zh: "延长愉悦：在线预订并支付您的选项，几秒即可完成。",
      hi: "आनंद बढ़ाएँ: सेकंडों में ऑनलाइन विकल्प बुक और भुगतान करें।",
      ar: "مدّد المتعة: احجز وادفع خياراتك عبر الإنترنت في ثوانٍ.",
      bn: "আনন্দ বাড়ান: সেকেন্ডে অনলাইনে অপশন বুক ও পেমেন্ট করুন।",
      pt: "Prolongue o prazer: reserve e pague as suas opções online em segundos.",
      ru: "Продлите удовольствие: бронируйте и оплачивайте опции онлайн за секунды.",
      ur: "خوشی بڑھائیں: سیکنڈوں میں آن لائن آپشنز بک اور ادائیگی کریں۔"
    },
    'extras.loading': {
      fr: "Chargement des extras…",
      en: "Loading extras…",
      es: "Cargando extras…",
      de: "Extras werden geladen…",
      zh: "正在加载加项…",
      hi: "एक्स्ट्रा लोड हो रहे हैं…",
      ar: "جاري تحميل الإضافات…",
      bn: "এক্সট্রা লোড হচ্ছে…",
      pt: "A carregar extras…",
      ru: "Загрузка дополнений…",
      ur: "ایکسٹراز لوڈ ہو رہے ہیں…"
    },
    'extras.how': {
      fr: "<b>Comment ça marche ?</b> Choisissez votre extra et réglez en ligne — paiement sécurisé par Stripe. Votre confirmation vous est envoyée par email dans la foulée. La disponibilité des arrivées anticipées et départs tardifs est vérifiée <b>automatiquement</b> selon la date.",
      en: "<b>How does it work?</b> Choose your extra and pay online — secure Stripe payment. Confirmation is emailed right away. Early check-in and late check-out availability is checked <b>automatically</b> for your date.",
      es: "<b>¿Cómo funciona?</b> Elige tu extra y paga en línea — pago seguro con Stripe. La confirmación se envía por email de inmediato. La disponibilidad de llegadas anticipadas y salidas tardías se verifica <b>automáticamente</b> según la fecha.",
      de: "<b>Wie funktioniert’s?</b> Wähle dein Extra und zahle online — sichere Stripe-Zahlung. Die Bestätigung kommt sofort per E-Mail. Die Verfügbarkeit von frühem Check-in und spätem Check-out wird <b>automatisch</b> für dein Datum geprüft.",
      zh: "<b>如何运作？</b>选择您的加项并在线支付——Stripe 安全付款。确认邮件将立即发送。提前入住与延迟退房的可用性会按您的日期<b>自动</b>核验。",
      hi: "<b>यह कैसे काम करता है?</b> अपना एक्स्ट्रा चुनें और ऑनलाइन भुगतान करें — सुरक्षित Stripe भुगतान। पुष्टि तुरंत ईमेल होती है। अर्ली चेक-इन और लेट चेक-आउट उपलब्धता आपकी तिथि के लिए <b>स्वचालित रूप से</b> जाँची जाती है।",
      ar: "<b>كيف يعمل؟</b> اختر إضافتك وادفع عبر الإنترنت — دفع آمن عبر Stripe. يُرسل التأكيد فوراً بالبريد. تُتحقق من توافر الوصول المبكر والمغادرة المتأخرة <b>تلقائياً</b> لتاريخك.",
      bn: "<b>এটি কীভাবে কাজ করে?</b> আপনার এক্সট্রা বেছে নিন এবং অনলাইনে পেমেন্ট করুন — নিরাপদ Stripe পেমেন্ট। নিশ্চিতকরণ সাথে সাথে ইমেইল হয়। আর্লি চেক-ইন ও লেট চেক-আউট উপলব্ধতা আপনার তারিখের জন্য <b>স্বয়ংক্রিয়ভাবে</b> যাচাই হয়।",
      pt: "<b>Como funciona?</b> Escolha o seu extra e pague online — pagamento seguro Stripe. A confirmação é enviada de imediato por email. A disponibilidade de check-in antecipado e check-out tardio é verificada <b>automaticamente</b> para a sua data.",
      ru: "<b>Как это работает?</b> Выберите дополнение и оплатите онлайн — безопасная оплата Stripe. Подтверждение сразу приходит на email. Доступность раннего заезда и позднего выезда проверяется <b>автоматически</b> по вашей дате.",
      ur: "<b>یہ کیسے کام کرتا ہے؟</b> اپنا ایکسٹرا منتخب کریں اور آن لائن ادائیگی کریں — محفوظ Stripe ادائیگی۔ تصدیق فوراً ای میل ہوتی ہے۔ ارلی چیک اِن اور لیٹ چیک آؤٹ دستیابی آپ کی تاریخ کے لیے <b>خودکار طور پر</b> چیک ہوتی ہے۔"
    },
    'acct.kicker': {
      fr: "Espace voyageur",
      en: "Guest area",
      es: "Espacio viajero",
      de: "Gästebereich",
      zh: "住客专区",
      hi: "अतिथि क्षेत्र",
      ar: "مساحة الضيف",
      bn: "অতিথি এলাকা",
      pt: "Área do hóspede",
      ru: "Зона гостя",
      ur: "مہمان کا علاقہ"
    },
    'acct.h2': {
      fr: "Vos réservations & <span class=\"it\">votre fidélité</span>",
      en: "Your bookings & <span class=\"it\">loyalty</span>",
      es: "Tus reservas y <span class=\"it\">fidelidad</span>",
      de: "Deine Buchungen & <span class=\"it\">Treue</span>",
      zh: "您的预订与<span class=\"it\">忠诚计划</span>",
      hi: "आपकी बुकिंग और <span class=\"it\">लॉयल्टी</span>",
      ar: "حجوزاتك و<span class=\"it\">الولاء</span>",
      bn: "আপনার বুকিং ও <span class=\"it\">লয়্যালটি</span>",
      pt: "As suas reservas e <span class=\"it\">fidelidade</span>",
      ru: "Ваши бронирования и <span class=\"it\">лояльность</span>",
      ur: "آپ کی بکنگز اور <span class=\"it\">وفاداری</span>"
    },
    'acct.lede': {
      fr: "Retrouvez vos séjours et vos points fidélité avec l'email utilisé à la réservation.",
      en: "Find your stays and loyalty points with the email used at booking.",
      es: "Consulta tus estancias y puntos de fidelidad con el email usado al reservar.",
      de: "Finde deine Aufenthalte und Treuepunkte mit der E-Mail aus der Buchung.",
      zh: "使用预订时的邮箱，查找您的住宿与忠诚积分。",
      hi: "बुकिंग पर उपयोग किए ईमेल से अपने प्रवास और लॉयल्टी पॉइंट खोजें।",
      ar: "اعثر على إقاماتك ونقاط الولاء بالبريد المستخدم عند الحجز.",
      bn: "বুকিংয়ে ব্যবহৃত ইমেইল দিয়ে আপনার থাকার অভিজ্ঞতা ও লয়্যালটি পয়েন্ট খুঁজুন।",
      pt: "Encontre as suas estadias e pontos de fidelidade com o email usado na reserva.",
      ru: "Найдите свои пребывания и баллы лояльности по email, указанному при бронировании.",
      ur: "بکنگ پر استعمال شدہ ای میل سے اپنے قیام اور وفاداری پوائنٹس تلاش کریں۔"
    },
    'acct.email': {
      fr: "Votre email",
      en: "Your email",
      es: "Tu email",
      de: "Deine E-Mail",
      zh: "您的邮箱",
      hi: "आपका ईमेल",
      ar: "بريدك الإلكتروني",
      bn: "আপনার ইমেইল",
      pt: "O seu email",
      ru: "Ваш email",
      ur: "آپ کا ای میل"
    },
    'acct.login': {
      fr: "Recevoir mon lien de connexion",
      en: "Send me a login link",
      es: "Recibir mi enlace de acceso",
      de: "Login-Link senden",
      zh: "发送登录链接",
      hi: "मुझे लॉगिन लिंक भेजें",
      ar: "أرسل لي رابط تسجيل الدخول",
      bn: "আমাকে লগইন লিংক পাঠান",
      pt: "Enviar-me um link de acesso",
      ru: "Прислать ссылку для входа",
      ur: "مجھے لاگ اِن لنک بھیجیں"
    },
    'acct.hint': {
      fr: "Aucun mot de passe : vous recevrez un lien de connexion à usage unique par email, valable 15 minutes.",
      en: "No password: you’ll get a one-time login link by email, valid for 15 minutes.",
      es: "Sin contraseña: recibirás un enlace de acceso de un solo uso por email, válido 15 minutos.",
      de: "Kein Passwort: du erhältst einen einmaligen Login-Link per E-Mail, 15 Minuten gültig.",
      zh: "无需密码：您将收到一次性登录链接邮件，有效期 15 分钟。",
      hi: "कोई पासवर्ड नहीं: आपको ईमेल पर एक बार उपयोग वाला लॉगिन लिंक मिलेगा, 15 मिनट वैध।",
      ar: "بدون كلمة مرور: ستحصل على رابط دخول لمرة واحدة بالبريد، صالح 15 دقيقة.",
      bn: "কোনো পাসওয়ার্ড নেই: আপনি ইমেইলে একবার-ব্যবহারযোগ্য লগইন লিংক পাবেন, ১৫ মিনিট বৈধ।",
      pt: "Sem palavra-passe: receberá um link de acesso de utilização única por email, válido durante 15 minutos.",
      ru: "Без пароля: вы получите одноразовую ссылку для входа по email, действительную 15 минут.",
      ur: "کوئی پاس ورڈ نہیں: آپ کو ای میل پر ایک بار استعمال ہونے والا لاگ اِن لنک ملے گا، 15 منٹ تک درست۔"
    },
    'acct.hello': {
      fr: "Bonjour,",
      en: "Hello,",
      es: "Hola,",
      de: "Hallo,",
      zh: "您好，",
      hi: "नमस्ते,",
      ar: "مرحباً،",
      bn: "হ্যালো,",
      pt: "Olá,",
      ru: "Здравствуйте,",
      ur: "ہیلو،"
    },
    'acct.logout': {
      fr: "Se déconnecter",
      en: "Log out",
      es: "Cerrar sesión",
      de: "Abmelden",
      zh: "退出登录",
      hi: "लॉग आउट",
      ar: "تسجيل الخروج",
      bn: "লগ আউট",
      pt: "Terminar sessão",
      ru: "Выйти",
      ur: "لاگ آؤٹ"
    },
    'acct.loyalty': {
      fr: "Programme fidélité",
      en: "Loyalty programme",
      es: "Programa de fidelidad",
      de: "Treueprogramm",
      zh: "忠诚计划",
      hi: "लॉयल्टी कार्यक्रम",
      ar: "برنامج الولاء",
      bn: "লয়্যালটি প্রোগ্রাম",
      pt: "Programa de fidelidade",
      ru: "Программа лояльности",
      ur: "وفاداری پروگرام"
    },
    'acct.points': {
      fr: "points",
      en: "points",
      es: "puntos",
      de: "Punkte",
      zh: "积分",
      hi: "पॉइंट",
      ar: "نقاط",
      bn: "পয়েন্ট",
      pt: "pontos",
      ru: "баллов",
      ur: "پوائنٹس"
    },
    'acct.stays': {
      fr: "Vos séjours",
      en: "Your stays",
      es: "Tus estancias",
      de: "Deine Aufenthalte",
      zh: "您的住宿",
      hi: "आपके प्रवास",
      ar: "إقاماتك",
      bn: "আপনার থাকার অভিজ্ঞতা",
      pt: "As suas estadias",
      ru: "Ваши пребывания",
      ur: "آپ کے قیام"
    },
    'acct.pending.title': {
      fr: "Séjour en attente",
      en: "Pending stay",
      es: "Estancia pendiente",
      de: "Ausstehender Aufenthalt",
      zh: "待确认住宿",
      hi: "लंबित प्रवास",
      ar: "إقامة معلّقة",
      bn: "মুলতুবি থাকার অভিজ্ঞতা",
      pt: "Estadia pendente",
      ru: "Ожидающее пребывание",
      ur: "زیر التواء قیام"
    },
    'acct.pending.body': {
      fr: "Les dates sont bloquées 3 h pour les autres, puis elles se libèrent. Votre séjour reste en attente jusqu’à la veille de l’arrivée — finalisez le paiement pour confirmer.",
      en: "Dates are held for 3 h for others, then they free up. Your stay stays pending until the eve of arrival — finish payment to confirm.",
      es: "Las fechas se bloquean 3 h para los demás y luego se liberan. Tu estancia sigue pendiente hasta la víspera de la llegada: finaliza el pago para confirmar.",
      de: "Die Daten sind 3 Std. für andere blockiert, danach frei. Dein Aufenthalt bleibt bis zum Vorabend der Ankunft ausstehend — schließe die Zahlung ab, um zu bestätigen.",
      zh: "日期先为他人保留 3 小时，之后释放。住宿可保留至入住前一天——完成付款以确认。",
      hi: "तिथियाँ दूसरों के लिए 3 घंटे रोकी जाती हैं, फिर मुक्त। आपका प्रवास आगमन की पूर्व संध्या तक लंबित रहता है — पुष्टि के लिए भुगतान पूरा करें।",
      ar: "التواريخ محجوزة 3 ساعات عن الآخرين ثم تُحرَّر. تبقى إقامتك معلّقة حتى عشيّة الوصول — أكمل الدفع للتأكيد.",
      bn: "তারিখ অন্যদের জন্য 3 ঘণ্টা ধরে রাখা হয়, তারপর মুক্ত। আগমনের আগের দিন পর্যন্ত মুলতুবি থাকে — নিশ্চিত করতে পেমেন্ট শেষ করুন।",
      pt: "As datas ficam bloqueadas 3 h para outros e depois libertam-se. A estadia fica pendente até à véspera da chegada — conclua o pagamento para confirmar.",
      ru: "Даты заблокированы на 3 ч для других, затем освобождаются. Бронирование ждёт до кануна заезда — завершите оплату для подтверждения.",
      ur: "تاریخیں دوسروں کے لیے 3 گھنٹے روک دی جاتی ہیں، پھر خالی۔ آمد کی شبِ قبل تک زیر التواء رہتی ہے — تصدیق کے لیے ادائیگی مکمل کریں۔"
    },
    'acct.empty': {
      fr: "Aucune réservation trouvée pour cet email.",
      en: "No booking found for this email.",
      es: "No se encontró ninguna reserva para este email.",
      de: "Keine Buchung für diese E-Mail gefunden.",
      zh: "未找到此邮箱的预订。",
      hi: "इस ईमेल के लिए कोई बुकिंग नहीं मिली।",
      ar: "لم يُعثر على حجز لهذا البريد.",
      bn: "এই ইমেইলের জন্য কোনো বুকিং পাওয়া যায়নি।",
      pt: "Nenhuma reserva encontrada para este email.",
      ru: "Бронирование для этого email не найдено.",
      ur: "اس ای میل کے لیے کوئی بکنگ نہیں ملی۔"
    },
    'acct.cta': {
      fr: "Réserver un séjour",
      en: "Book a stay",
      es: "Reservar una estancia",
      de: "Aufenthalt buchen",
      zh: "预订住宿",
      hi: "प्रवास बुक करें",
      ar: "احجز إقامة",
      bn: "থাকার অভিজ্ঞতা বুক করুন",
      pt: "Reservar uma estadia",
      ru: "Забронировать пребывание",
      ur: "قیام بک کریں"
    },
    'bw.loading': {
      fr: "Chargement du calendrier…",
      en: "Loading calendar…",
      es: "Cargando calendario…",
      de: "Kalender wird geladen…",
      zh: "正在加载日历…",
      hi: "कैलेंडर लोड हो रहा है…",
      ar: "جاري تحميل التقويم…",
      bn: "ক্যালেন্ডার লোড হচ্ছে…",
      pt: "A carregar o calendário…",
      ru: "Загрузка календаря…",
      ur: "کیلنڈر لوڈ ہو رہا ہے…"
    },
    'bw.unavailable': {
      fr: "Le calendrier est momentanément indisponible.",
      en: "The calendar is temporarily unavailable.",
      es: "El calendario no está disponible por el momento.",
      de: "Der Kalender ist vorübergehend nicht verfügbar.",
      zh: "日历暂时不可用。",
      hi: "कैलेंडर अस्थायी रूप से अनुपलब्ध है।",
      ar: "التقويم غير متاح مؤقتاً.",
      bn: "ক্যালেন্ডার সাময়িকভাবে অনুপলব্ধ।",
      pt: "O calendário está temporariamente indisponível.",
      ru: "Календарь временно недоступен.",
      ur: "کیلنڈر عارضی طور پر دستیاب نہیں۔"
    },
    'bw.unavailableHint': {
      fr: "Réessayez dans un instant, ou écrivez-nous sur WhatsApp.",
      en: "Try again in a moment, or message us on WhatsApp.",
      es: "Inténtalo de nuevo en un momento o escríbenos por WhatsApp.",
      de: "Versuche es gleich noch einmal oder schreib uns auf WhatsApp.",
      zh: "请稍后再试，或通过 WhatsApp 联系我们。",
      hi: "थोड़ी देर बाद पुनः प्रयास करें, या WhatsApp पर संदेश भेजें।",
      ar: "أعد المحاولة بعد لحظة، أو راسلنا على WhatsApp.",
      bn: "কিছুক্ষণ পর আবার চেষ্টা করুন, বা WhatsApp-এ মেসেজ করুন।",
      pt: "Tente novamente dentro de momentos, ou envie-nos mensagem no WhatsApp.",
      ru: "Попробуйте через мгновение или напишите нам в WhatsApp.",
      ur: "کچھ دیر بعد دوبارہ کوشش کریں، یا WhatsApp پر پیغام بھیجیں۔"
    },
    'bw.retry': {
      fr: "Réessayer",
      en: "Try again",
      es: "Reintentar",
      de: "Erneut versuchen",
      zh: "重试",
      hi: "पुनः प्रयास",
      ar: "أعد المحاولة",
      bn: "আবার চেষ্টা করুন",
      pt: "Tentar novamente",
      ru: "Повторить",
      ur: "دوبارہ کوشش"
    },
    'bw.confirmed': {
      fr: "Merci ! Votre réservation est confirmée — un email vient de vous être envoyé.",
      en: "Thank you! Your booking is confirmed — an email has just been sent.",
      es: "¡Gracias! Tu reserva está confirmada: te acabamos de enviar un email.",
      de: "Danke! Deine Buchung ist bestätigt — eine E-Mail wurde soeben gesendet.",
      zh: "谢谢！您的预订已确认——邮件刚刚已发送。",
      hi: "धन्यवाद! आपकी बुकिंग पुष्टि हो गई — ईमेल अभी भेजा गया है।",
      ar: "شكراً! تم تأكيد حجزك — أُرسل بريد للتو.",
      bn: "ধন্যবাদ! আপনার বুকিং নিশ্চিত — ইমেইল এইমাত্র পাঠানো হয়েছে।",
      pt: "Obrigado! A sua reserva está confirmada — acabámos de enviar um email.",
      ru: "Спасибо! Бронирование подтверждено — email только что отправлен.",
      ur: "شکریہ! آپ کی بکنگ تصدیق شدہ ہے — ای میل ابھی بھیجی گئی ہے۔"
    },
    'bw.cancelled': {
      fr: "Paiement annulé — vos dates n’ont pas été réservées. Vous pouvez réessayer.",
      en: "Payment cancelled — your dates were not booked. You can try again.",
      es: "Pago cancelado: tus fechas no se han reservado. Puedes intentarlo de nuevo.",
      de: "Zahlung abgebrochen — deine Daten wurden nicht gebucht. Du kannst es erneut versuchen.",
      zh: "付款已取消——您的日期未被预订。您可以重试。",
      hi: "भुगतान रद्द — आपकी तिथियाँ बुक नहीं हुईं। आप पुनः प्रयास कर सकते हैं।",
      ar: "أُلغي الدفع — لم تُحجز تواريخك. يمكنك المحاولة مجدداً.",
      bn: "পেমেন্ট বাতিল — আপনার তারিখ বুক হয়নি। আপনি আবার চেষ্টা করতে পারেন।",
      pt: "Pagamento cancelado — as suas datas não foram reservadas. Pode tentar novamente.",
      ru: "Оплата отменена — ваши даты не забронированы. Можно попробовать снова.",
      ur: "ادائیگی منسوخ — آپ کی تاریخیں بک نہیں ہوئیں۔ آپ دوبارہ کوشش کر سکتے ہیں۔"
    },
    'bw.prevMonth': {
      fr: "Mois précédent",
      en: "Previous month",
      es: "Mes anterior",
      de: "Vorheriger Monat",
      zh: "上个月",
      hi: "पिछला महीना",
      ar: "الشهر السابق",
      bn: "আগের মাস",
      pt: "Mês anterior",
      ru: "Предыдущий месяц",
      ur: "پچھلا مہینہ"
    },
    'bw.nextMonth': {
      fr: "Mois suivant",
      en: "Next month",
      es: "Mes siguiente",
      de: "Nächster Monat",
      zh: "下个月",
      hi: "अगला महीना",
      ar: "الشهر التالي",
      bn: "পরের মাস",
      pt: "Mês seguinte",
      ru: "Следующий месяц",
      ur: "اگلا مہینہ"
    },
    'bw.free': {
      fr: "Libre",
      en: "Available",
      es: "Libre",
      de: "Frei",
      zh: "可订",
      hi: "उपलब्ध",
      ar: "متاح",
      bn: "উপলব্ধ",
      pt: "Disponível",
      ru: "Свободно",
      ur: "دستیاب"
    },
    'bw.sel': {
      fr: "Votre séjour",
      en: "Your stay",
      es: "Tu estancia",
      de: "Dein Aufenthalt",
      zh: "您的住宿",
      hi: "आपका प्रवास",
      ar: "إقامتك",
      bn: "আপনার থাকা",
      pt: "A sua estadia",
      ru: "Ваше пребывание",
      ur: "آپ کا قیام"
    },
    'bw.busy': {
      fr: "Occupé",
      en: "Booked",
      es: "Ocupado",
      de: "Belegt",
      zh: "已订",
      hi: "बुक",
      ar: "محجوز",
      bn: "বুক করা",
      pt: "Reservado",
      ru: "Занято",
      ur: "بک شدہ"
    },
    'bw.arrival': {
      fr: "Arrivée",
      en: "Check-in",
      es: "Llegada",
      de: "Anreise",
      zh: "入住",
      hi: "चेक-इन",
      ar: "الوصول",
      bn: "চেক-ইন",
      pt: "Check-in",
      ru: "Заезд",
      ur: "چیک اِن"
    },
    'bw.departure': {
      fr: "Départ",
      en: "Check-out",
      es: "Salida",
      de: "Abreise",
      zh: "退房",
      hi: "चेक-आउट",
      ar: "المغادرة",
      bn: "চেক-আউট",
      pt: "Check-out",
      ru: "Выезд",
      ur: "چیک آؤٹ"
    },
    'bw.total': {
      fr: "Total",
      en: "Total",
      es: "Total",
      de: "Gesamt",
      zh: "合计",
      hi: "कुल",
      ar: "المجموع",
      bn: "মোট",
      pt: "Total",
      ru: "Итого",
      ur: "کل"
    },
    'bw.promo': {
      fr: "Code promo",
      en: "Promo code",
      es: "Código promo",
      de: "Aktionscode",
      zh: "优惠码",
      hi: "प्रोमो कोड",
      ar: "رمز ترويجي",
      bn: "প্রোমো কোড",
      pt: "Código promocional",
      ru: "Промокод",
      ur: "پرومو کوڈ"
    },
    'bw.apply': {
      fr: "Appliquer",
      en: "Apply",
      es: "Aplicar",
      de: "Anwenden",
      zh: "应用",
      hi: "लागू करें",
      ar: "تطبيق",
      bn: "প্রয়োগ",
      pt: "Aplicar",
      ru: "Применить",
      ur: "لاگو کریں"
    },
    'bw.name': {
      fr: "Nom complet",
      en: "Full name",
      es: "Nombre completo",
      de: "Vollständiger Name",
      zh: "全名",
      hi: "पूरा नाम",
      ar: "الاسم الكامل",
      bn: "পূর্ণ নাম",
      pt: "Nome completo",
      ru: "Полное имя",
      ur: "پورا نام"
    },
    'bw.email': {
      fr: "Email",
      en: "Email",
      es: "Email",
      de: "E-Mail",
      zh: "邮箱",
      hi: "ईमेल",
      ar: "البريد الإلكتروني",
      bn: "ইমেইল",
      pt: "Email",
      ru: "Email",
      ur: "ای میل"
    },
    'bw.phone': {
      fr: "Téléphone",
      en: "Phone",
      es: "Teléfono",
      de: "Telefon",
      zh: "电话",
      hi: "फ़ोन",
      ar: "الهاتف",
      bn: "ফোন",
      pt: "Telefone",
      ru: "Телефон",
      ur: "فون"
    },
    'bw.guests': {
      fr: "Adultes",
      en: "Adults",
      es: "Adultos",
      de: "Erwachsene",
      zh: "住客",
      hi: "अतिथि",
      ar: "الضيوف",
      bn: "অতিথি",
      pt: "Hóspedes",
      ru: "Гости",
      ur: "مہمان"
    },
    'bw.pay': {
      fr: "Réserver et payer",
      en: "Book and pay",
      es: "Reservar y pagar",
      de: "Buchen und zahlen",
      zh: "预订并付款",
      hi: "बुक करें और भुगतान करें",
      ar: "احجز وادفع",
      bn: "বুক ও পেমেন্ট করুন",
      pt: "Reservar e pagar",
      ru: "Забронировать и оплатить",
      ur: "بک کریں اور ادائیگی کریں"
    },
    'bw.redirect': {
      fr: "Redirection…",
      en: "Redirecting…",
      es: "Redirigiendo…",
      de: "Weiterleitung…",
      zh: "正在跳转…",
      hi: "रीडायरेक्ट हो रहा है…",
      ar: "جاري التحويل…",
      bn: "রিডাইরেক্ট হচ্ছে…",
      pt: "A redirecionar…",
      ru: "Перенаправление…",
      ur: "ری ڈائریکٹ ہو رہا ہے…"
    },
    'bw.secure': {
      fr: "Paiement sécurisé par Stripe · confirmation immédiate",
      en: "Secure payment via Stripe · instant confirmation",
      es: "Pago seguro con Stripe · confirmación inmediata",
      de: "Sichere Zahlung über Stripe · sofortige Bestätigung",
      zh: "通过 Stripe 安全支付 · 即时确认",
      hi: "Stripe के माध्यम से सुरक्षित भुगतान · तत्काल पुष्टि",
      ar: "دفع آمن عبر Stripe · تأكيد فوري",
      bn: "Stripe দিয়ে নিরাপদ পেমেন্ট · তাৎক্ষণিক নিশ্চিতকরণ",
      pt: "Pagamento seguro via Stripe · confirmação imediata",
      ru: "Безопасная оплата через Stripe · мгновенное подтверждение",
      ur: "Stripe کے ذریعے محفوظ ادائیگی · فوری تصدیق"
    },
    'bw.caution': {
      fr: "Caution de {amount} — simple empreinte bancaire, <b>non débitée</b>, sauf en cas de dégât.",
      en: "Security deposit of {amount} — card hold only, <b>not charged</b>, except in case of damage.",
      es: "Fianza de {amount}: solo huella bancaria, <b>no se cobra</b>, salvo en caso de daños.",
      de: "Kaution von {amount} — nur Kartenvormerkung, <b>nicht belastet</b>, außer bei Schäden.",
      zh: "押金 {amount}——仅银行卡预授权，<b>不扣款</b>，除非发生损坏。",
      hi: "{amount} की सिक्योरिटी डिपॉज़िट — केवल कार्ड होल्ड, <b>चार्ज नहीं</b>, सिवाय क्षति के।",
      ar: "تأمين بمبلغ {amount} — حجز على البطاقة فقط، <b>دون خصم</b>، إلا في حال الضرر.",
      bn: "{amount}-এর সিকিউরিটি ডিপোজিট — শুধু কার্ড হোল্ড, <b>চার্জ নয়</b>, ক্ষতি ছাড়া।",
      pt: "Caução de {amount} — apenas bloqueio no cartão, <b>não cobrada</b>, salvo em caso de danos.",
      ru: "Залог {amount} — только холд на карте, <b>не списывается</b>, кроме случаев повреждения.",
      ur: "{amount} کی سیکیورٹی ڈپازٹ — صرف کارڈ ہولڈ، <b>چارج نہیں</b>، سوائے نقصان کے۔"
    },
    'bw.err.name': {
      fr: "Merci d’indiquer votre nom.",
      en: "Please enter your name.",
      es: "Indica tu nombre.",
      de: "Bitte gib deinen Namen an.",
      zh: "请输入您的姓名。",
      hi: "कृपया अपना नाम दर्ज करें।",
      ar: "يرجى إدخال اسمك.",
      bn: "অনুগ্রহ করে আপনার নাম লিখুন।",
      pt: "Indique o seu nome.",
      ru: "Пожалуйста, укажите имя.",
      ur: "براہِ کرم اپنا نام درج کریں۔"
    },
    'bw.err.email': {
      fr: "Merci d’indiquer un email valide.",
      en: "Please enter a valid email.",
      es: "Indica un email válido.",
      de: "Bitte gib eine gültige E-Mail an.",
      zh: "请输入有效的邮箱。",
      hi: "कृपया मान्य ईमेल दर्ज करें।",
      ar: "يرجى إدخال بريد إلكتروني صالح.",
      bn: "অনুগ্রহ করে একটি বৈধ ইমেইল লিখুন।",
      pt: "Indique um email válido.",
      ru: "Пожалуйста, укажите действительный email.",
      ur: "براہِ کرم درست ای میل درج کریں۔"
    },
    'bw.months': {
      fr: "Janvier,Février,Mars,Avril,Mai,Juin,Juillet,Août,Septembre,Octobre,Novembre,Décembre",
      en: "January,February,March,April,May,June,July,August,September,October,November,December",
      es: "Enero,Febrero,Marzo,Abril,Mayo,Junio,Julio,Agosto,Septiembre,Octubre,Noviembre,Diciembre",
      de: "Januar,Februar,März,April,Mai,Juni,Juli,August,September,Oktober,November,Dezember",
      zh: "一月,二月,三月,四月,五月,六月,七月,八月,九月,十月,十一月,十二月",
      hi: "जनवरी,फ़रवरी,मार्च,अप्रैल,मई,जून,जुलाई,अगस्त,सितंबर,अक्टूबर,नवंबर,दिसंबर",
      ar: "يناير,فبراير,مارس,أبريل,مايو,يونيو,يوليو,أغسطس,سبتمبر,أكتوبر,نوفمبر,ديسمبر",
      bn: "জানুয়ারি,ফেব্রুয়ারি,মার্চ,এপ্রিল,মে,জুন,জুলাই,আগস্ট,সেপ্টেম্বর,অক্টোবর,নভেম্বর,ডিসেম্বর",
      pt: "Janeiro,Fevereiro,Março,Abril,Maio,Junho,Julho,Agosto,Setembro,Outubro,Novembro,Dezembro",
      ru: "Январь,Февраль,Март,Апрель,Май,Июнь,Июль,Август,Сентябрь,Октябрь,Ноябрь,Декабрь",
      ur: "جنوری,فروری,مارچ,اپریل,مئی,جون,جولائی,اگست,ستمبر,اکتوبر,نومبر,دسمبر"
    },
    'bw.dow': {
      fr: "Lu,Ma,Me,Je,Ve,Sa,Di",
      en: "Mo,Tu,We,Th,Fr,Sa,Su",
      es: "Lu,Ma,Mi,Ju,Vi,Sá,Do",
      de: "Mo,Di,Mi,Do,Fr,Sa,So",
      zh: "一,二,三,四,五,六,日",
      hi: "सो,मं,बु,गु,शु,श,र",
      ar: "إث,ثل,أر,خم,جم,سب,أح",
      bn: "সো,ম,বু,বৃ,শু,শ,র",
      pt: "Seg,Ter,Qua,Qui,Sex,Sáb,Dom",
      ru: "Пн,Вт,Ср,Чт,Пт,Сб,Вс",
      ur: "پیر,منگ,بدھ,جمعر,جمعہ,ہفتہ,اتوار"
    },
    'ep.banner': {
      fr: "Réservation directe · 0 % de frais",
      en: "Book direct · 0% fees",
      es: "Reserva directa · 0 % de comisiones",
      de: "Direkt buchen · 0 % Gebühren",
      zh: "直接预订 · 0% 手续费",
      hi: "सीधी बुकिंग · 0% शुल्क",
      ar: "احجز مباشرة · 0% رسوم",
      bn: "সরাসরি বুকিং · 0% ফি",
      pt: "Reserva direta · 0% de taxas",
      ru: "Прямое бронирование · 0% комиссии",
      ur: "براہ راست بکنگ · 0% فیس"
    },
    'ep.nav.studio': {
      fr: "Le studio",
      en: "The studio",
      es: "El estudio",
      de: "Das Studio",
      zh: "公寓",
      hi: "स्टूडियो",
      ar: "الاستوديو",
      bn: "স্টুডিও",
      pt: "O estúdio",
      ru: "Студия",
      ur: "اسٹوڈیو"
    },
    'ep.nav.city': {
      fr: "La ville",
      en: "The town",
      es: "La ciudad",
      de: "Die Stadt",
      zh: "城市",
      hi: "शहर",
      ar: "المدينة",
      bn: "শহর",
      pt: "A cidade",
      ru: "Город",
      ur: "شہر"
    },
    'ep.nav.reviews': {
      fr: "Avis",
      en: "Reviews",
      es: "Opiniones",
      de: "Bewertungen",
      zh: "评价",
      hi: "समीक्षाएँ",
      ar: "التقييمات",
      bn: "রিভিউ",
      pt: "Avaliações",
      ru: "Отзывы",
      ur: "جائزے"
    },
    'ep.nav.book': {
      fr: "Réserver",
      en: "Book",
      es: "Reservar",
      de: "Buchen",
      zh: "预订",
      hi: "बुक करें",
      ar: "احجز",
      bn: "বুক করুন",
      pt: "Reservar",
      ru: "Забронировать",
      ur: "بک کریں"
    },
    'cure.h': {
      fr: "Vous venez en cure ?",
      en: "Coming for a spa cure?",
      es: "¿Viene a una cura termal?",
      de: "Kommen Sie zur Thermalkur?",
      zh: "来做温泉疗养吗？",
      hi: "क्या आप थर्मल क्योर के लिए आ रहे हैं?",
      ar: "هل أنتم قادمون للعلاج بالمياه الحرارية؟",
      bn: "থার্মাল চিকিৎসার জন্য আসছেন?",
      pt: "Vem fazer uma cura termal?",
      ru: "Едете на термальное лечение?",
      ur: "کیا آپ تھرمل علاج کے لیے آ رہے ہیں؟"
    },
    'cure.d': {
      fr: "Tarif curiste : les 3 semaines (20 ou 21 nuits), ménage de fin de séjour compris, pour 1 ou 2 personnes. Le studio est à 10 minutes à pied des thermes Chevalley.",
      en: "Spa cure rate: 3 weeks (20 or 21 nights), final cleaning included, for 1 or 2 people. The studio is a 10-minute walk from the Chevalley thermal baths.",
      es: "Tarifa de cura: 3 semanas (20 o 21 noches), limpieza final incluida, para 1 o 2 personas. El estudio está a 10 minutos a pie de las termas Chevalley.",
      de: "Kurtarif: 3 Wochen (20 oder 21 Nächte), Endreinigung inklusive, für 1 oder 2 Personen. Das Studio liegt 10 Gehminuten von den Chevalley-Thermen entfernt.",
      zh: "疗养价：3周（20或21晚），含退房清洁，1至2人。公寓步行10分钟可到Chevalley温泉。",
      hi: "क्योर दर: 3 सप्ताह (20 या 21 रातें), अंतिम सफ़ाई शामिल, 1 या 2 लोगों के लिए। स्टूडियो शेवाले थर्मल बाथ से 10 मिनट की पैदल दूरी पर है।",
      ar: "سعر العلاج: 3 أسابيع (20 أو 21 ليلة)، شامل التنظيف النهائي، لشخص أو شخصين. يبعد الاستوديو 10 دقائق سيرًا عن حمامات شيفالي.",
      bn: "চিকিৎসার মূল্য: ৩ সপ্তাহ (২০ বা ২১ রাত), শেষ পরিচ্ছন্নতা সহ, ১ বা ২ জনের জন্য। স্টুডিও থেকে শেভালে থার্মাল বাথ হেঁটে ১০ মিনিট।",
      pt: "Tarifa de cura: 3 semanas (20 ou 21 noites), limpeza final incluída, para 1 ou 2 pessoas. O estúdio fica a 10 minutos a pé das termas Chevalley.",
      ru: "Тариф для лечения: 3 недели (20 или 21 ночь), финальная уборка включена, для 1–2 человек. Студия в 10 минутах пешком от терм Шевалле.",
      ur: "علاج کا نرخ: 3 ہفتے (20 یا 21 راتیں)، آخری صفائی شامل، 1 یا 2 افراد کے لیے۔ اسٹوڈیو شیوالے تھرمل باتھ سے 10 منٹ کی پیدل دوری پر ہے۔"
    },
    'cure.n': {
      fr: "Il s'applique tout seul dès que vous choisissez 20 nuits dans le calendrier. Taxe de séjour en plus. Dates de Musilac à part.",
      en: "It applies automatically once you pick 20 nights in the calendar. Tourist tax extra. Musilac dates excluded.",
      es: "Se aplica automáticamente al elegir 20 noches en el calendario. Tasa turística aparte. Fechas de Musilac excluidas.",
      de: "Gilt automatisch, sobald Sie 20 Nächte im Kalender wählen. Kurtaxe zusätzlich. Musilac-Termine ausgenommen.",
      zh: "在日历中选择20晚后自动适用。旅游税另计。Musilac音乐节日期除外。",
      hi: "कैलेंडर में 20 रातें चुनते ही यह अपने आप लागू होता है। पर्यटक कर अलग। Musilac की तारीखें शामिल नहीं।",
      ar: "يُطبَّق تلقائيًا عند اختيار 20 ليلة في التقويم. الضريبة السياحية إضافية. باستثناء تواريخ Musilac.",
      bn: "ক্যালেন্ডারে ২০ রাত বাছলেই এটি নিজে থেকে প্রযোজ্য হয়। পর্যটন কর আলাদা। Musilac-এর তারিখ বাদে।",
      pt: "Aplica-se automaticamente ao escolher 20 noites no calendário. Taxa turística à parte. Datas do Musilac excluídas.",
      ru: "Применяется автоматически при выборе 20 ночей в календаре. Туристический сбор отдельно. Кроме дат Musilac.",
      ur: "کیلنڈر میں 20 راتیں منتخب کرتے ہی خود بخود لاگو ہوتا ہے۔ سیاحتی ٹیکس الگ۔ Musilac کی تاریخیں شامل نہیں۔"
    },
    'ep.price': {
      fr: "dès <b>58 €</b> / nuit",
      en: "from <b>€58</b> / night",
      es: "desde <b>58 €</b> / noche",
      de: "ab <b>58 €</b> / Nacht",
      zh: "<b>58 €</b> 起 / 晚",
      hi: "<b>58 €</b> से / रात",
      ar: "ابتداءً من <b>58 €</b> / الليلة",
      bn: "<b>58 €</b> থেকে / রাত",
      pt: "a partir de <b>58 €</b> / noite",
      ru: "от <b>58 €</b> / ночь",
      ur: "<b>58 €</b> سے / رات"
    },
    'ep.carnet': {
      fr: "Carnet de voyage",
      en: "Travel notebook",
      es: "Cuaderno de viaje",
      de: "Reisenotizen",
      zh: "旅行笔记",
      hi: "यात्रा डायरी",
      ar: "دفتر الرحلة",
      bn: "ভ্রমণ খাতা",
      pt: "Caderno de viagem",
      ru: "Путевые заметки",
      ur: "سفری نوٹس"
    },
    'ep.c.spa': {
      fr: "Les thermes et les spas",
      en: "The thermal baths and spas",
      es: "Las termas y los spas",
      de: "Thermen und Spas",
      zh: "温泉与水疗",
      hi: "थर्मल स्नान और स्पा",
      ar: "الحمامات الحرارية والمنتجعات",
      bn: "উষ্ণ প্রস্রবণ ও স্পা",
      pt: "As termas e os spas",
      ru: "Термы и спа",
      ur: "تھرمل حمام اور سپا"
    },
    'ep.c.spa.d': {
      fr: "à pied",
      en: "on foot",
      es: "a pie",
      de: "zu Fuß",
      zh: "步行可达",
      hi: "पैदल",
      ar: "سيرًا على الأقدام",
      bn: "হেঁটে",
      pt: "a pé",
      ru: "пешком",
      ur: "پیدل"
    },
    'ep.c.market': {
      fr: "Le marché, mercredi et samedi matin",
      en: "The market, Wednesday and Saturday mornings",
      es: "El mercado, miércoles y sábado por la mañana",
      de: "Markt, Mittwoch- und Samstagvormittag",
      zh: "集市，周三和周六上午",
      hi: "बाज़ार, बुधवार और शनिवार सुबह",
      ar: "السوق، صباح الأربعاء والسبت",
      bn: "বাজার, বুধ ও শনিবার সকাল",
      pt: "O mercado, quarta e sábado de manhã",
      ru: "Рынок, по средам и субботам утром",
      ur: "بازار، بدھ اور ہفتہ کی صبح"
    },
    'ep.c.lake': {
      fr: "Le lac du Bourget",
      en: "Lake Bourget",
      es: "El lago del Bourget",
      de: "Lac du Bourget",
      zh: "Lac du Bourget 湖",
      hi: "Lac du Bourget झील",
      ar: "بحيرة Lac du Bourget",
      bn: "Lac du Bourget হ্রদ",
      pt: "O lago do Bourget",
      ru: "Озеро Бурже",
      ur: "Lac du Bourget جھیل"
    },
    'ep.c.lake.d': {
      fr: "5 min en voiture",
      en: "5 min by car",
      es: "5 min en coche",
      de: "5 Min. mit dem Auto",
      zh: "车程 5 分钟",
      hi: "कार से 5 मिनट",
      ar: "5 دقائق بالسيارة",
      bn: "গাড়িতে 5 মিনিট",
      pt: "5 min de carro",
      ru: "5 мин на машине",
      ur: "گاڑی سے 5 منٹ"
    },
    'ep.c.abbey': {
      fr: "L'abbaye d'Hautecombe",
      en: "Hautecombe Abbey",
      es: "La abadía de Hautecombe",
      de: "Abtei Hautecombe",
      zh: "Hautecombe 修道院",
      hi: "Hautecombe मठ",
      ar: "دير Hautecombe",
      bn: "Hautecombe মঠ",
      pt: "A abadia de Hautecombe",
      ru: "Аббатство Откомб",
      ur: "Hautecombe خانقاہ"
    },
    'ep.c.abbey.d': {
      fr: "en bateau",
      en: "by boat",
      es: "en barco",
      de: "mit dem Schiff",
      zh: "乘船",
      hi: "नाव से",
      ar: "بالقارب",
      bn: "নৌকায়",
      pt: "de barco",
      ru: "на кораблике",
      ur: "کشتی سے"
    },
    'ep.c.revard': {
      fr: "Le Revard, ski et rando",
      en: "Le Revard, skiing and hiking",
      es: "Le Revard, esquí y senderismo",
      de: "Le Revard, Ski und Wandern",
      zh: "Le Revard 滑雪与徒步",
      hi: "Le Revard, स्की और हाइकिंग",
      ar: "Le Revard، تزلج ومشي",
      bn: "Le Revard, স্কি ও হাইকিং",
      pt: "Le Revard, esqui e caminhadas",
      ru: "Ле Ревар: лыжи и походы",
      ur: "Le Revard، اسکیئنگ اور ہائیکنگ"
    },
    'ls.place': {
      fr: "Aix-les-Bains, Savoie",
      en: "Aix-les-Bains, Savoie",
      es: "Aix-les-Bains, Savoie",
      de: "Aix-les-Bains, Savoie",
      zh: "Aix-les-Bains, Savoie",
      hi: "Aix-les-Bains, Savoie",
      ar: "Aix-les-Bains, Savoie",
      bn: "Aix-les-Bains, Savoie",
      pt: "Aix-les-Bains, Savoie",
      ru: "Aix-les-Bains, Savoie",
      ur: "Aix-les-Bains, Savoie"
    },
    'ls.hero.p': {
      fr: "25 m² refaits à neuf, un patio privé et un grand écran au pied du lit. Le lac est à 5 min en voiture.",
      en: "25 m², fully renovated, with a private patio and a big screen at the foot of the bed. The lake is 5 min away by car.",
      es: "25 m² totalmente reformados, un patio privado y una gran pantalla al pie de la cama. El lago está a 5 min en coche.",
      de: "25 m², frisch renoviert, mit privatem Patio und großer Leinwand am Fußende des Bettes. Der See ist 5 Autominuten entfernt.",
      zh: "25 m² 全新装修，私人小院，床尾就是大银幕。开车 5 分钟到湖边。",
      hi: "25 m², पूरी तरह नया, निजी आँगन और बिस्तर के सामने बड़ी स्क्रीन। झील कार से 5 मिनट दूर है।",
      ar: "25 م² مجددة بالكامل، مع فناء خاص وشاشة كبيرة أمام السرير. البحيرة على بعد 5 دقائق بالسيارة.",
      bn: "25 m², সম্পূর্ণ নতুন করে সাজানো, নিজস্ব উঠান আর বিছানার সামনে বড় পর্দা। হ্রদ গাড়িতে 5 মিনিট।",
      pt: "25 m² totalmente renovados, um pátio privado e um grande ecrã aos pés da cama. O lago fica a 5 min de carro.",
      ru: "25 м² после полного ремонта, свой дворик и большой экран напротив кровати. До озера 5 минут на машине.",
      ur: "25 m²، مکمل نیا، نجی صحن اور بستر کے سامنے بڑی اسکرین۔ جھیل گاڑی سے 5 منٹ پر ہے۔"
    },
    'ls.extra': {
      fr: "ménage et taxe de séjour en plus",
      en: "cleaning and tourist tax extra",
      es: "limpieza y tasa turística aparte",
      de: "zzgl. Reinigung und Kurtaxe",
      zh: "清洁费和旅游税另计",
      hi: "सफ़ाई और पर्यटक कर अलग",
      ar: "التنظيف وضريبة الإقامة غير مشمولين",
      bn: "পরিষ্কার ও পর্যটন কর আলাদা",
      pt: "limpeza e taxa turística à parte",
      ru: "уборка и туристический сбор отдельно",
      ur: "صفائی اور سیاحتی ٹیکس الگ"
    },
    'ls.live': {
      fr: "Posez vos sacs, le café est offert.",
      en: "Drop your bags, coffee is on us.",
      es: "Deja las maletas, el café va por nuestra cuenta.",
      de: "Taschen abstellen, der Kaffee geht aufs Haus.",
      zh: "放下行李，咖啡我们请。",
      hi: "सामान रखिए, कॉफ़ी हमारी ओर से।",
      ar: "ضع حقائبك، القهوة علينا.",
      bn: "ব্যাগ রাখুন, কফি আমাদের তরফে।",
      pt: "Pouse as malas, o café é oferta.",
      ru: "Ставьте сумки, кофе за наш счёт.",
      ur: "سامان رکھیں، کافی ہماری طرف سے۔"
    },
    /* accueil film */
    'av.hero': {
      fr: "Un studio et sa cour, en plein centre",
      en: "A studio with its own courtyard, right in the centre",
      es: "Un estudio con patio propio, en pleno centro",
      de: "Ein Studio mit eigenem Hof, mitten im Zentrum",
      zh: "带独立小院的单间公寓，就在市中心",
      hi: "अपने आँगन वाला स्टूडियो, शहर के बीचोंबीच",
      ar: "استوديو مع فناء خاص، في قلب المدينة",
      bn: "নিজস্ব উঠানসহ একটি স্টুডিও, শহরের একেবারে কেন্দ্রে",
      pt: "Um estúdio com pátio próprio, em pleno centro",
      ru: "Студия с собственным двориком, в самом центре",
      ur: "اپنے صحن کے ساتھ اسٹوڈیو، شہر کے عین مرکز میں"
    },
    'av.phrase': {
      fr: "25 m² refaits à neuf, un lit Queen {lit} une cour rien qu'à vous {lampe} le café offert {cafe} et le lac à 5 min en voiture. {bateau}",
      en: "25 m², newly renovated, a queen bed {lit} a courtyard all to yourself {lampe} free coffee {cafe} and the lake 5 min away by car. {bateau}",
      es: "25 m² recién reformados, una cama Queen {lit} un patio solo para ti {lampe} café de cortesía {cafe} y el lago a 5 min en coche. {bateau}",
      de: "25 m², frisch renoviert, ein Queensize-Bett {lit} ein Hof ganz für Sie allein {lampe} Kaffee gratis {cafe} und der See 5 Min. mit dem Auto entfernt. {bateau}",
      zh: "25 m² 全新装修， 一张大床 {lit} 专属于您的小院 {lampe} 免费咖啡 {cafe} 开车 5 分钟 就到湖边。 {bateau}",
      hi: "25 m², नया-नया सजाया हुआ, क्वीन बेड {lit} सिर्फ़ आपके लिए एक आँगन {lampe} मुफ़्त कॉफ़ी {cafe} और झील कार से 5 मिनट दूर। {bateau}",
      ar: "‏25 m² مجدّدة بالكامل، سرير كوين {lit} فناء لك وحدك {lampe} قهوة مجانية {cafe} والبحيرة على بعد 5 دقائق بالسيارة. {bateau}",
      bn: "25 m², সদ্য সংস্কার করা, কুইন বেড {lit} শুধু আপনার জন্য একটি উঠান {lampe} বিনামূল্যে কফি {cafe} আর লেক গাড়িতে মাত্র 5 মিনিট। {bateau}",
      pt: "25 m² renovados de raiz, uma cama Queen {lit} um pátio só para si {lampe} café oferecido {cafe} e o lago a 5 min de carro. {bateau}",
      ru: "25 m² после ремонта, кровать Queen {lit} дворик только для вас {lampe} кофе в подарок {cafe} и озеро в 5 минутах на машине. {bateau}",
      ur: "‏25 m² بالکل نئی تزئین، کوئین بیڈ {lit} صحن صرف آپ کے لیے {lampe} مفت کافی {cafe} اور جھیل گاڑی سے 5 منٹ دور۔ {bateau}"
    },
    'av.sleep': {
      fr: "Dormir",
      en: "Sleep",
      es: "Dormir",
      de: "Schlafen",
      zh: "安睡",
      hi: "सोना",
      ar: "النوم",
      bn: "ঘুম",
      pt: "Dormir",
      ru: "Спать",
      ur: "آرام"
    },
    'av.cook': {
      fr: "Cuisiner",
      en: "Cook",
      es: "Cocinar",
      de: "Kochen",
      zh: "下厨",
      hi: "पकाना",
      ar: "الطبخ",
      bn: "রান্না",
      pt: "Cozinhar",
      ru: "Готовить",
      ur: "کچن"
    },
    'av.out': {
      fr: "Dehors",
      en: "Outside",
      es: "Fuera",
      de: "Draußen",
      zh: "户外",
      hi: "बाहर",
      ar: "الفناء",
      bn: "বাইরে",
      pt: "Lá fora",
      ru: "Во дворе",
      ur: "صحن"
    },
    'av.cinema': {
      fr: "Cinéma",
      en: "Cinema",
      es: "Cine",
      de: "Kino",
      zh: "影院",
      hi: "सिनेमा",
      ar: "سينما",
      bn: "সিনেমা",
      pt: "Cinema",
      ru: "Кино",
      ur: "سنیما"
    },
    'av.bye': {
      fr: "À bientôt",
      en: "See you soon",
      es: "Hasta pronto",
      de: "Bis bald",
      zh: "期待相见",
      hi: "फिर मिलेंगे",
      ar: "إلى اللقاء",
      bn: "আবার দেখা হবে",
      pt: "Até breve",
      ru: "До встречи",
      ur: "پھر ملیں گے"
    },
    'av.rate': {
      fr: "sur 5 sur Airbnb,<br>20 commentaires",
      en: "out of 5 on Airbnb,<br>20 reviews",
      es: "de 5 en Airbnb,<br>20 comentarios",
      de: "von 5 auf Airbnb,<br>20 Bewertungen",
      zh: "Airbnb 评分（满分 5 分），<br>20 条评价",
      hi: "5 में से, Airbnb पर,<br>20 समीक्षाएँ",
      ar: "من 5 على Airbnb،<br>20 تعليقًا",
      bn: "5-এর মধ্যে, Airbnb-তে,<br>20টি রিভিউ",
      pt: "em 5 no Airbnb,<br>20 comentários",
      ru: "из 5 на Airbnb,<br>20 отзывов",
      ur: "5 میں سے، Airbnb پر،<br>20 تبصرے"
    },
    'av.less': {
      fr: "de moins ici que sur Airbnb",
      en: "less here than on Airbnb",
      es: "menos aquí que en Airbnb",
      de: "weniger hier als auf Airbnb",
      zh: "比 Airbnb 便宜",
      hi: "Airbnb से कम, यहाँ",
      ar: "أقل هنا مقارنةً بـ Airbnb",
      bn: "Airbnb-এর চেয়ে কম, এখানে",
      pt: "a menos aqui do que no Airbnb",
      ru: "дешевле, чем на Airbnb",
      ur: "Airbnb کے مقابلے یہاں کم"
    },
    'av.stay': {
      fr: "Où dormir à Aix-les-Bains ?",
      en: "Where to stay in Aix-les-Bains?",
      es: "¿Dónde dormir en Aix-les-Bains?",
      de: "Wo übernachten in Aix-les-Bains?",
      zh: "艾克斯莱班住哪里？",
      hi: "Aix-les-Bains में कहाँ ठहरें?",
      ar: "أين تقيم في Aix-les-Bains؟",
      bn: "Aix-les-Bains-এ কোথায় থাকবেন?",
      pt: "Onde dormir em Aix-les-Bains?",
      ru: "Где остановиться в Aix-les-Bains?",
      ur: "Aix-les-Bains میں کہاں ٹھہریں؟"
    },
    'av.pause': {
      fr: "Mettre le film en pause",
      en: "Pause the film",
      es: "Pausar el vídeo",
      de: "Film anhalten",
      zh: "暂停影片",
      hi: "फ़िल्म रोकें",
      ar: "إيقاف الفيلم مؤقتًا",
      bn: "ভিডিও থামান",
      pt: "Pausar o filme",
      ru: "Приостановить видео",
      ur: "ویڈیو روکیں"
    },
    'av.play': {
      fr: "Lancer le film",
      en: "Play the film",
      es: "Reproducir el vídeo",
      de: "Film abspielen",
      zh: "播放影片",
      hi: "फ़िल्म चलाएँ",
      ar: "تشغيل الفيلم",
      bn: "ভিডিও চালান",
      pt: "Reproduzir o filme",
      ru: "Включить видео",
      ur: "ویڈیو چلائیں"
    },
    /* fin accueil film */
    'ls.night': {
      fr: "Baissez les stores, la ville s'éteint.",
      en: "Lower the blinds and the town goes quiet.",
      es: "Baja los estores y la ciudad se apaga.",
      de: "Rollos runter, und die Stadt wird still.",
      zh: "拉下遮光帘，城市安静下来。",
      hi: "परदे गिराइए, शहर शांत हो जाता है।",
      ar: "أنزل الستائر فتهدأ المدينة.",
      bn: "পর্দা নামান, শহর চুপ হয়ে যায়।",
      pt: "Baixe os estores e a cidade apaga-se.",
      ru: "Опустите шторы, и город затихнет.",
      ur: "پردے گرائیں، شہر خاموش ہو جاتا ہے۔"
    },
    'ls.yard': {
      fr: "Le café du matin se prend dehors.",
      en: "Morning coffee happens outside.",
      es: "El café de la mañana se toma fuera.",
      de: "Den Morgenkaffee gibt es draußen.",
      zh: "早晨的咖啡，在户外喝。",
      hi: "सुबह की कॉफ़ी बाहर पीजिए।",
      ar: "قهوة الصباح في الهواء الطلق.",
      bn: "সকালের কফি বাইরে বসে।",
      pt: "O café da manhã toma-se lá fora.",
      ru: "Утренний кофе пьют на улице.",
      ur: "صبح کی کافی باہر بیٹھ کر۔"
    },
    'ls.tonight': {
      fr: "Ce soir, la séance est à vous.",
      en: "Tonight, the screening is all yours.",
      es: "Esta noche, la sesión es toda tuya.",
      de: "Heute Abend gehört die Vorstellung Ihnen.",
      zh: "今晚，这场电影只属于您。",
      hi: "आज रात का शो आपका है।",
      ar: "الليلة، العرض لكم وحدكم.",
      bn: "আজ রাতের শো শুধু আপনার।",
      pt: "Esta noite, a sessão é sua.",
      ru: "Сегодня вечером сеанс только для вас.",
      ur: "آج رات کا شو آپ کا ہے۔"
    },
    'ls.tomorrow': {
      fr: "Demain, le lac.",
      en: "Tomorrow, the lake.",
      es: "Mañana, el lago.",
      de: "Morgen der See.",
      zh: "明天，去湖边。",
      hi: "कल, झील।",
      ar: "غدًا، البحيرة.",
      bn: "কাল, হ্রদ।",
      pt: "Amanhã, o lago.",
      ru: "Завтра озеро.",
      ur: "کل، جھیل۔"
    },
    'ls.know': {
      fr: "Bon à savoir",
      en: "Good to know",
      es: "Conviene saber",
      de: "Gut zu wissen",
      zh: "实用信息",
      hi: "जानने योग्य",
      ar: "معلومات مفيدة",
      bn: "জেনে রাখুন",
      pt: "Bom saber",
      ru: "Полезно знать",
      ur: "جاننے کی باتیں"
    },
    'ls.menu': {
      fr: "Menu",
      en: "Menu",
      es: "Menú",
      de: "Menü",
      zh: "菜单",
      hi: "मेन्यू",
      ar: "القائمة",
      bn: "মেনু",
      pt: "Menu",
      ru: "Меню",
      ur: "مینو"
    },
    'ls.revard.d': {
      fr: "30 min en voiture",
      en: "30 min by car",
      es: "30 min en coche",
      de: "30 Min. mit dem Auto",
      zh: "车程 30 分钟",
      hi: "कार से 30 मिनट",
      ar: "30 دقيقة بالسيارة",
      bn: "গাড়িতে 30 মিনিট",
      pt: "30 min de carro",
      ru: "30 мин на машине",
      ur: "گاڑی سے 30 منٹ"
    },
    'ls.note': {
      fr: "<b>4,75 / 5</b> sur Airbnb, 20 commentaires",
      en: "<b>4.75 / 5</b> on Airbnb, 20 reviews",
      es: "<b>4,75 / 5</b> en Airbnb, 20 comentarios",
      de: "<b>4,75 / 5</b> auf Airbnb, 20 Bewertungen",
      zh: "Airbnb 评分 <b>4.75 / 5</b>，20 条评价",
      hi: "Airbnb पर <b>4.75 / 5</b>, 20 समीक्षाएँ",
      ar: "<b>4.75 / 5</b> على Airbnb، 20 تقييمًا",
      bn: "Airbnb-এ <b>4.75 / 5</b>, 20টি রিভিউ",
      pt: "<b>4,75 / 5</b> no Airbnb, 20 comentários",
      ru: "<b>4,75 / 5</b> на Airbnb, 20 отзывов",
      ur: "Airbnb پر <b>4.75 / 5</b>، 20 جائزے"
    },
    'ls.cmp.trip': {
      fr: "3 nuits à deux, du 2 au 5 février 2027",
      en: "3 nights for two, 2 to 5 February 2027",
      es: "3 noches para dos, del 2 al 5 de febrero de 2027",
      de: "3 Nächte zu zweit, 2. bis 5. Februar 2027",
      zh: "双人 3 晚，2027 年 2 月 2 日至 5 日",
      hi: "दो लोग, 3 रातें, 2 से 5 फ़रवरी 2027",
      ar: "3 ليالٍ لشخصين، من 2 إلى 5 فبراير 2027",
      bn: "দুজনের 3 রাত, 2 থেকে 5 ফেব্রুয়ারি 2027",
      pt: "3 noites para dois, de 2 a 5 de fevereiro de 2027",
      ru: "3 ночи на двоих, 2–5 февраля 2027",
      ur: "دو افراد، 3 راتیں، 2 سے 5 فروری 2027"
    },
    'ls.cmp.here': {
      fr: "Ici, en direct",
      en: "Here, direct",
      es: "Aquí, directo",
      de: "Hier, direkt",
      zh: "本站直订",
      hi: "यहाँ, सीधे",
      ar: "هنا، مباشرة",
      bn: "এখানে, সরাসরি",
      pt: "Aqui, direto",
      ru: "Здесь, напрямую",
      ur: "یہاں، براہ راست"
    },
    'ls.cmp.save': {
      fr: "{amount} de moins",
      en: "{amount} less",
      es: "{amount} menos",
      de: "{amount} weniger",
      zh: "便宜 {amount}",
      hi: "{amount} कम",
      ar: "أقل بـ {amount}",
      bn: "{amount} কম",
      pt: "menos {amount}",
      ru: "на {amount} дешевле",
      ur: "{amount} کم"
    },
    'ls.cmp.note': {
      fr: "Prix totaux relevés le 22 décembre 2026, ménage compris. L'écart change selon les dates.",
      en: "Total prices checked on 22 December 2026, cleaning included. The gap varies with the dates.",
      es: "Precios totales consultados el 22 de diciembre de 2026, limpieza incluida. La diferencia varía según las fechas.",
      de: "Gesamtpreise vom 22. Dezember 2026, inklusive Reinigung. Der Unterschied hängt von den Daten ab.",
      zh: "总价查询于 2026 年 12 月 22 日，含清洁费。差价随日期变化。",
      hi: "कुल कीमतें 22 दिसंबर 2026 को देखी गईं, सफ़ाई शामिल। अंतर तारीखों के अनुसार बदलता है।",
      ar: "الأسعار الإجمالية بتاريخ 22 ديسمبر 2026، شاملة التنظيف. يختلف الفرق حسب التواريخ.",
      bn: "মোট দাম 22 ডিসেম্বর 2026-এ দেখা, পরিষ্কারসহ। তারিখ অনুযায়ী পার্থক্য বদলায়।",
      pt: "Preços totais consultados a 22 de dezembro de 2026, limpeza incluída. A diferença varia com as datas.",
      ru: "Полные цены на 22 декабря 2026, с уборкой. Разница зависит от дат.",
      ur: "کل قیمتیں 22 دسمبر 2026 کو دیکھی گئیں، صفائی شامل۔ فرق تاریخوں کے مطابق بدلتا ہے۔"
    },
    'bw.pick': {
      fr: "Choisissez votre jour d'arrivée.",
      en: "Pick your check-in day.",
      es: "Elige el día de llegada.",
      de: "Wählen Sie den Anreisetag.",
      zh: "请选择入住日期。",
      hi: "आगमन का दिन चुनें।",
      ar: "اختر يوم الوصول.",
      bn: "আগমনের দিন বেছে নিন।",
      pt: "Escolha o dia de chegada.",
      ru: "Выберите день заезда.",
      ur: "آمد کا دن منتخب کریں۔"
    },
    'bw.pickOut': {
      fr: "Choisissez maintenant votre jour de départ.",
      en: "Now pick your check-out day.",
      es: "Ahora elige el día de salida.",
      de: "Wählen Sie nun den Abreisetag.",
      zh: "现在请选择退房日期。",
      hi: "अब प्रस्थान का दिन चुनें।",
      ar: "اختر الآن يوم المغادرة.",
      bn: "এখন প্রস্থানের দিন বেছে নিন।",
      pt: "Agora escolha o dia de saída.",
      ru: "Теперь выберите день выезда.",
      ur: "اب روانگی کا دن منتخب کریں۔"
    },
    'bw.calc': {
      fr: "Calcul du total…",
      en: "Calculating the total…",
      es: "Calculando el total…",
      de: "Gesamtpreis wird berechnet…",
      zh: "正在计算总价…",
      hi: "कुल राशि की गणना…",
      ar: "جارٍ حساب الإجمالي…",
      bn: "মোট হিসাব হচ্ছে…",
      pt: "A calcular o total…",
      ru: "Считаем итог…",
      ur: "کل رقم کا حساب…"
    },
    'bw.opt.title': {
      fr: "Vos horaires",
      en: "Your times",
      es: "Tus horarios",
      de: "Ihre Zeiten",
      zh: "入住和退房时间",
      hi: "आपका समय",
      ar: "أوقاتك",
      bn: "আপনার সময়",
      pt: "Os seus horários",
      ru: "Ваше время",
      ur: "آپ کے اوقات"
    },
    'bw.opt.early': {
      fr: "Arriver dès 12 h",
      en: "Arrive from 12 pm",
      es: "Llegar desde las 12 h",
      de: "Anreise ab 12 Uhr",
      zh: "12点起入住",
      hi: "दोपहर 12 बजे से आगमन",
      ar: "الوصول ابتداءً من 12 ظهرًا",
      bn: "দুপুর ১২টা থেকে আগমন",
      pt: "Chegar a partir das 12h",
      ru: "Заезд с 12:00",
      ur: "دوپہر 12 بجے سے آمد"
    },
    'bw.opt.earlyS': {
      fr: "au lieu de 16 h",
      en: "instead of 4 pm",
      es: "en vez de las 16 h",
      de: "statt 16 Uhr",
      zh: "原为16点",
      hi: "शाम 4 बजे के बजाय",
      ar: "بدلاً من 4 عصرًا",
      bn: "বিকেল ৪টার বদলে",
      pt: "em vez das 16h",
      ru: "вместо 16:00",
      ur: "شام 4 بجے کے بجائے"
    },
    'bw.opt.late': {
      fr: "Partir jusqu’à 14 h",
      en: "Leave by 2 pm",
      es: "Salir hasta las 14 h",
      de: "Abreise bis 14 Uhr",
      zh: "14点前退房",
      hi: "दोपहर 2 बजे तक प्रस्थान",
      ar: "المغادرة حتى 2 ظهرًا",
      bn: "দুপুর ২টা পর্যন্ত প্রস্থান",
      pt: "Sair até às 14h",
      ru: "Выезд до 14:00",
      ur: "دوپہر 2 بجے تک روانگی"
    },
    'bw.opt.lateS': {
      fr: "au lieu de 10 h",
      en: "instead of 10 am",
      es: "en vez de las 10 h",
      de: "statt 10 Uhr",
      zh: "原为10点",
      hi: "सुबह 10 बजे के बजाय",
      ar: "بدلاً من 10 صباحًا",
      bn: "সকাল ১০টার বদলে",
      pt: "em vez das 10h",
      ru: "вместо 10:00",
      ur: "صبح 10 بجے کے بجائے"
    },
    'bw.opt.weekly': {
      fr: "Ménage + linge chaque semaine",
      en: "Weekly cleaning + linen",
      es: "Limpieza y ropa de cama cada semana",
      de: "Reinigung + Wäsche jede Woche",
      zh: "每周清洁和更换床品",
      hi: "हर हफ़्ते सफ़ाई + चादरें",
      ar: "تنظيف وبياضات كل أسبوع",
      bn: "প্রতি সপ্তাহে পরিষ্কার + চাদর",
      pt: "Limpeza e roupa todas as semanas",
      ru: "Уборка и бельё каждую неделю",
      ur: "ہر ہفتے صفائی + چادریں"
    },
    'bw.opt.no': {
      fr: "Pas possible à ces dates",
      en: "Not possible on these dates",
      es: "No es posible en estas fechas",
      de: "An diesen Daten nicht möglich",
      zh: "这些日期无法提供",
      hi: "इन तारीख़ों पर संभव नहीं",
      ar: "غير متاح في هذه التواريخ",
      bn: "এই তারিখে সম্ভব নয়",
      pt: "Não é possível nestas datas",
      ru: "Недоступно на эти даты",
      ur: "ان تاریخوں پر ممکن نہیں"
    },
    'bw.opt.gone': {
      fr: "Un des horaires choisis n’est plus possible. Le total a été mis à jour.",
      en: "One of the chosen times is no longer possible. The total has been updated.",
      es: "Uno de los horarios elegidos ya no es posible. El total se ha actualizado.",
      de: "Eine der gewählten Zeiten ist nicht mehr möglich. Der Gesamtpreis wurde aktualisiert.",
      zh: "所选时间之一已不可用，总价已更新。",
      hi: "चुना गया एक समय अब संभव नहीं है। कुल राशि अपडेट कर दी गई है।",
      ar: "أحد الأوقات المختارة لم يعد متاحًا. تم تحديث الإجمالي.",
      bn: "বেছে নেওয়া একটি সময় আর সম্ভব নয়। মোট হালনাগাদ হয়েছে।",
      pt: "Um dos horários escolhidos já não é possível. O total foi atualizado.",
      ru: "Одно из выбранных времён уже недоступно. Итог обновлён.",
      ur: "منتخب کردہ ایک وقت اب ممکن نہیں۔ کل رقم اپ ڈیٹ ہو گئی ہے۔"
    },
    'bw.opt.lineEarly': {
      fr: "Arrivée dès 12 h",
      en: "Check-in from 12 pm",
      es: "Llegada desde las 12 h",
      de: "Anreise ab 12 Uhr",
      zh: "12点起入住",
      hi: "आगमन दोपहर 12 बजे से",
      ar: "الوصول من 12 ظهرًا",
      bn: "আগমন দুপুর ১২টা থেকে",
      pt: "Chegada a partir das 12h",
      ru: "Заезд с 12:00",
      ur: "آمد دوپہر 12 بجے سے"
    },
    'bw.opt.lineLate': {
      fr: "Départ jusqu’à 14 h",
      en: "Check-out by 2 pm",
      es: "Salida hasta las 14 h",
      de: "Abreise bis 14 Uhr",
      zh: "14点前退房",
      hi: "प्रस्थान दोपहर 2 बजे तक",
      ar: "المغادرة حتى 2 ظهرًا",
      bn: "প্রস্থান দুপুর ২টা পর্যন্ত",
      pt: "Saída até às 14h",
      ru: "Выезд до 14:00",
      ur: "روانگی دوپہر 2 بجے تک"
    },
    'bw.opt.both': {
      fr: "Arrivée 12 h et départ 14 h",
      en: "Check-in 12 pm, check-out 2 pm",
      es: "Llegada 12 h y salida 14 h",
      de: "Anreise 12 Uhr, Abreise 14 Uhr",
      zh: "12点入住，14点退房",
      hi: "आगमन 12 बजे, प्रस्थान 2 बजे",
      ar: "الوصول 12 ظهرًا والمغادرة 2 ظهرًا",
      bn: "আগমন ১২টা, প্রস্থান ২টা",
      pt: "Chegada 12h e saída 14h",
      ru: "Заезд 12:00, выезд 14:00",
      ur: "آمد 12 بجے، روانگی 2 بجے"
    },
    'bw.netErr': {
      fr: "Connexion impossible. Réessayez.",
      en: "Connection failed. Please try again.",
      es: "Sin conexión. Inténtalo de nuevo.",
      de: "Keine Verbindung. Bitte erneut versuchen.",
      zh: "连接失败，请重试。",
      hi: "कनेक्शन नहीं हो पाया। फिर कोशिश करें।",
      ar: "تعذر الاتصال. حاول مرة أخرى.",
      bn: "সংযোগ হয়নি। আবার চেষ্টা করুন।",
      pt: "Falha na ligação. Tente novamente.",
      ru: "Нет соединения. Попробуйте ещё раз.",
      ur: "رابطہ نہیں ہو سکا۔ دوبارہ کوشش کریں۔"
    },
    'lang.label': {
      fr: "Langue",
      en: "Language",
      es: "Idioma",
      de: "Sprache",
      zh: "语言",
      hi: "भाषा",
      ar: "اللغة",
      bn: "ভাষা",
      pt: "Idioma",
      ru: "Язык",
      ur: "زبان"
    }
  };

var state = { lang: 'fr', ready: false };

  function matchLang(code) {
    if (!code) return null;
    var nav = String(code).toLowerCase().replace('_', '-');
    var short = nav.split('-')[0];
    if (short === 'zh' || nav.indexOf('zh-') === 0) return LANGS.indexOf('zh') >= 0 ? 'zh' : null;
    if (LANGS.indexOf(short) >= 0) return short;
    return null;
  }

  function detect() {
    var list = [];
    try {
      if (navigator.languages && navigator.languages.length) {
        list = Array.prototype.slice.call(navigator.languages);
      }
    } catch (e) {}
    if (!list.length) {
      list = [navigator.language || navigator.userLanguage || 'fr'];
    }
    for (var i = 0; i < list.length; i++) {
      var hit = matchLang(list[i]);
      if (hit) return hit;
    }
    return 'fr';
  }

  function t(key, vars) {
    var row = D[key];
    var lang = state.lang;
    var s = (row && (row[lang] || row.fr)) || key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]);
      });
    }
    return s;
  }

  function applyNode(el) {
    var key = el.getAttribute('data-i18n');
    if (key) {
      var val = t(key);
      if (el.childNodes.length === 1 && el.firstChild.nodeType === 3) el.textContent = val;
      else if (!el.querySelector('[data-i18n],[data-i18n-html]')) el.textContent = val;
      else {
        // replace only direct text if mixed — prefer data-i18n-html for markup
        el.textContent = val;
      }
    }
    var htmlKey = el.getAttribute('data-i18n-html');
    if (htmlKey) el.innerHTML = t(htmlKey);
    var ph = el.getAttribute('data-i18n-placeholder');
    if (ph) el.setAttribute('placeholder', t(ph));
    var ar = el.getAttribute('data-i18n-aria');
    if (ar) el.setAttribute('aria-label', t(ar));
    var ti = el.getAttribute('data-i18n-title');
    if (ti) el.setAttribute('title', t(ti));
  }

  var RTL = { ar: true, ur: true };

  function apply() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = RTL[state.lang] ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n],[data-i18n-html],[data-i18n-placeholder],[data-i18n-aria],[data-i18n-title]').forEach(applyNode);
    document.querySelectorAll('[data-lba-lang]').forEach(function (btn) {
      var on = btn.getAttribute('data-lba-lang') === state.lang;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var lab = document.getElementById('langLabel');
    if (lab) lab.textContent = LABELS[state.lang];
    try { document.dispatchEvent(new CustomEvent('lba:lang', { detail: { lang: state.lang } })); } catch (e) {}
  }

  function setLang(lang) {
    if (LANGS.indexOf(lang) < 0) return;
    state.lang = lang;
    apply();
  }

  function switcherHTML(compact) {
    // Sélecteur masqué : la langue suit automatiquement le téléphone / navigateur.
    return '';
  }

  function mountSwitcher(target) {
    if (!target) return;
    if (typeof target === 'string') target = document.querySelector(target);
    if (!target) return;
    target.innerHTML = '';
    target.hidden = true;
    target.setAttribute('aria-hidden', 'true');
  }

  function mount() {
    state.lang = detect();
    // Nettoyage d’une éventuelle ancienne préférence manuelle
    try { localStorage.removeItem('lba_lang'); } catch (e) {}
    document.querySelectorAll('[data-lba-switcher]').forEach(mountSwitcher);
    apply();
    state.ready = true;
  }

  // Si la langue du téléphone change pendant la visite
  try {
    window.addEventListener('languagechange', function () {
      var next = detect();
      if (next !== state.lang) setLang(next);
    });
  } catch (e) {}

  global.LBA_I18N = {
    LANGS: LANGS,
    LABELS: LABELS,
    NAMES: NAMES,
    t: t,
    get lang() { return state.lang; },
    setLang: setLang,
    apply: apply,
    mount: mount,
    mountSwitcher: mountSwitcher,
    switcherHTML: switcherHTML,
    detect: detect
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})(window);

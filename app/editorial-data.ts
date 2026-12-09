export const articles = [
  {
    slug: "oyunda-gecikme",
    category: "Tech Zone",
    color: "cyan",
    title: "Klikdən ekrana: oyunda gecikmə necə yaranır?",
    summary: "FPS, ekranın yenilənmə tezliyi və sistem gecikməsi oyun təcrübəsinə ayrı-ayrılıqda necə təsir edir?",
    image: "/universe/tech.webp",
    alt: "Elektrik mavisi işıq altında oyun siçanı və arxa planda monitor",
    sections: [
      ["Klikin yolu", "Siçana klikləyəndə giriş siqnalı kompüterə çatır. Oyun mühərriki həmin girişi emal edir, qrafik prosessor yeni kadrı hazırlayır və monitor onu göstərir. Klikdən görünən nəticəyə qədər keçən vaxt sistem gecikməsidir. NVIDIA-nın izahı bu zənciri giriş qurğusu, kompüter və ekran mərhələlərinə ayırır."],
      ["FPS ilə Hz-in fərqi", "FPS oyunun saniyədə hazırladığı kadrların sayını göstərir. Hz monitorun saniyədə neçə dəfə yeniləndiyini bildirir. Gecikmə isə bir hərəkətin ekranda görünməsinə qədər keçən müddətdir. Eyni FPS-də işləyən iki sistemdə emal növbəsi və ekran fərqli olduqda klikə cavab da dəyişə bilər."],
      ["Nəyi müqayisə etmək olar?", "Eyni məşq səhnəsində qrafik ayarlarını bir-bir dəyiş. Əvvəlcə sistemdə monitorun nəzərdə tutulan yenilənmə tezliyinin seçildiyini yoxla. Sonra oyunun kadr sayına və hərəkətin nə qədər ardıcıl göründüyünə bax. Onlayn matçda şəbəkə gecikməsini ayrıca izləmək müqayisəni daha aydın edir."],
    ],
    sources: [
      { publisher: "NVIDIA", title: "Introducing NVIDIA Reflex: Optimize and Measure Latency in Competitive Games", url: "https://www.nvidia.com/en-us/geforce/news/reflex-low-latency-platform/" },
    ],
  },
  {
    slug: "komanda-oyunu-etikasi",
    category: "Arena Life",
    color: "purple",
    title: "Yaxşı komanda oyunu necə başlayır?",
    summary: "Qısa çağırışlar, açıq ünsiyyət və ədalətli rəqabət dostlarla oyunun ab-havasını dəyişir.",
    image: "/universe/life.webp",
    alt: "Qulaqlıqlı üç oyunçu eyni zalda komanda olaraq oynayır",
    sections: [
      ["Rolları birinci raunddan əvvəl bölüşün", "Kim istiqamət verir? Kim komandanın müdafiəsinə baxır? Sadə bölgü ilk dəqiqələrdə hamının nə edəcəyini aydınlaşdırır. Yeni oyunçu komandaya qoşulanda bir məşq raundu ayırmaq və ona tanış roldan başlamaq ünsiyyəti asanlaşdırır."],
      ["Qısa və aydın danışın", "Gərgin anda yer, istiqamət və ehtiyac barədə qısa məlumat verin. Matçdan sonra bir uğurlu qərarı və növbəti oyunda sınamaq istədiyiniz bir dəyişikliyi seçin. Belə söhbət komandanın eyni səhvi təkrarlamadan öz oyununu təhlil etməsinə kömək edir."],
      ["Ədalətli oyunun qaydası", "Xbox icma standartları ədalətli rəqabəti, digər oyunçulara kömək etməyi və zərərli davranışı bildirməyi vurğulayır. Bu prinsipləri salonda da tətbiq etmək olur. Başlamazdan əvvəl qaydaları razılaşdırın və mübahisədə şəxsi şərhlərə keçmədən oyun qərarını müzakirə edin."],
    ],
    sources: [
      { publisher: "Xbox", title: "XBOX Community Standards", url: "https://www.xbox.com/en-US/legal/community-standards" },
    ],
  },
  {
    slug: "gaming-zalinin-dizayni",
    category: "Space Design",
    color: "cyan",
    title: "Neon zalda rahat oyun yeri necə qurulur?",
    summary: "Monitorun mövqeyi, masa dərinliyi və dolayı işıqlandırma bir stansiyanı daha rahat edir.",
    image: "/universe/space.webp",
    alt: "Dolayı bənövşəyi işıqlandırması və tənzimlənən monitorları olan oyun zalı",
    sections: [
      ["Əvvəlcə ekranın yerini seç", "OSHA-nın iş stansiyası bələdçisində monitorun birbaşa istifadəçinin qarşısında və ekranın yuxarı kənarının göz səviyyəsində və ya ondan aşağıda yerləşdirilməsi tövsiyə edilir. Dərinliyi kifayət edən masa ekranı rahat məsafəyə çəkə bilməyə şərait yaradır. Tənzimlənən kreslo və monitor dayağı fərqli oyunçulara mövqeyi özlərinə uyğun seçmək imkanı verir."],
      ["Neonu ekranın əksindən uzaqlaşdır", "Şüşə və parlaq səthlər işıq mənbəyini monitorda əks etdirə bilər. Divara yönələn dolayı işıq stansiyanın ətrafını işıqlandıra bilər. Quraşdırmadan sonra oturacaqdan ekrana bax və tünd oyun səhnəsi ilə parlaq menyuda əksin necə dəyişdiyini yoxla."],
      ["Zonaları istifadə üsuluna görə planla", "PC sıralarında kabellər və keçid üçün yer saxla. Konsol zonasında dostların ekranı birlikdə görə biləcəyi oturacaq bucağı seç. VR stansiyasını əsas gediş yolundan ayır və avadanlığın təlimatında göstərilən oyun sahəsini açıq saxla."],
    ],
    sources: [
      { publisher: "OSHA", title: "Computer Workstations — Workstation Components: Monitors", url: "https://www.osha.gov/etools/computer-workstations/components/monitors" },
      { publisher: "OSHA", title: "Computer Workstations — Workstation Environment", url: "https://www.osha.gov/etools/computer-workstations/workstation-environment" },
    ],
  },
  {
    slug: "spacewar-oyun-tarixi",
    category: "Pixel Stories",
    color: "purple",
    title: "Spacewar! və bir ekranın ətrafında başlayan hekayə",
    summary: "İki gəmi, bir ulduz və PDP-1 kompüteri erkən rəqəmsal oyunların yadda qalan səhnəsini yaratdı.",
    image: "/universe/stories.webp",
    alt: "Retro kompüterin dairəvi ekranında iki sadə kosmik gəminin konsept təsviri",
    sections: [
      ["PDP-1-də bir fikir", "Computer History Museum-un arxivinə görə Spacewar! ideyası 1961-ci ildə Steve Russell, Martin Graetz və Wayne Wiitanen tərəfindən irəli sürülüb. İlk versiyanı Russell yazıb. 1962-ci ilin yazında Peter Samson, Dan Edwards və Martin Graetz oyunu təkmilləşdiriblər."],
      ["Bir ulduz oyunu necə dəyişdi?", "İki oyunçu öz gəmisini idarə edir. Ekranın mərkəzindəki ulduz cazibə qüvvəsi ilə gəmilərin hərəkətinə təsir edir. Ona yaxınlaşmaq trayektoriyanı dəyişdirmək üçün fürsət yaradır, amma pilotun səhv dönməsi gəmini ulduza çəkə bilər. Sadə bir qayda hər qarşılaşmanı fərqli edir."],
      ["Bir ekranın ətrafında", "Bu oyunun maraqlı tərəfi qərarların hər iki oyunçuya eyni anda görünməsidir. Rəqibinin əvvəlki manevrini yadda saxlayırsan və növbəti raundda yolunu dəyişirsən. Bu qarşılıqlı öyrənmə bu gün eyni salonda oynanan dost görüşlərində də tanış hissdir."],
    ],
    sources: [
      { publisher: "Computer History Museum", title: "Spacewar! — PDP-1 Restoration Project", url: "https://www.computerhistory.org/pdp-1/spacewar/" },
    ],
  },
  {
    slug: "gaming-zalinin-budcesi",
    category: "Level Up Business",
    color: "orange",
    title: "Oyun zalı üçün büdcəni necə planlamaq olar?",
    summary: "Avadanlıq siyahısından doluluq ssenarilərinə qədər ilkin büdcəni hazırlamaq üçün addımlar.",
    image: "/universe/business.webp",
    alt: "Oyun zalında neon narıncı işıq altında bloknot və kalkulyator",
    sections: [
      ["Birdəfəlik və aylıq xərcləri ayır", "ABŞ Kiçik Biznes Administrasiyasının bələdçisi işə başlamazdan əvvəl xərclərin hesablanmasını və onların birdəfəlik və aylıq qruplara ayrılmasını tövsiyə edir. Oyun zalında kompüterlər, konsollar və mebel ilkin siyahıya düşə bilər. İcarə, internet və texniki xidmət üçün təkrarlanan xərcləri ayrıca planla."],
      ["Boş saatları büdcəyə daxil et", "Hər zona üçün stansiya sayını işlədiyi saatlara vurmaqla təklif edə biləcəyin ümumi saatları hesablaya bilərsən. Sonra iş günlərini və həftəsonlarını ayrı götürərək həmin saatların hansı hissəsinin rezervasiya oluna biləcəyini ssenarilərlə qiymətləndir. Qrup icarəsi və fərdi oyun saatı eyni stansiyanı tutursa, gəlir proqnozunda həmin saatı bir dəfə say."],
      ["Təklifləri eyni siyahı ilə müqayisə et", "İcarə və satış təkliflərində qiymətlə yanaşı quraşdırma, zəmanət, təmir müddəti və yeniləmə imkanlarını yaz. Belə cədvəl ilk gün üçün ödənişi və fəaliyyət dövründə yaranacaq xərcləri yanaşı görməyə imkan verir."],
    ],
    sources: [
      { publisher: "U.S. Small Business Administration", title: "How to start a small business — Calculate your startup costs", url: "https://www.sba.gov/counseling/plan-your-business/" },
    ],
  },
] as const;

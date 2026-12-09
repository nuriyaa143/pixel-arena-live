# Pixel Arena

## Cari mərhələ

Yenilənmiş frontend prototipi hazırdır və istifadəçi baxışı gözlənilir. Əsas mənbə istifadəçinin təqdim etdiyi “brend passport.docx” sənədidir. Saytın işlək adı Pixel Arena kimi götürülüb. Sənəddə ad bir yerdə “Pixel arenadı”, giriş və brend təsvirində isə “Pixel Arena” yazılıb.

## Sənəddə göstərilən tələblər

- Saatlıq PC, PlayStation və VR oyunları, dost qrupları və turnirlər üçün futuristik oyun mərkəzi. Hədəf auditoriya 14–30 yaşlı oyun həvəskarları, tələbələr, dost qrupları və e-idmana maraq göstərən gənclərdir.
- Ana səhifədə iri oyun banneri, oyun zonaları, şəkil və videolar, saatlıq qiymətlər və paketlər, onlayn rezervasiya, turnir təqvimi və nəticələr, rəylər, əlaqə və ünvan.
- İstifadəçi profili, reytinq, nailiyyətlər və aylıq liderlər cədvəli.
- Mobil və masaüstü üçün yüngül, bənövşəyi və elektrik mavisi portal animasiyası. Girişdə “LEAVE REALITY. ENTER YOUR WORLD.”, “Reality ends here. Your adventure begins.”, “ENTER MY WORLD” və “Skip Intro” mətnləri.
- İdarə panelində rezervasiya, qiymət, müştəri qeydiyyatı, ödəniş, kampaniya, turnir, gəlir və doluluğun idarə olunması.
- İstinad saytı https://milligamingarena.az/ bölmə quruluşu üçün nəzərdən keçirilib.

## Təsdiqlənmiş qərarlar

- Oyunçu rezervasiya zamanı konkret kompüteri, konsolu və ya VR yerini seçir. Ödəniş arenada edilir.
- Menyu Ana səhifə, Oyun zonaları, Qiymətlər, Turnirlər, Liderlər və Əlaqə bölmələrindən ibarətdir. “Rezervasiya et” ayrıca düymədir.
- Qonaqlar hesab açmadan bron edə bilirlər. Hesab reytinq və nailiyyətlər üçündür.
- Hazırda GitHub reposu yoxdur.

## Təsdiqlənmiş dizayn və texnologiya

- Əsas interfeys Azərbaycan dilindədir və Azərbaycan əlifbasını dəstəkləyən Noto Sans şriftindən istifadə edir. İlk ziyarətdə istifadəçinin göndərdiyi video açılır, sürüşdürmə videonun zamanını idarə edir və sonda ana səhifə görünür. İngiliscə Skip Intro düyməsi birbaşa ana səhifəni açır.
- Ana bannerin başlığı “Reallıq fasilədədir. İndi növbə səndədir” olaraq yenilənib. Loqo və PC, PlayStation və VR konsept görüntüləri istifadə olunur. Arena turu bölməsi çıxarılıb.
- Menyu keçidləri ayrı Next.js səhifələrinə aparır. Zona kartları öz oyun kataloqunu açır. Hər oyunun qısa Azərbaycan dilli təsviri və konsept illüstrasiyası var.
- Next.js və TypeScript. Prototipdə yerli demo məlumatları və brauzer yaddaşı istifadə olunur.

## Yoxlamalar və cari vəziyyət

- Next.js yığımı və TypeScript yoxlaması uğurla keçib.
- Brauzerdə ilkin giriş, səhifə yeniləndikdə intronun təkrarlanmaması, konkret VR yerinin qonaq kimi bron edilməsi, bron kodu, eyni yerin dolu göstərilməsi, turnir nəticələri filtri yoxlanıb.
- Yenilənmiş versiyada real video vaxtının sürüşdürmə ilə irəliləməsi, ana səhifəyə keçid, Noto Sans, menyunun beş daxili ünvanı və PC şəkilləri brauzerdə yoxlanıb. 390 piksel enli baxışda video, menyu, VR şəkilləri, üfüqi daşmanın olmaması və seçilmiş VR rezervasiyası yoxlanıb.
- Təqdimat faylları: pixel-arena-preview.html və pixel-arena-source.zip.
- Ünvan təsdiqi və real məzmun gözlənilir. Frontend təsdiqindən sonra idarə paneli və Supabase mərhələsinə keçiləcək. GitHub deposu və Vercel buraxılışı hələ mövcud deyil.

## Son yeniləmə

- Yeni sürüşdürmə videosu 1280 × 720 ölçüsündədir. Ölçü saxlanılıb və sürüşdürmə zamanı kadrların çevik yenilənməsi üçün hər 6 kadrda açar kadr əlavə olunub. İlk baxış yaddaşı yeni video üçün yenilənib.
- **Turnirlər və liderlər** bir səhifədədir. Əvvəlki /liderler ünvanı birləşdirilmiş səhifəni açır. Nəticələr filtri və oyunçu profilinə keçid saxlanılıb.
- **Pixel Universe** bloqunda beş kateqoriya, beş Azərbaycan dilli məqalə, altı yoxlanmış xarici mənbə, ayrıca konsept illüstrasiyaları və zal kirayəsi/satışı üçün əlaqə çağırışı var.
- **Haqqımızda** bölməsində missiya və beş imkan kartı, **Əlaqə** bölməsində Bakı ünvanı, telefon, e-mail və Instagram kartları və sınaq forması var.
- Faktiki telefon, e-mail, Instagram adı və canlı mesaj alıcısı gözlənilir. Forma boş sahələri və e-mail formatını yoxlayır. Uğurlu sınaq göndərişi brauzerdə bildiriş göstərir.
- Next.js yığımı, TypeScript, statik səhifələr və keçidlər, vizual fayllar və forma məntiqi testləri keçib. Bu yeniləmənin brauzerdə mobil və masaüstü vizual baxışı tamamlanmayıb.
- Mərhələ frontend prototipinin istifadəçi baxışıdır.

## Giriş başlığı və brauzer baxışı

- Giriş videosunun üzərinə böyük, iki sətirli “LEAVE REALITY ENTER YOUR WORLD” başlığı yerləşdirildi.
- Brauzer paketi ayrıca hazırlandı. Chrome-da başlıq, 1280 × 720 videonun sürüşdürmə ilə irəliləməsi və Skip Intro düyməsi yoxlanıldı.

## İdarə paneli və Supabase

- Frontend mərhələsindən idarə panelinə keçid istifadəçi tərəfindən təsdiqləndi.
- Təsdiqlənmiş şəxsi sayt ünvanı: https://pixel-arena.code-3953.chatgpt.site
- Saytın layihə ID-si: appgprj_6b1849cf7dc48191aed7b9c9491a62b5. Son təsdiqlənmiş yayımlama: appgdep_6b184c123220819197514bffed1c7eb5. Sürüşdürmə ana səhifədən girişə qayıtmağı dəstəkləyir.
- Bir aktiv Supabase layihəsi aşkarlandı: `kmyanpmarolowbpgdure`. Bu layihənin Pixel Arena üçün seçilməsi, admin rolları və giriş üsulu hələ təsdiqlənməyib.
- İlk buraxılış üçün təklif: `/admin` panelində bronlar, oyun yerləri, qiymətlər, arenada ödənişin qeydi, doluluq və gəlir. Turnirlər, kampaniyalar və oyunçu hesabları üçün əhatə qərarı gözlənilir.
- Mövcud rezervasiya qaydaları: qonaq hesab açmadan konkret oyun yeri seçə bilir və ödəniş arenada edilir. Məlumat modeli üzrə ilkin təklif: oyun zonaları, stansiyalar, tariflər, bronlar, ödəniş qeydləri və admin icazələri.
- Supabase-də dəyişiklik edilməyib. Mövcud sayt hələ sınaq bronlarından istifadə edir.

## Birinci inteqrasiya buraxılışı

- İstifadəçi seçilmiş Supabase layihəsini, sahib üçün tək admin hesabını, rezervasiyaları, oyun yerlərini, tarifləri, ödəniş qeydlərini, doluluğu və gəliri təsdiqlədi.
- `pixel_arena_initial` miqrasiyası seçilmiş layihədə tətbiq olundu. Verilənlər bazasında üst-üstə düşən bronlara məhdudiyyət, təkrar sorğuya eyni bron kodu, bronun məbləğinin saxlanılması və sahib icazəsinin ayrıca yoxlanması yaradılıb.
- Next.js server tətbiqində canlı rezervasiya API-si və `/admin` paneli işlənib. Admin bronları idarə edir, oyun yerlərini aktivləşdirir, tarifləri dəyişir və arenada alınan ödənişləri qeyd edir. Gəlir gün və ay üzrə göstərilir.
- Başlanğıc tariflər prototipdəki qiymətlərdir. Oyun yerləri ilkin olaraq bağlıdır. Bronlar Bakı vaxtı ilə 12:00–23:00 aralığında 1 və ya 3 saatlıqdır, 90 gün əvvəldən bron etmək mümkündür.
- Supabase-də geri qaytarılan sınaq tranzaksiyasında üst-üstə düşmə, qonşu saat, təkrar sorğu, qiymət yoxlaması, ödənişin təkrar qeydi, ödənişin ləğvi, gəlir hesabı və admin icazələri yoxlanıldı. Brauzerdə canlı tariflər və autentifikasiya olmadan admin girişinin bağlanması yoxlanıldı. Next.js yığımı və TypeScript yoxlaması keçdi.
- Sahib hesabı Supabase Auth-da yaradılıb və e-poçt ünvanı təsdiqlənib. Sahib icazəsi təsdiqlənmiş Auth hesabına bağlanıb. Verilənlər bazasında bir sahib olduğu və onun panel məlumatlarını oxuya bildiyi yoxlanılıb. Brauzerdə sahib hesabı ilə giriş-çıxış sınağı hələ tamamlanmayıb.
- Bron inteqrasiyasından əvvəlki frontend buraxılışı: appgdep_6b184c123220819197514bffed1c7eb5.

## Canlı rezervasiya

- Əsas sayt: https://pixel-arena.code-3953.chatgpt.site. Admin paneli: https://pixel-arena-admin-setup.code-3953.chatgpt.site/admin/login.
- Əsas saytın yayımlama ID-si: appgdep_6b1857ceb920819182df5b6f2a52ba3f. Hər iki sayt eyni Supabase layihəsini istifadə edir. Əsas sayt hamıya açıqdır. Admin saytı yalnız sahibə açıqdır.
- Sahib 9 oyun yerini, prototip tariflərini, 12:00–23:00 iş saatlarını və əsas saytın hamıya açılmasını təsdiqlədi. 4 PC, 3 PlayStation və 2 VR yeri aktivləşdirildi.
- Bronlar real vaxt mövcudluğuna əsaslanır. Müştərinin bronu idarə panelində seçilən tarix üzrə görünür. Ödəniş arenadadır.
- Verilənlər bazasının geri qaytarılmış sınaq tranzaksiyasında qonaq bronu sahib panelində göründü, toqquşan bron rədd edildi və eyni sorğunun təkrarı eyni kodu qaytardı. Canlı səhifə və API girişsiz açıldı, admin saytı isə giriş tələb etdi. Brauzerdə gələcək tarix üçün dörd boş PC yeri göstərildi.

## Turnirlər, oyunçular və oyun kataloqu

- İstifadəçinin seçiminə əsasən kampaniya, avtomatik endirim və açıq oyunçu girişi/özünəqeydiyyat yayıma daxil edilmədi.
- Sahib panelində https://pixel-arena-admin-setup.code-3953.chatgpt.site/admin/content ünvanına oyun kataloqu, turnir təqvimi və nəticələr, oyunçu qeydləri və xallar əlavə edildi. Oyunlar əlavə edilə, redaktə oluna, kataloqdan çıxarıla və geri qaytarıla bilir.
- Oyunçu qeydlərini sahib paneldən yaradır. Əsas sayt yalnız sahibin reytinq üçün seçdiyi, arxivdə olmayan oyunçuların ləqəbini və xalını göstərir. Turnir nəticəsi turnir tamamlananda görünür.
- Əsas sayt yayımlama ID-si: appgdep_6b185d15fd288191bfbe93cc13270999. Sahib paneli yayımlama ID-si: appgdep_6b185cfe477081919e65ecee26edeab3.
- Sınaq tranzaksiyasında oyunun əlavə edilməsi, çıxarılması və bərpası, nəticənin və reytinqin görünməsi, sahib icazəsi və kampaniya/özünəqeydiyyat yollarının bağlı olması yoxlanıldı. Canlı kataloqda əvvəlki 9 oyun və 9 aktiv bron yeri təsdiqləndi. Canlı admin məzmun səhifəsi giriş tələb edir.

## Rezervasiya düymələri və sayt məzmununun idarəsi

- İdarə panelində tarix sahəsi boş olanda bütün tarixlər üzrə ən yeni rezervasiyalar birinci göstərilir. Tarix filtri və gün üzrə göstəricilər saxlanılıb.
- Rezervasiyanı tamamlamaq, ləğv etmək və ödənişi qeyd etmək ayrıca POST marşrutundan işləyir. Aktiv ödənişi olan rezervasiyanı ləğv etmək üçün əvvəlcə ödəniş qeydi ləğv edilir.
- [Saytın bölmələri](https://pixel-arena-admin-setup.code-3953.chatgpt.site/admin/site-content) redaktorunda Bloqun giriş mətni, beş məqaləsi və mənbələri, Haqqımızda bölməsinin missiyası və imkanları, Əlaqə başlığı və mətni, telefon, e-poçt, ünvan, Instagram və xəritə keçidi redaktə edilir. Əlaqə forması sınaq rejimindədir.
- Supabase miqrasiyası `admin_reservations_and_site_copy` tətbiq olundu. Mövcud mətnlər başlanğıc məzmun kimi saxlanıldı və yazma icazəsi yalnız sahibə verildi.
- Əsas sayt yayımlama ID-si `appgdep_6b18646adde08191a86ed231ce827005`. Sahib paneli yayımlama ID-si `appgdep_6b18645b24288191998cdc1c3acd9124`.
- Geri qaytarılmış Supabase tranzaksiyasında tarix filtri, bütün tarixlər, ödəniş, tamamlama, ləğv və məzmun saxlaması yoxlanıldı. Hər iki saytın yığımı və TypeScript yoxlaması keçdi. Canlı Bloq, Haqqımızda, Əlaqə və məzmun API-si açıldı. Canlı admin redaktoru və hər iki POST marşrutu sessiya olmayanda girişə yönləndirdi.

## Ləğv edilmiş bronların silinməsi və məzmun redaktorunun genişləndirilməsi

- Ləğv olunmuş bronlarda təsdiqlə işləyən «Paneldən sil» düyməsi var. Silinən bron panel siyahısından çıxarılır və ödəniş tarixçəsi saxlanılır.
- Əlaqə məlumatı əsas səhifənin server cavabında Supabase-dən oxunur. Panel xətalı əlaqə sahəsini göstərir və daxil edilmiş məlumatları formada saxlayır. Əvvəlki cəhddə əlaqə sahələri Supabase-ə yazılmamışdı. İstifadəçi məlumatları paneldən özü daxil edəcəyini bildirdi.
- Haqqımızda redaktoru imkan kartlarını əlavə edib silir. Bloq redaktoru kateqoriya, mənbə və seçimə görə üz qabığı ilə məqalə əlavə edir. Silinən məqalə Bloqdan çıxır və birbaşa səhifəsi 404 qaytarır.
- `booking_removal_and_editorial_management` miqrasiyası tətbiq olundu. Geri qaytarılan SQL sınağında bronun silinməsi, aktiv bronun qorunması, sahib icazəsi, Əlaqə və imkan kartlarının dərc edilməsi, məqalənin əlavə olunması və silinməsi yoxlanıldı. Yığılmış Worker-lərdə admin formaları və əsas saytın məzmunu ayrıca sınaq məlumatı ilə yoxlanıldı. Canlı ana səhifə, Əlaqə, Haqqımızda, Bloq, mövcud məqalə və rezervasiya API-si açıldı.
- Əsas sayt yayımlaması `appgdep_6b18688a40348191896fb1e79f6c4873`. Sahib paneli yayımlaması `appgdep_6b1868790f3c8191a353c0925ea7cb34`.

## Scroll videosu və admin giriş ünvanı

- Hostinq Range sorğusuna bütün MP4 faylını qaytarırdı. Giriş videosunun sürüşdürmə ilə idarəsi brauzerin yerli video nüsxəsinə bağlandı. Video 1280 × 720 və 24 kadr/saniyə saxlanılaraq 10,24 MB-dan 5,04 MB-a endirildi. Brauzerdə sürüşdürmə ilə video 0-dan 3,15 saniyəyə irəlilədi və geri sürüşdürəndə 0-a qayıtdı.
- Şəxsi admin saytının kökü və əvvəlki `/admin` linki `/admin/login` ünvanına yönləndirir. E-poçt və şifrə qəbul olunduqdan və sahib icazəsi təsdiqləndikdən sonra panel `/admin/dashboard` ünvanında açılır. Sınaq girişində yanlış şifrə rədd edildi və uğurlu sahib girişi paneli açdı.
- Əsas sayt yayımlaması `appgdep_6b186e8ba1dc8191973ee174643d3291`. Sahib paneli yayımlaması `appgdep_6b186e8e5c10819184dda2fd4cf4d62f`.

## Əlaqə forması və e-poçt çatdırılması

- Əsas saytdakı forma `/api/contact` vasitəsilə xüsusi giriş açarı ilə qorunan `contact-delivery` Supabase funksiyasına göndərilir. Alıcı hər sorğuda paneldə saxlanılan Əlaqə e-poçtundan götürülür. Müştərinin ünvanı cavab ünvanı kimi ötürülür və mesaj bazada saxlanmır.
- `contact_delivery` və `contact_service_role_wrapper` miqrasiyaları tətbiq olundu. Göndəriş üçün vaxt pəncərəsi üzrə hədd var. Anonim verilənlər bazası girişi, düzgün və yanlış gateway açarı, alıcının seçilməsi və göndəriş həddi yoxlanıldı. Resend cavabları yerli sınaqda yoxlanıldı. Canlı formada yararsız və başqa mənşəli sorğular rədd edildi.
- Əsas sayt yayımlaması `appgdep_6b1870fe5c848191ba82b2a1f8567e4a`. Alıcı e-poçtu mövcuddur. Canlı çatdırılma üçün Supabase Edge Function Secrets bölməsinə `RESEND_API_KEY` və `CONTACT_FROM_EMAIL` əlavə edilməlidir. Real e-poçt göndərişi təsdiqlənməyib.

## Yalnız admin panelində mesajlar və müştəri rəyləri

- Əlaqə mesajları Supabase-də saxlanılır və yalnız sahibin admin panelindəki Mesajlar və rəylər bölməsində görünür. Məktub göndərişi tətbiqdən çıxarıldı və göndəriş xidməti tələb olunmur.
- Ana səhifədəki Rəylər bölməsində müştəri ad və ya ləqəb, qiymət və rəy mətni yaza bilər. Rəy təsdiq gözləyir. Sahib paneldən onu dərc edə və ya siyahıdan və saytdan silə bilər.
- `feedback_and_reviews` miqrasiyası tətbiq olundu və `contact-delivery` funksiyası 2-ci versiyaya yeniləndi. Geri qaytarılan Supabase sınağında mesajların məxfiliyi və təkrar göndəriş, rəyin gözləməsi, dərci və silinməsi yoxlanıldı. Hər iki saytın yığımı və TypeScript yoxlaması keçdi. Canlı Əlaqə və Rəylər açıldı, etibarsız göndərişlər rədd olundu və admin səhifəsi giriş tələb etdi.
- Əsas sayt yayımlaması `appgdep_6b18725297ac81919c02d150bc28eec5`. Sahib paneli yayımlaması `appgdep_6b1872445b488191a995584c9ae45dc1`.

## 2026-12-09 source recovery
Partial local folder recovered. Mobile frame request ordering and missing configuration guard updated. Live deployment unchanged. Latest hosted modules absent; production approval blocked.

## 2026-12-09 review recovery
Existing live Supabase project confirmed; public pa6_reviews, owner pa6_admin_feedback and pa6_moderate_review, and contact-delivery v2 inspected. Anonymous cannot invoke submit or admin moderation RPCs. Added reviews UI/API and owner-only admin reviews page to recovered source. Existing admin email/password auth retained, missing-config handling added. No live database/deployment writes. Gateway token must be configured securely. Production build blocked by unavailable npm dependencies; end-to-end tests not run.

## ZIP recovery: booking list and messages
Read-only live RPC definitions verified for pa3_admin_booking_list, pa4_remove_cancelled_booking and pa6_admin_feedback. Local code now uses paginated all-date booking list, cancelled booking removal with confirmation and owner-only message inbox. No database writes. npm ci --offline failed ENOTCACHED; no build or end-to-end verification. Contact submission and editorial/catalog integration remain incomplete. Do not deploy production.

## 2026-12-09 content and feedback recovery
Continued from user-authorized recovery archive. Added structured copy editors with add/remove rows and revision checks, game catalog archive/restore, tournaments and leaderboard editor, server-loaded public content and dynamic article paths, real contact submission gateway integration, review listing/submission and protected moderation. Public player demo button removed. Existing DB RPC definitions/privileges and Edge Function contract verified read-only; no database or deployment writes. Local syntax and isolated content/feedback tests passed. Full npm installation blocked ENOTCACHED/EAI_AGAIN; real admin login, CRUD, feedback and responsive checks not run. Existing gateway secret not recovered; secure host configuration needed. Verified target repository remains https://github.com/nuriyaa143/pixel-arena-live from prior connector inspection, no source push this stage. No verified new Vercel URL. Stage: integrated source candidate, verification and preview deployment incomplete.

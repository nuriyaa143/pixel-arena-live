# Pixel Arena

Next.js və TypeScript ilə hazırlanmış Azərbaycan dilli oyun mərkəzi saytı.

## Yerli baxış

Node.js 22 və ya daha yeni versiya ilə aşağıdakı əmrləri layihə qovluğunda işə salın.

```sh
npm ci
npm run dev
```

Sayt standart olaraq [localhost:3000](http://localhost:3000) ünvanında açılır. Yığım üçün `npm run build`, TypeScript yoxlaması üçün `npm run typecheck` işlədin.

## Prototipi sınamaq

- İlk girişdə videonu sürüşdürərək irəlilədin və ana səhifəyə keçin. Eyni baxışda yuxarı sürüşdürəndə girişə qayıda bilərsiniz. **Skip Intro** düyməsi dərhal keçir. Yeniləyəndə əsas səhifə görünür.
- Menyu ayrı səhifələrə aparır. **Oyun zonaları** kartını açanda oyunun təsviri və konsept illüstrasiyası görünür.
- **Rezervasiya et** düyməsindən zona, tarix, saat, müddət və konkret yeri seçin. Təsdiqdən sonra rezervasiya kodu görünür. Həmin tarix və saatı yenidən seçəndə bron edilmiş yer dolu göstərilir.
- **Qiymətlər** bölməsindən üç saatlıq paketi, **Turnirlər və liderlər** səhifəsindən nəticə filtrini, aylıq liderlər cədvəlini və oyunçu profilini açın.
- **Bloq** səhifəsində beş kateqoriyanı filtrləyin və məqalələrin sonundakı mənbələrə keçin. **Haqqımızda** bölməsində arenanın imkanlarına baxın.

Bronlar və tariflər Supabase-də saxlanılır. İdarə paneli `/admin`, giriş ekranı `/admin/login` ünvanındadır. Əvvəlki statik baxışda bronlar demo rejimində qalır. Turnirlər, oyunçu profili və rəylər hələ nümunə məlumatları göstərir.

## Tətbiq konfiqurasiyası

`SUPABASE_URL` və `SUPABASE_PUBLISHABLE_KEY` server mühitində verilir.
`ARENA_OWNER_EMAIL` sahibin ilkin qeydiyyat ekranını aktivləşdirir.
`ARENA_ADMIN_ORIGIN` ilkin hesab təsdiqi üçün tətbiqin HTTPS ünvanıdır və təsdiq
keçidinin Supabase Auth-da icazəli olması tələb olunur. Sahib icazəsi təsdiqlənmiş
Supabase Auth istifadəçisi ilə əlaqələndirilir. Admin yalnız arenada ödənilmiş
məbləği qeyd edir. Saat qurşağı Asia/Baku, bron saatları isə 12:00–23:00-dır.
Başlanğıc tariflər prototipdən götürülüb. Oyun yerləri sahib onları aktivləşdirənə
qədər bağlıdır.

## Vizual materiallar

Giriş videosu istifadəçinin təqdim etdiyi videodan hazırlanıb. Oyun şəkilləri konsept illüstrasiyalarıdır. Noto Sans şriftinin lisenziyası `public/fonts/OFL.txt` faylındadır.

## Əlaqə

Əlaqə kartlarındakı keçidləri aktivləşdirmək üçün yığımdan əvvəl
`NEXT_PUBLIC_ARENA_PHONE` (beynəlxalq format), `NEXT_PUBLIC_ARENA_EMAIL`
və `NEXT_PUBLIC_ARENA_INSTAGRAM` (istifadəçi adı) dəyərlərini təyin et.
Əlaqə forması prototipdə sahələri yoxlayır və sınaq bildirişi göstərir.
Canlı mesajların çatdırılması üçün təsdiqlənmiş alıcı və server inteqrasiyası tələb olunur.

## Rəylər və admin girişi (2026-12-09)
Ana səhifədə real rəylər `pa6_reviews` vasitəsilə oxunur. Rəy göndərişi mövcud `contact-delivery` Edge Function vasitəsilə həyata keçirilir; server mühitində `.env.example`-dəki parametrlər tələb olunur. Gateway tokeni məxfi saxlanmalıdır; arxivdə yoxdur. `/admin` yalnız Supabase Auth və `pa_is_owner` yoxlamasından sonra açılır. `/admin/reviews` bölməsində rəylər dərc edilir və təsdiqlə saytdan/paneldən silinir (mövcud bazada məntiqi silinmə). Mövcud bazaya yeni miqrasiya tətbiq edilməyib. Arxiv köhnə mənbədən bərpa olunub; digər canlı funksiyaların tam eyniliyi təsdiqlənməyib.

## Bərpa edilmiş məzmun və rəylər (2026-12-09)
`/admin/content` bölməsində məqalələr, Bloq, Haqqımızda, Əlaqə, oyun kataloqu, turnirlər və liderlər üçün ayrıca formalar var. Əsas sayt məlumatları Supabase-dən oxuyur. Əlaqə forması `/api/contact` vasitəsilə mövcud `contact-delivery` v2 funksiyasına mesaj göndərir; e-poçt göndərişi yoxdur. Ana səhifədə Rəylər, paneldə `/admin/reviews` və `/admin/messages` mövcuddur. Bütün yazma əməliyyatları sahib icazəsi tələb edir. `npm run test:content` məzmun və mock feedback sınaqlarını işə salır. Canlı sistemin tam sınağı və Vercel yayımı hələ aparılmayıb. Məxfi host parametrləri tələb olunur; `MIGRATION-STATUS.md` sənədində cari sınaq nəticələri və məhdudiyyətlər göstərilib.

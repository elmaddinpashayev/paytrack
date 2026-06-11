# Biznes qaydaları

## Hesablar və rollar

- İki rol: `USER` (yalnız öz məlumatları) və `ADMIN` (idarəetmə; maliyyə detallarını görmür).
- Hesab statusları:
  - `ACTIVE` — normal işləyir.
  - `SUSPENDED` — admin tərəfindən müvəqqəti dayandırılıb; daxil ola bilmir, məlumatları saxlanır.
  - `DEACTIVATED` — deaktiv; daxil ola bilmir.
- Status yalnız `ACTIVE` olduqda giriş mümkündür (`canSignIn`).
- Production-da admin hesab avtomatik yaradılmır; ilk admin DB-də rol yüksəltməsi ilə təyin olunur.

## Qeydiyyat və giriş

- E-poçt unikaldır; saxlanmadan əvvəl normallaşdırılır (trim + lowercase).
- Şifrə: min 8 simvol, ən azı bir hərf + bir rəqəm.
- Qeydiyyatla birlikdə default `UserPreference` yaradılır: `AZN`, `az`, `Asia/Baku`, həftə bazar ertəsindən, tema `SYSTEM`.
- Uğurlu girişdə `lastLoginAt` yenilənir.

## Şifrə əməliyyatları

- Sıfırlama linki 1 saat etibarlı, birdəfəlikdir.
- Şifrə dəyişmə cari şifrənin təsdiqini tələb edir.
- Hər iki halda istifadəçinin **digər bütün sessiyaları bağlanır** (cari sessiya qalır).

## Kateqoriyalar

- `SYSTEM` kateqoriyaları hamıya görünür, yalnız admin idarə edir (Mərhələ 4).
- `PERSONAL` kateqoriyaları yalnız sahibinə görünür.
- Eyni istifadəçidə eyni ad + eyni axın (`flow`) təkrarlana bilməz.
- Əməliyyatda istifadə olunmuş kateqoriya **silinmir, arxivlənir**: köhnə əməliyyatlar toxunulmaz qalır, yeni əməliyyat üçün seçilə bilmir.
- Kateqoriya axını: `EXPENSE`, `INCOME` və ya `BOTH` — əməliyyat növü ilə uyğun olmalıdır.

### Standart sistem kateqoriyaları

- **Xərc (13):** Market, Nəqliyyat, Restoran, Kommunal, Kirayə, Sağlamlıq, Təhsil, Geyim, Əyləncə, Səyahət, Abunəliklər, Hədiyyə, Digər
- **Gəlir (7):** Maaş, Bonus, Freelance, Satış, İnvestisiya gəliri, Hədiyyə, Digər gəlir

## Əməliyyatlar (Mərhələ 2-də UI)

- Növ: `EXPENSE` və ya `INCOME`; məbləğ müsbət `Decimal(12,2)`.
- Tarix məcburidir (təqvim günü), saat istəyə bağlıdır.
- Ödəniş üsulu istəyə bağlı: `CASH`, `CARD`, `BANK_TRANSFER`, `OTHER`.
- Silinmə soft delete-dir; silinmiş əməliyyat heç bir statistika və siyahıya düşmür.
- Bütün hesablamalar istifadəçinin saat qurşağına görə aparılır (default `Asia/Baku`).

## Büdcələr (Mərhələ 3-də UI)

- Ay + il üzrə: bir **ümumi** büdcə (`categoryId = null`) və kateqoriya başına bir büdcə.
- Büdcə yalnız xərcləri izləyir; gəlirlər büdcəyə sayılmır.

## Təkrarlanan əməliyyatlar (Mərhələ 3-də UI)

- İntervallar: gündəlik, həftəlik, aylıq, illik.
- İki rejim: `AUTO` (avtomatik yaradılır) və `CONFIRM` (istifadəçi təsdiqi ilə).
- `isPaused` ilə dayandırıla bilər; `nextRunAt` cron job-un seçim açarıdır.

## Lokalizasiya və format

- Standart dil: Azərbaycan dili; bütün UI mətnləri lüğətdədir, hardcode yoxdur.
- Valyuta: AZN, format `1.234,56 ₼` (`az-Latn-AZ`).
- Tarix formatı: `11 iyun 2026`.
- Həftə başlanğıcı istifadəçi seçimidir (default bazar ertəsi) — hesabat dövrlərinə təsir edəcək.

## Admin sərhədləri

- Admin görür: istifadəçi siyahısı, statuslar, qeydiyyat tarixləri, aqreqat saylar.
- Admin görmür: istifadəçilərin əməliyyatları, məbləğləri, büdcələri, kateqoriya seçimləri.
- Bütün admin əməliyyatları `AuditLog`-a yazılır.

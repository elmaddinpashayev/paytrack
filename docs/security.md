# Təhlükəsizlik

## Şifrələr

- **Argon2id** (`@node-rs/argon2`): 19 MiB yaddaş, timeCost 2, parallelism 1 — OWASP tövsiyəsi.
- Qayda: minimum 8 simvol, ən azı bir hərf və bir rəqəm (Azərbaycan hərfləri daxil).
- Şifrələr heç vaxt açıq mətn kimi saxlanmır, loglanmır və cavablara daxil edilmir.

## Sessiyalar

- Token: 32 bayt kriptoqrafik təsadüfi dəyər (`crypto.randomBytes`).
- Bazada yalnız **SHA-256 hash** saxlanır — baza sızsa belə tokenlər istifadə edilə bilməz.
- Cookie `paytrack_session`: `httpOnly`, `sameSite=lax`, production-da `secure`, 30 gün.
- Şifrə dəyişdirildikdə və ya sıfırlandıqda **bütün digər sessiyalar ləğv olunur**.
- İstifadəçi aktiv sessiyalarını görüb digərlərindən çıxa bilər.

## User enumeration müdafiəsi

- Login: yanlış e-poçt və yanlış şifrə **eyni** generic mesaj qaytarır (`auth.invalidCredentials`).
- Mövcud olmayan e-poçt üçün də **dummy Argon2 hash yoxlaması** aparılır — cavab vaxtı fərqlənmir (timing attack müdafiəsi).
- Forgot password: hesab olub-olmamasından asılı olmayaraq eyni cavab.
- Qeydiyyatda mövcud e-poçt xətası ümumi formada verilir.

## Şifrə sıfırlama

- Token 1 saat etibarlıdır, birdəfəlikdir (`usedAt`), bazada hash kimi saxlanır.
- Sıfırlama `$transaction` daxilində: yeni hash + token istifadə işarəsi + bütün sessiyaların silinməsi — ya hamısı, ya heç biri.

## CSRF

- `SameSite=Lax` cookie + state dəyişdirən bütün sorğularda `Origin` header-inin request host-u ilə yoxlanması (`02.csrf.ts`).

## IDOR / sahiblik

- Bütün resurs sorğuları **server sessiyasındakı `userId`** ilə filtrlənir (`ownsResource`), request body-dəki ID-yə etibar edilmir.
- `requireAuth` / `requireAdmin` hər qorunan endpoint-də çağırılır; route middleware yalnız UX qatıdır.

## Rate limiting

| Endpoint | Limit |
|---|---|
| Login | 5 cəhd / 15 dəq (IP + e-poçt) |
| Qeydiyyat | 3 / saat (IP) |
| Forgot password | 3 / saat (IP + e-poçt) |
| Reset/change password | 5 / 15 dəq |

Hazırda in-memory (serverless mühitdə instance-lokal). Production üçün Upstash Redis tövsiyə olunur — interfeys dəyişməz qalır.

## Rollar və admin sərhədi

- `ADMIN` istifadəçi idarəetməsi, sistem kateqoriyaları, audit jurnalı və parametrlərə girir.
- Admin **istifadəçilərin fərdi maliyyə məlumatlarını görmür** — admin API-ları yalnız aqreqat say statistikası qaytarır.
- `SUSPENDED` / `DEACTIVATED` hesablar daxil ola bilmir (`canSignIn`); status dəyişəndə mövcud sessiya növbəti sorğuda rədd edilir.

## HTTP başlıqları

`03.security-headers.ts`: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` minimal.

## Giriş validasiyası

- Hər endpoint Zod schema ilə yoxlayır (`validateBody`); client-dəki validasiya yalnız UX üçündür.
- E-poçt normallaşdırılır (trim + lowercase) — dublikat hesabların qarşısı alınır.
- Prisma parametrlənmiş sorğular işlədir — SQL injection riski yoxdur.

## Audit

`AuditLog` admin əməliyyatlarını qeyd edəcək (Mərhələ 4-də UI): kim, nə vaxt, hansı hədəf üzərində, IP/User-Agent ilə. Yazma util-i (`writeAuditLog`) hazırdır.

## Gizli məlumatlar

- `.env` git-ə düşmür (`.gitignore`); nümunə `.env.example`-dadır.
- `NUXT_AUTH_SECRET` ən azı 32 simvol olmalıdır.
- Server-only kod (`prisma`, `password`) yalnız `server/` qatındadır — client bundle-a sızmır.

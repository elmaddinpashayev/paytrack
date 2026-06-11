# Arxitektura

## Ümumi baxış

PayTrack — Nuxt 3 üzərində qurulmuş full-stack monolitik tətbiqdir. Frontend və backend eyni layihədə yaşayır; brauzer verilənlər bazasına **heç vaxt** birbaşa qoşulmur, bütün giriş Nitro server route-ları üzərindən gedir.

```
Brauzer ──HTTP──▶ Nuxt (Nitro) ──Prisma──▶ PostgreSQL
                    │
                    ├── server/middleware  (auth context, CSRF, headers)
                    ├── server/api         (REST endpoint-lər)
                    └── server/utils       (session, password, rateLimit, ...)
```

## Qovluq strukturu və qatlar

Layihə Nuxt `future.compatibilityVersion: 4` strukturu ilə qurulub:

| Qat | Qovluq | Məsuliyyət |
|---|---|---|
| Təqdimat | `app/` | Səhifələr, layoutlar, komponentlər, composable-lar, route middleware |
| Server | `server/` | API endpoint-lər, server middleware, server util-ləri |
| Ortaq | `shared/` | Həm client, həm server tərəfindən istifadə olunan kod: Zod schema-ları, i18n, format/permission util-ləri, API tipləri |
| Məlumat | `prisma/` | Sxem, migration-lar, seed |

**Qayda:** `shared/` qovluğunda yalnız mühitdən asılı olmayan kod saxlanır (DB, `process.env`, brauzer API-ları yoxdur). Server-only kod (`prisma`, `password`) yalnız `server/utils/`-dadır — bu, gizli məlumatların client bundle-a düşməsinin qarşısını alır.

## Sorğu axını (request lifecycle)

1. **`01.auth.ts`** — cookie-dəki sessiya tokenini hash-ləyib bazada axtarır, `event.context.auth` doldurur (yoxdursa `null`).
2. **`02.csrf.ts`** — state dəyişdirən metodlarda (`POST/PUT/PATCH/DELETE`) `Origin` header-ini request host-u ilə tutuşdurur.
3. **`03.security-headers.ts`** — `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` və s.
4. **Endpoint** — `validateBody` (Zod) → `requireAuth`/`requireAdmin` → biznes məntiq → `apiSuccess`/`apiError`.

## API cavab formatı

Bütün endpoint-lər vahid struktur qaytarır:

```ts
// Uğur
{ success: true, data: T }

// Xəta
{ success: false, error: { code: ErrorCode, message: string, fields?: Record<string,string> } }
```

`message` və `fields` dəyərləri lüğət açarlarıdır (`validation.passwordMin` kimi) — client tərəfdə `useT()` ilə tərcümə olunur. Bu, server cavablarını dildən asılı olmaqdan azad edir.

## Autentifikasiya arxitekturası

- **Sessiya modeli:** stateful, DB-də saxlanır. Token 32 baytlıq təsadüfi dəyərdir; bazada yalnız SHA-256 hash-i yazılır. Cookie: `paytrack_session`, `httpOnly`, `sameSite=lax`, 30 gün.
- **Niyə JWT yox?** Sessiyaları ani ləğv etmək tələbi var (şifrə dəyişəndə digər sessiyalar bağlanır, admin hesabı dayandıranda giriş kəsilir). Stateful sessiya bunu birbaşa təmin edir.
- **Client tərəf:** `useAuth()` composable `useState` ilə istifadəçini saxlayır; `app.vue`-da `callOnce(init)` SSR zamanı `/api/auth/me` çağırır.

## Route qorunması

| Middleware | Davranış |
|---|---|
| `auth` | Daxil olmayıbsa `/login?redirect=...` (yalnız `/` ilə başlayan təhlükəsiz redirect) |
| `guest` | Daxil olubsa `/app`-a yönləndirir |
| `admin` | `ADMIN` deyilsə 403 |

Route middleware UX üçündür; əsl qorunma serverdə `requireAuth`/`requireAdmin` ilə təkrarlanır.

## Lokalizasiya

Özəl, yüngül i18n: `shared/i18n/az.ts` lüğəti + type-safe `translate()` funksiyası. UI mətnləri komponentlərdə hardcode edilmir. Yeni dil = yeni lüğət faylı + qeydiyyat. `@nuxtjs/i18n` istifadə edilmədi, çünki Mərhələ 1-də tək dil var və route prefiksləri lazım deyil; gələcəkdə miqrasiya mümkündür.

## Tema

`useTheme()` composable: `LIGHT / DARK / SYSTEM`. Dəyər həm cookie-də (`paytrack_theme`, FOUC qarşısı üçün `app.vue`-dakı inline script oxuyur), həm də daxil olmuş istifadəçi üçün `UserPreference.theme`-də saxlanır.

## Genişlənmə nöqtələri (gələcək üçün hazır)

- **Hesablar/pul kisələri:** `Transaction`-a `accountId` sahəsi əlavə etmək kifayətdir — migration-lar buna mane olmur.
- **Çoxvalyutalılıq:** `currency` sahəsi artıq bütün pul modellərində var (`AZN` default).
- **E-poçt:** `EmailProvider` interfeysi; dev-də `ConsoleEmailProvider`, production-da env ilə real provayder.
- **Rate limiting:** `enforceRateLimit` interfeysi sabitdir; in-memory store Upstash Redis ilə əvəzlənə bilər.

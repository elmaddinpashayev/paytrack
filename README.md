# PayTrack 💼₼

Şəxsi xərc və maliyyə idarəetmə veb tətbiqi. Mobile-first, Azərbaycan dilində, AZN valyutası ilə.

> **Hazırkı vəziyyət: Mərhələ 1 (Təməl) tamamlanıb.** Autentifikasiya, rollar, sessiyalar, parametrlər, tema və admin statistikası işləkdir. Əməliyyatlar, kateqoriyalar və dashboard statistikası Mərhələ 2-də hazırlanacaq.

## Texnologiyalar

| Sahə | Texnologiya |
|---|---|
| Frontend | Nuxt 3 (compatibility v4), Vue 3, Composition API, TypeScript strict |
| Stil | Tailwind CSS v4, custom UI komponentləri |
| Backend | Nuxt server routes (Nitro), REST üslubu |
| Verilənlər bazası | PostgreSQL + Prisma ORM |
| Validasiya | Zod (client + server) |
| Autentifikasiya | Cookie əsaslı sessiya, Argon2id şifrə hash-i |
| Test | Vitest (unit), Playwright (E2E — Mərhələ 5) |
| Alətlər | pnpm, ESLint, Prettier |
| Deployment | Vercel |

## Qovluq strukturu

```
paytrack/
├── app/                  # Nuxt frontend (compatibility v4 strukturu)
│   ├── components/ui/    # UiButton, UiInput, UiCard, UiAlert
│   ├── composables/      # useAuth, useTheme, useT
│   ├── layouts/          # default, auth, app, admin
│   ├── middleware/       # auth, guest, admin
│   └── pages/            # səhifələr
├── server/
│   ├── api/              # REST endpoint-lər (auth, profile, admin)
│   ├── middleware/       # auth context, CSRF, security headers
│   └── utils/            # prisma, session, password, rateLimit, email, audit
├── shared/               # Client + server ortaq kod
│   ├── i18n/             # Lokalizasiya lüğətləri (az)
│   ├── validation/       # Zod schema-ları
│   └── utils/            # format, permissions, api tipləri
├── prisma/               # schema, migrations, seed
├── tests/unit/           # Vitest testləri
└── docs/                 # Texniki sənədlər
```

## İlkin tələblər

- Node.js 20+
- pnpm 9+
- PostgreSQL 14+ (lokal və ya hosted)

## Lokal quraşdırma

```bash
# 1. Asılılıqları quraşdır
pnpm install

# 2. Environment fayllarını hazırla
cp .env.example .env
# .env faylında NUXT_AUTH_SECRET dəyərini doldur
# Neon/Vercel POSTGRES_URL və POSTGRES_URL_NON_POOLING dəyərlərini avtomatik verir

# 3. Migration-ları işə sal
pnpm prisma:migrate:dev

# 4. İlkin məlumatları yüklə
pnpm prisma:seed

# 5. Development serveri başlat
pnpm dev
```

Tətbiq `http://localhost:3000` ünvanında açılacaq.

### NUXT_AUTH_SECRET yaratmaq

```bash
openssl rand -base64 32
```

## Environment variable-lar

| Dəyişən | Təsvir |
|---|---|
| `POSTGRES_URL` | Neon/Vercel pooled PostgreSQL connection string |
| `POSTGRES_URL_NON_POOLING` | Neon/Vercel birbaşa qoşulma (migration-lar üçün) |
| `NUXT_AUTH_SECRET` | Sessiya token hash-i üçün gizli açar (min 32 simvol) |
| `NUXT_PUBLIC_APP_URL` | Tətbiqin tam URL-i (məs. `http://localhost:3000`) |
| `NODE_ENV` | `development` / `production` |
| `NUXT_EMAIL_PROVIDER` | `console` (dev) və ya production provayder |
| `NUXT_EMAIL_FROM` | Göndərən e-poçt ünvanı |
| `NUXT_CRON_SECRET` | Qorunan job endpoint-ləri üçün (Mərhələ 3) |

## Development login məlumatları

Seed yalnız `NODE_ENV` production **olmadıqda** bu hesabları yaradır:

| Rol | E-poçt | Şifrə |
|---|---|---|
| Admin | `admin@paytrack.dev` | `Admin1234` |
| İstifadəçi | `user@paytrack.dev` | `User1234` |

**Production-da standart admin avtomatik yaradılmır.**

## İlk admin hesabının yaradılması (production)

1. Tətbiqdə normal qaydada qeydiyyatdan keçin.
2. Birbaşa verilənlər bazasında rolu yüksəldin:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'siz@domain.az';
```

## Komandalar

```bash
pnpm dev                 # Development server
pnpm build               # Production build
pnpm lint                # ESLint
pnpm typecheck           # TypeScript yoxlaması
pnpm test                # Unit testlər
pnpm test:e2e            # E2E testlər (Mərhələ 5)
pnpm prisma:migrate      # Migration deploy (production)
pnpm prisma:migrate:dev  # Migration dev (lokal)
pnpm prisma:seed         # İlkin məlumatlar
pnpm db:reset            # YALNIZ DEV: bazanı sıfırla
```

## Təhlükəsizlik qeydləri

- Şifrələr Argon2id ilə hash olunur, heç vaxt açıq saxlanmır və loglanmır.
- Sessiya tokenləri bazada SHA-256 hash kimi saxlanır; cookie `httpOnly`, `sameSite=lax`, production-da `secure`.
- Sahiblik yoxlamaları HƏMİŞƏ server sessiyası üzərindən aparılır (IDOR müdafiəsi).
- Login/qeydiyyat/şifrə sıfırlama endpoint-lərində rate limiting var.
- Adminlər istifadəçilərin maliyyə detallarını görə bilmir.
- Ətraflı: [docs/security.md](docs/security.md)

## Məlumat saxlama strategiyası

`Transaction`, `User` və `RecurringTransaction` modellərində **soft delete** (`deletedAt`) istifadə olunur. Silinmiş qeydlər heç bir hesablamaya və siyahıya daxil edilmir. İstifadədə olan kateqoriyalar silinmir, arxivlənir (`archivedAt`). Hesabın tam silinməsi funksiyası Mərhələ 3-də (Məlumatlar səhifəsi) hazırlanacaq.

## Mövcud məhdudiyyətlər

- Rate limiter in-memory işləyir — Vercel serverless-də hər instance ayrıdır. Production üçün Upstash Redis tövsiyə olunur (interfeys hazırdır).
- E-poçt göndərmə dev rejimində konsola yazılır; production provayderi env ilə qoşulur.
- Onboarding axını Mərhələ 2-də əlavə olunacaq.

## İnkişaf planı

- **Mərhələ 2:** Əməliyyatlar (CRUD, filtrlər, axtarış), kateqoriyalar, dashboard statistikası, alt naviqasiyanın tam aktivləşməsi.
- **Mərhələ 3:** Büdcələr, hesabatlar, CSV/JSON export, təkrarlanan əməliyyatlar, məlumat silmə.
- **Mərhələ 4:** Admin paneli (istifadəçi idarəetməsi, sistem kateqoriyaları, audit jurnalı, parametrlər).
- **Mərhələ 5:** E2E testlər, accessibility audit, Vercel deployment.

Digər sənədlər: [architecture](docs/architecture.md) · [database](docs/database.md) · [security](docs/security.md) · [business-rules](docs/business-rules.md) · [deployment](docs/deployment.md)

# Deployment (Vercel)

## İlkin tələblər

- Vercel hesabı
- Hosted PostgreSQL: **Neon**, **Supabase** və ya **Vercel Postgres** (hamısı pgBouncer/pooling dəstəkləyir)

## 1. Verilənlər bazası

Neon nümunəsi:

1. Yeni layihə yaradın → connection string-ləri götürün.
2. **Pooled** string → `DATABASE_URL` (sorğular üçün).
3. **Direct** string → `DIRECT_URL` (migration-lar üçün).

## 2. Vercel layihəsi

1. Repo-nu Vercel-ə import edin (framework: **Nuxt.js** avtomatik tanınır).
2. Build komandası default qalır (`pnpm build`); `postinstall` skripti `nuxt prepare && prisma generate` işlədir.
3. Migration-ların deploy zamanı işləməsi üçün Build Command-i belə dəyişin:

```
pnpm prisma:migrate && pnpm build
```

## 3. Environment variable-lar

Vercel → Settings → Environment Variables:

| Dəyişən | Dəyər |
|---|---|
| `DATABASE_URL` | Pooled PostgreSQL string |
| `DIRECT_URL` | Direct PostgreSQL string |
| `AUTH_SECRET` | `openssl rand -base64 32` nəticəsi |
| `APP_URL` | `https://<domain>` (CSRF Origin yoxlaması üçün vacib) |
| `NODE_ENV` | `production` |
| `EMAIL_PROVIDER` | production provayder (hazır olana qədər `console`) |
| `EMAIL_FROM` | `noreply@<domain>` |
| `CRON_SECRET` | təsadüfi gizli dəyər (Mərhələ 3 cron üçün) |

## 4. İlkin məlumatlar

Production bazasına seed lokal maşından işlədilir:

```bash
DATABASE_URL="<direct-url>" DIRECT_URL="<direct-url>" NODE_ENV=production pnpm prisma:seed
```

`NODE_ENV=production` olduğu üçün yalnız sistem kateqoriyaları və `AppSetting`-lər yaranır, dev hesablar yaranmır.

## 5. İlk admin

Normal qeydiyyatdan keçin, sonra SQL ilə rolu yüksəldin:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'siz@domain.az';
```

## Yoxlama siyahısı (go-live)

- [ ] `APP_URL` real domenlə üst-üstə düşür (əks halda bütün POST sorğuları CSRF-də kəsiləcək)
- [ ] `AUTH_SECRET` unikal və gizlidir
- [ ] Migration-lar uğurla keçib (`prisma migrate deploy` logları)
- [ ] Seed işlədilib (sistem kateqoriyaları mövcuddur)
- [ ] İlk admin təyin olunub
- [ ] Cookie-lər `secure` flag-ı ilə gəlir (HTTPS)

## Məlum serverless məhdudiyyətləri

- **Rate limiter in-memory-dir** — hər serverless instance ayrı sayğac saxlayır. Real qorunma üçün Upstash Redis qoşun (`server/utils/rateLimit.ts` interfeysi dəyişmir).
- **Prisma + pgBouncer:** `DATABASE_URL` pooled olmalıdır; `DIRECT_URL` yalnız migration üçündür.
- **Cold start:** Argon2 native modulu ilk sorğuda bir qədər gecikmə yarada bilər — normaldır.

## Lokal production yoxlaması

```bash
pnpm build
node .output/server/index.mjs
```

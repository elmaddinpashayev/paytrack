# Deployment (Vercel)

## İlkin tələblər

- Vercel hesabı
- Hosted PostgreSQL: **Neon**, **Supabase** və ya **Vercel Postgres** (hamısı pgBouncer/pooling dəstəkləyir)

## 1. Verilənlər bazası

Neon nümunəsi:

1. Yeni layihə yaradın → connection string-ləri götürün.
2. **Pooled** string → `POSTGRES_URL` (sorğular üçün).
3. **Direct** string → `POSTGRES_URL_NON_POOLING` (migration-lar üçün).

## 2. Vercel layihəsi

1. Repo-nu Vercel-ə import edin (framework: **Nuxt.js** avtomatik tanınır).
2. Build komandası üçün `vercel-build` skripti migration-ları deploy edib Nuxt build işlədir.
3. Vercel Build Command-i belə saxlayın:

```
pnpm vercel-build
```

## 3. Environment variable-lar

Vercel → Settings → Environment Variables:

| Dəyişən | Dəyər |
|---|---|
| `POSTGRES_URL` | Neon/Vercel avtomatik pooled PostgreSQL string |
| `POSTGRES_URL_NON_POOLING` | Neon/Vercel avtomatik direct PostgreSQL string |
| `NUXT_AUTH_SECRET` | `openssl rand -base64 32` nəticəsi |
| `NUXT_PUBLIC_APP_URL` | `https://<domain>` |
| `NODE_ENV` | `production` |
| `NUXT_EMAIL_PROVIDER` | production provayder (hazır olana qədər `console`) |
| `NUXT_EMAIL_FROM` | `noreply@<domain>` |
| `NUXT_CRON_SECRET` | təsadüfi gizli dəyər (Mərhələ 3 cron üçün) |

## 4. İlkin məlumatlar

Production bazasına seed lokal maşından işlədilir:

```bash
POSTGRES_URL="<direct-url>" POSTGRES_URL_NON_POOLING="<direct-url>" NODE_ENV=production pnpm prisma:seed
```

`NODE_ENV=production` olduğu üçün yalnız sistem kateqoriyaları və `AppSetting`-lər yaranır, dev hesablar yaranmır.

## 5. İlk admin

Normal qeydiyyatdan keçin, sonra SQL ilə rolu yüksəldin:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'siz@domain.az';
```

## Yoxlama siyahısı (go-live)

- [ ] `NUXT_PUBLIC_APP_URL` real domenlə üst-üstə düşür
- [ ] `NUXT_AUTH_SECRET` unikal və gizlidir
- [ ] Migration-lar uğurla keçib (`prisma migrate deploy` logları)
- [ ] Seed işlədilib (sistem kateqoriyaları mövcuddur)
- [ ] İlk admin təyin olunub
- [ ] Cookie-lər `secure` flag-ı ilə gəlir (HTTPS)

## Məlum serverless məhdudiyyətləri

- **Rate limiter in-memory-dir** — hər serverless instance ayrı sayğac saxlayır. Real qorunma üçün Upstash Redis qoşun (`server/utils/rateLimit.ts` interfeysi dəyişmir).
- **Prisma + pgBouncer:** `POSTGRES_URL` pooled olmalıdır; `POSTGRES_URL_NON_POOLING` yalnız migration üçündür.
- **Cold start:** Argon2 native modulu ilk sorğuda bir qədər gecikmə yarada bilər — normaldır.

## Lokal production yoxlaması

```bash
pnpm build
node .output/server/index.mjs
```

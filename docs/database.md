# Verilənlər bazası

PostgreSQL + Prisma. Sxem: `prisma/schema.prisma`. Bütün dəyişikliklər migration ilə aparılır (`prisma/migrations/`).

## Modellər

| Model | Təyinat |
|---|---|
| `User` | Hesab: rol (`USER/ADMIN`), status (`ACTIVE/SUSPENDED/DEACTIVATED`), soft delete |
| `Session` | DB-də saxlanan sessiyalar; token yalnız SHA-256 hash kimi |
| `PasswordResetToken` | Birdəfəlik, vaxtı məhdud (1 saat) sıfırlama tokenləri |
| `UserPreference` | Valyuta, dil, saat qurşağı, həftə başlanğıcı, tema (1:1 User) |
| `Category` | `SYSTEM` (ümumi, `slug` ilə) və `PERSONAL` (istifadəçiyə bağlı) |
| `Transaction` | Xərc/gəlir qeydi; `Decimal(12,2)`, soft delete |
| `Tag` / `TransactionTag` | İstifadəçi teqləri, çox-çox əlaqə |
| `Budget` | Aylıq ümumi (`categoryId = null`) və ya kateqoriya büdcəsi |
| `RecurringTransaction` | Təkrarlanan əməliyyat şablonları (`AUTO/CONFIRM` rejimləri) |
| `AuditLog` | Admin əməliyyatlarının jurnalı |
| `AppSetting` | Açar-dəyər sistem parametrləri (JSON) |

## Əsas dizayn qərarları

**Pul tipi.** `Decimal(12,2)` — float yuvarlaqlaşdırma xətalarını istisna edir. Maksimum dəyər ~10 milyard, AZN üçün kifayətdir. Client-server arasında məbləğlər string kimi ötürülür.

**Soft delete.** `Transaction`, `User`, `RecurringTransaction` modellərində `deletedAt`. Bütün sorğular `deletedAt: null` filtri ilə işləyir; `deletedAt` üzrə indeks var.

**Kateqoriya arxivləmə.** Əməliyyatda istifadə olunmuş kateqoriya silinə bilməz (`Transaction.categoryId` FK `onDelete: Restrict`). Əvəzində `archivedAt` qoyulur — köhnə əməliyyatlar kateqoriyasını saxlayır, yeni əməliyyatlarda arxivlənmiş kateqoriya seçilə bilmir.

**SYSTEM vs PERSONAL kateqoriyalar.** `SYSTEM` qeydlərində `userId = null`, sabit `slug` var (seed idempotentliyi üçün). `PERSONAL` qeydlərində `@@unique([userId, name, flow])` — eyni istifadəçi eyni adlı, eyni axınlı iki kateqoriya yarada bilməz.

**Tarix sahələri.** `transactionDate` `@db.Date` (saat qurşağından asılı olmayan təqvim günü), `transactionTime` isə istəyə bağlı `"HH:mm"` string-dir. Statistika hesablamaları istifadəçinin saat qurşağına (`Asia/Baku` default) görə aparılacaq.

**Budget unikallığı.** `@@unique([userId, year, month, categoryId])` — bir ay üçün bir ümumi və hər kateqoriya üçün bir büdcə.

## İndekslər

Ən tez-tez işlənəcək sorğulara uyğun:

- `Transaction(userId, transactionDate)` — siyahı və dövr filtri
- `Transaction(userId, type)` — xərc/gəlir ayrımı
- `Session(tokenHash)` unique — hər sorğuda sessiya axtarışı
- `RecurringTransaction(nextRunAt)` — cron job seçimi
- `AuditLog(createdAt)` — jurnal səhifələmə

## Migration qaydaları

```bash
# Lokal inkişaf: sxem dəyişikliyindən sonra
pnpm prisma:migrate:dev --name <ad>

# Production deploy (Vercel build addımında)
pnpm prisma:migrate
```

İlkin migration (`20260611000000_init`) sxemlə tam uyğundur. `POSTGRES_URL_NON_POOLING` migration-lar üçün pooler-siz birbaşa qoşulmadır (Neon/Vercel pgBouncer ilə işləyərkən vacibdir).

## Seed

`prisma/seed.ts` idempotentdir (upsert):

1. 13 xərc + 7 gəlir sistem kateqoriyası (slug üzrə upsert)
2. `AppSetting` default-ları
3. **Yalnız qeyri-production:** dev admin + dev istifadəçi, nümunə əməliyyatlar, büdcələr, bir təkrarlanan əməliyyat

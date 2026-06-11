// İlkin məlumatlar (seed).
// Development istifadəçiləri YALNIZ NODE_ENV production olmadıqda yaradılır.
// Production-da standart admin avtomatik yaradılmır — README-dəki
// "İlk admin hesabının yaradılması" bölməsinə baxın.

import { PrismaClient, Prisma } from '@prisma/client'
import { hash } from '@node-rs/argon2'

const prisma = new PrismaClient()

const ARGON2_OPTIONS = {
  memoryCost: 19456, // 19 MiB
  timeCost: 2,
  parallelism: 1,
}

interface SystemCategorySeed {
  slug: string
  name: string
  icon: string
  color: string
  flow: 'EXPENSE' | 'INCOME'
  sortOrder: number
}

const EXPENSE_CATEGORIES: Omit<SystemCategorySeed, 'flow'>[] = [
  { slug: 'market', name: 'Market', icon: 'shopping-cart', color: '#2e7d63', sortOrder: 1 },
  { slug: 'neqliyyat', name: 'Nəqliyyat', icon: 'bus', color: '#3b82f6', sortOrder: 2 },
  { slug: 'restoran', name: 'Restoran', icon: 'utensils', color: '#f59e0b', sortOrder: 3 },
  { slug: 'kommunal', name: 'Kommunal', icon: 'bolt', color: '#eab308', sortOrder: 4 },
  { slug: 'kiraye', name: 'Kirayə', icon: 'home', color: '#8b5cf6', sortOrder: 5 },
  { slug: 'saglamliq', name: 'Sağlamlıq', icon: 'heart-pulse', color: '#ef4444', sortOrder: 6 },
  { slug: 'tehsil', name: 'Təhsil', icon: 'graduation-cap', color: '#0ea5e9', sortOrder: 7 },
  { slug: 'geyim', name: 'Geyim', icon: 'shirt', color: '#ec4899', sortOrder: 8 },
  { slug: 'eylence', name: 'Əyləncə', icon: 'gamepad', color: '#a855f7', sortOrder: 9 },
  { slug: 'seyahet', name: 'Səyahət', icon: 'plane', color: '#14b8a6', sortOrder: 10 },
  { slug: 'abunelikler', name: 'Abunəliklər', icon: 'repeat', color: '#6366f1', sortOrder: 11 },
  { slug: 'hediyye-xerc', name: 'Hədiyyə', icon: 'gift', color: '#f97316', sortOrder: 12 },
  { slug: 'diger-xerc', name: 'Digər', icon: 'circle-ellipsis', color: '#737373', sortOrder: 13 },
]

const INCOME_CATEGORIES: Omit<SystemCategorySeed, 'flow'>[] = [
  { slug: 'maas', name: 'Maaş', icon: 'banknote', color: '#2e7d63', sortOrder: 1 },
  { slug: 'bonus', name: 'Bonus', icon: 'star', color: '#f59e0b', sortOrder: 2 },
  { slug: 'freelance', name: 'Freelance', icon: 'laptop', color: '#0ea5e9', sortOrder: 3 },
  { slug: 'satis', name: 'Satış', icon: 'tag', color: '#8b5cf6', sortOrder: 4 },
  { slug: 'investisiya-geliri', name: 'İnvestisiya gəliri', icon: 'trending-up', color: '#14b8a6', sortOrder: 5 },
  { slug: 'hediyye-gelir', name: 'Hədiyyə', icon: 'gift', color: '#ec4899', sortOrder: 6 },
  { slug: 'diger-gelir', name: 'Digər gəlir', icon: 'circle-ellipsis', color: '#737373', sortOrder: 7 },
]

async function seedSystemCategories() {
  const all: SystemCategorySeed[] = [
    ...EXPENSE_CATEGORIES.map((c) => ({ ...c, flow: 'EXPENSE' as const })),
    ...INCOME_CATEGORIES.map((c) => ({ ...c, flow: 'INCOME' as const })),
  ]

  for (const cat of all) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        icon: cat.icon,
        color: cat.color,
        flow: cat.flow,
        sortOrder: cat.sortOrder,
      },
      create: {
        kind: 'SYSTEM',
        slug: cat.slug,
        name: cat.name,
        icon: cat.icon,
        color: cat.color,
        flow: cat.flow,
        sortOrder: cat.sortOrder,
        isActive: true,
      },
    })
  }

  console.log(`✔ ${all.length} sistem kateqoriyası hazırdır`)
}

async function seedAppSettings() {
  const defaults: { key: string; value: Prisma.InputJsonValue }[] = [
    { key: 'defaultCurrency', value: 'AZN' },
    { key: 'registrationOpen', value: true },
    { key: 'maintenanceMessage', value: '' },
    { key: 'supportedLocales', value: ['az'] },
    { key: 'supportedCurrencies', value: ['AZN'] },
  ]

  for (const setting of defaults) {
    await prisma.appSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    })
  }

  console.log('✔ Tətbiq parametrləri hazırdır')
}

async function seedDevUsers() {
  if (process.env.NODE_ENV === 'production') {
    console.log('ℹ Production mühiti: development hesabları yaradılmadı')
    return
  }

  const adminPassword = await hash('Admin1234', ARGON2_OPTIONS)
  const userPassword = await hash('User1234', ARGON2_OPTIONS)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@paytrack.dev' },
    update: {},
    create: {
      name: 'Dev Admin',
      email: 'admin@paytrack.dev',
      passwordHash: adminPassword,
      role: 'ADMIN',
      status: 'ACTIVE',
      preference: { create: {} },
    },
  })

  const user = await prisma.user.upsert({
    where: { email: 'user@paytrack.dev' },
    update: {},
    create: {
      name: 'Dev İstifadəçi',
      email: 'user@paytrack.dev',
      passwordHash: userPassword,
      role: 'USER',
      status: 'ACTIVE',
      preference: { create: {} },
    },
  })

  console.log('✔ Development hesabları hazırdır')
  return { admin, user }
}

async function seedSampleData(userId: string) {
  const existing = await prisma.transaction.count({ where: { userId } })
  if (existing > 0) {
    console.log('ℹ Nümunə əməliyyatlar artıq mövcuddur, ötürüldü')
    return
  }

  const bySlug = async (slug: string) => {
    const cat = await prisma.category.findUnique({ where: { slug } })
    if (!cat) throw new Error(`Kateqoriya tapılmadı: ${slug}`)
    return cat.id
  }

  const market = await bySlug('market')
  const neqliyyat = await bySlug('neqliyyat')
  const restoran = await bySlug('restoran')
  const kiraye = await bySlug('kiraye')
  const maas = await bySlug('maas')

  const today = new Date()
  const day = (offset: number) => {
    const d = new Date(today)
    d.setDate(d.getDate() - offset)
    d.setUTCHours(0, 0, 0, 0)
    return d
  }

  await prisma.transaction.createMany({
    data: [
      { userId, type: 'INCOME', amount: new Prisma.Decimal('1500.00'), categoryId: maas, transactionDate: day(10), note: 'Aylıq maaş', paymentMethod: 'BANK_TRANSFER' },
      { userId, type: 'EXPENSE', amount: new Prisma.Decimal('450.00'), categoryId: kiraye, transactionDate: day(9), note: 'Mənzil kirayəsi', paymentMethod: 'BANK_TRANSFER' },
      { userId, type: 'EXPENSE', amount: new Prisma.Decimal('86.40'), categoryId: market, transactionDate: day(5), note: 'Həftəlik bazarlıq', paymentMethod: 'CARD' },
      { userId, type: 'EXPENSE', amount: new Prisma.Decimal('12.50'), categoryId: neqliyyat, transactionDate: day(3), note: 'Taksi', paymentMethod: 'CASH' },
      { userId, type: 'EXPENSE', amount: new Prisma.Decimal('34.00'), categoryId: restoran, transactionDate: day(1), note: 'Nahar', paymentMethod: 'CARD' },
    ],
  })

  const now = new Date()
  await prisma.budget.createMany({
    data: [
      { userId, year: now.getFullYear(), month: now.getMonth() + 1, categoryId: null, amount: new Prisma.Decimal('1000.00') },
      { userId, year: now.getFullYear(), month: now.getMonth() + 1, categoryId: market, amount: new Prisma.Decimal('300.00') },
    ],
    skipDuplicates: true,
  })

  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  await prisma.recurringTransaction.create({
    data: {
      userId,
      type: 'EXPENSE',
      amount: new Prisma.Decimal('450.00'),
      categoryId: kiraye,
      note: 'Aylıq kirayə',
      paymentMethod: 'BANK_TRANSFER',
      interval: 'MONTHLY',
      mode: 'CONFIRM',
      startDate: day(9),
      nextRunAt: nextMonth,
      lastRunAt: day(9),
    },
  })

  console.log('✔ Nümunə əməliyyatlar, büdcələr və təkrarlanan əməliyyat hazırdır')
}

async function main() {
  await seedSystemCategories()
  await seedAppSettings()
  const users = await seedDevUsers()
  if (users) {
    await seedSampleData(users.user.id)
  }
  console.log('✔ Seed tamamlandı')
}

main()
  .catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

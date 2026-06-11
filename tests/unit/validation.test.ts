import { describe, it, expect } from 'vitest'
import {
  normalizeEmail,
  registerSchema,
  loginSchema,
  passwordSchema,
} from '#shared/validation/auth'

describe('normalizeEmail', () => {
  it('boşluqları kəsir və kiçik hərflərə çevirir', () => {
    expect(normalizeEmail('  Khadija@Example.COM ')).toBe('khadija@example.com')
  })
})

describe('passwordSchema', () => {
  it('8 simvoldan qısa şifrəni rədd edir', () => {
    expect(passwordSchema.safeParse('Ab1').success).toBe(false)
  })

  it('yalnız hərflərdən ibarət şifrəni rədd edir', () => {
    expect(passwordSchema.safeParse('abcdefgh').success).toBe(false)
  })

  it('yalnız rəqəmlərdən ibarət şifrəni rədd edir', () => {
    expect(passwordSchema.safeParse('12345678').success).toBe(false)
  })

  it('hərf + rəqəm kombinasiyasını qəbul edir', () => {
    expect(passwordSchema.safeParse('parol1234').success).toBe(true)
  })

  it('Azərbaycan hərfli şifrəni qəbul edir', () => {
    expect(passwordSchema.safeParse('şifrə1234').success).toBe(true)
  })
})

describe('registerSchema', () => {
  const valid = {
    name: 'Khadija',
    email: 'Khadija@Example.com',
    password: 'parol1234',
    passwordConfirm: 'parol1234',
  }

  it('düzgün məlumatı qəbul edir və e-poçtu normallaşdırır', () => {
    const result = registerSchema.safeParse(valid)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.email).toBe('khadija@example.com')
    }
  })

  it('şifrə təsdiqi uyğun gəlməyəndə rədd edir', () => {
    const result = registerSchema.safeParse({
      ...valid,
      passwordConfirm: 'fərqli1234',
    })
    expect(result.success).toBe(false)
  })

  it('qısa adı rədd edir', () => {
    expect(registerSchema.safeParse({ ...valid, name: 'A' }).success).toBe(
      false,
    )
  })

  it('etibarsız e-poçtu rədd edir', () => {
    expect(
      registerSchema.safeParse({ ...valid, email: 'yanlış' }).success,
    ).toBe(false)
  })
})

describe('loginSchema', () => {
  it('boş şifrəni rədd edir', () => {
    expect(
      loginSchema.safeParse({ email: 'a@b.com', password: '' }).success,
    ).toBe(false)
  })

  it('düzgün giriş məlumatını qəbul edir', () => {
    expect(
      loginSchema.safeParse({ email: 'a@b.com', password: 'parol1234' })
        .success,
    ).toBe(true)
  })
})

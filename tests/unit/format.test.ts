import { describe, it, expect } from 'vitest'
import { formatMoney, formatDate } from '#shared/utils/format'

describe('formatMoney', () => {
  it('AZN məbləğini ₼ simvolu ilə formatlayır', () => {
    const result = formatMoney(1234.5)
    expect(result).toContain('₼')
    expect(result).toContain('1.234,50')
  })

  it('string məbləği qəbul edir', () => {
    expect(formatMoney('86.40')).toContain('86,40')
  })

  it('həmişə iki onluq rəqəm göstərir', () => {
    expect(formatMoney(10)).toContain('10,00')
  })

  it('etibarsız dəyər üçün — qaytarır', () => {
    expect(formatMoney('abc')).toBe('—')
    expect(formatMoney(NaN)).toBe('—')
  })

  it('digər valyutalar üçün valyuta kodunu göstərir', () => {
    expect(formatMoney(5, 'USD')).toContain('USD')
  })
})

describe('formatDate', () => {
  it('tarixi Azərbaycan dilində formatlayır', () => {
    const result = formatDate('2026-06-11T00:00:00Z')
    expect(result).toContain('2026')
    expect(result).toContain('iyun')
  })

  it('etibarsız tarix üçün — qaytarır', () => {
    expect(formatDate('not-a-date')).toBe('—')
  })
})

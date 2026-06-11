import { describe, it, expect } from 'vitest'
import { canSignIn, isAdmin, ownsResource } from '#shared/utils/permissions'

describe('canSignIn', () => {
  it('yalnız ACTIVE status üçün true qaytarır', () => {
    expect(canSignIn('ACTIVE')).toBe(true)
    expect(canSignIn('SUSPENDED')).toBe(false)
    expect(canSignIn('DEACTIVATED')).toBe(false)
  })
})

describe('isAdmin', () => {
  it('aktiv admin üçün true qaytarır', () => {
    expect(isAdmin({ role: 'ADMIN', status: 'ACTIVE' })).toBe(true)
  })

  it('dayandırılmış admin üçün false qaytarır', () => {
    expect(isAdmin({ role: 'ADMIN', status: 'SUSPENDED' })).toBe(false)
  })

  it('adi istifadəçi üçün false qaytarır', () => {
    expect(isAdmin({ role: 'USER', status: 'ACTIVE' })).toBe(false)
  })

  it('null/undefined üçün false qaytarır', () => {
    expect(isAdmin(null)).toBe(false)
    expect(isAdmin(undefined)).toBe(false)
  })
})

describe('ownsResource', () => {
  it('sahiblik sessiya istifadəçisinin ID-si ilə yoxlanır', () => {
    expect(ownsResource({ id: 'u1' }, 'u1')).toBe(true)
    expect(ownsResource({ id: 'u1' }, 'u2')).toBe(false)
  })
})

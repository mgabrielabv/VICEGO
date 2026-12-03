import { describe, expect, it } from 'vitest'
import { loginSchema, registerSchema } from './schemas'

const validRegister = {
  idCard: 'V-12345678',
  firstName: 'Ana',
  lastName: 'Pérez',
  email: 'ANA@example.com',
  phone: '+584121234567',
  birthDate: '1990-05-01',
  cityId: 1,
  username: 'ana_perez',
  password: 'Password123',
  confirmPassword: 'Password123',
}

describe('auth validation', () => {
  it('validates backend login fields', () => {
    expect(loginSchema.safeParse({ identifier: 'admin_prueba', password: 'Password123' }).success).toBe(
      true,
    )
    expect(loginSchema.safeParse({ identifier: '   ', password: 'Password123' }).success).toBe(false)
    expect(loginSchema.safeParse({ identifier: 'admin_prueba', password: '' }).success).toBe(false)
  })

  it('validates the registration contract', () => {
    expect(registerSchema.safeParse(validRegister).success).toBe(true)
    expect(registerSchema.safeParse({ ...validRegister, email: 'nope' }).success).toBe(false)
    expect(registerSchema.safeParse({ ...validRegister, cityId: 0 }).success).toBe(false)
    expect(registerSchema.safeParse({ ...validRegister, password: 'short' }).success).toBe(false)
    expect(
      registerSchema.safeParse({ ...validRegister, confirmPassword: 'Other12345' }).success,
    ).toBe(false)
  })
})

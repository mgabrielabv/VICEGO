import { describe, expect, it } from 'vitest'
import { z } from 'zod'

const loginSchema = z.object({
  contact: z
    .string()
    .min(3)
    .refine((v) => /@/.test(v) || /^[0-9+]{7,}$/.test(v), 'invalid'),
})
const otpSchema = z.object({ code: z.string().length(6) })

describe('auth validation', () => {
  it('validates login contact as email or phone', () => {
    expect(loginSchema.safeParse({ contact: 'test@example.com' }).success).toBe(true)
    expect(loginSchema.safeParse({ contact: '+584121234567' }).success).toBe(true)
    expect(loginSchema.safeParse({ contact: 'nope' }).success).toBe(false)
  })

  it('validates otp length', () => {
    expect(otpSchema.safeParse({ code: '123456' }).success).toBe(true)
    expect(otpSchema.safeParse({ code: '123' }).success).toBe(false)
  })
})

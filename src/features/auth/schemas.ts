import { z } from 'zod'

/** Contrato de `POST /api/auth/login`: identificador (correo o usuario) + contraseña. */
export const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Ingresa tu usuario o correo'),
  password: z.string().min(1, 'Ingresa tu contraseña'),
})

export type LoginForm = z.infer<typeof loginSchema>

const birthDate = z
  .string()
  .trim()
  .optional()
  .refine((value) => !value || /^\d{4}-\d{2}-\d{2}$/.test(value), 'Usa el formato AAAA-MM-DD')

/** Contrato de `POST /api/auth/register` + confirmación local de contraseña. */
export const registerSchema = z
  .object({
    idCard: z.string().trim().min(1, 'Ingresa tu cédula').max(20, 'Máximo 20 caracteres'),
    firstName: z.string().trim().min(1, 'Ingresa tu nombre').max(80),
    lastName: z.string().trim().min(1, 'Ingresa tu apellido').max(80),
    email: z.string().trim().toLowerCase().email('Ingresa un correo válido').max(120),
    phone: z.string().trim().min(1, 'Ingresa tu teléfono').max(20),
    birthDate,
    cityId: z.coerce.number().int().positive('Ingresa un id de ciudad válido'),
    username: z
      .string()
      .trim()
      .toLowerCase()
      .min(3, 'Mínimo 3 caracteres')
      .max(60, 'Máximo 60 caracteres')
      .regex(/^[a-z0-9._-]+$/, 'Solo letras, números, punto, guion y guion bajo'),
    password: z.string().min(8, 'Mínimo 8 caracteres'),
    confirmPassword: z.string().min(1, 'Confirma tu contraseña'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Las contraseñas no coinciden',
  })

export type RegisterForm = z.infer<typeof registerSchema>

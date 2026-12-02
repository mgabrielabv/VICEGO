import { http, HttpResponse, delay } from 'msw'

export const authHandlers = [
  http.post('/api/auth/login', async ({ request }) => {
    const body = (await request.json()) as { contact?: string }
    await delay(400)
    return HttpResponse.json({ ok: true, contact: body.contact ?? '' })
  }),
  http.post('/api/auth/verify-otp', async ({ request }) => {
    const body = (await request.json()) as { code?: string; contact?: string }
    await delay(400)
    if (body.code !== '123456') {
      return HttpResponse.json({ ok: false, message: 'Código inválido' }, { status: 401 })
    }
    const contact = body.contact ?? 'user@vice.app'
    const isEmail = contact.includes('@')
    return HttpResponse.json({
      ok: true,
      user: {
        id: 'u1',
        name: 'Jason Duval',
        email: isEmail ? contact : 'user@vice.app',
        phone: isEmail ? undefined : contact,
      },
    })
  }),
]

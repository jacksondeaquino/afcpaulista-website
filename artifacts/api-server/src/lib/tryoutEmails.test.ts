import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import type { Tryout } from '@workspace/db'
import {
  buildPaymentConfirmationEmail,
  buildRegistrationEmail,
  sendTryoutPaymentConfirmationEmail,
  sendTryoutRegistrationEmail,
} from './tryoutEmails'

function baseTryout(overrides: Partial<Tryout> = {}): Tryout {
  return {
    id: 42,
    nome: 'João',
    sobrenome: 'Silva',
    dataNascimento: '2010-01-01',
    endereco: 'Rua A, 1',
    documento: '123',
    telefone: '11999999999',
    email: 'joao@example.com',
    cidade: 'Bom Jesus dos Perdões',
    categoria: 'Sub 15',
    posicao: 'Atacante',
    experiencia: 'Escolinha',
    motivacao: 'Quero jogar',
    videoLink: 'https://youtube.com/v/abc',
    nomeResponsavel: 'Maria Silva',
    telefoneResponsavel: '11888888888',
    moradorBJ: false,
    source: 'website',
    valor: 199,
    paymentId: 'pref-1',
    paymentLink: 'https://mercadopago.com/checkout/pref-1',
    paymentStatus: 'pending',
    mpPaymentId: null,
    paidManually: false,
    paidAt: null,
    createdAt: new Date('2026-07-01T00:00:00Z'),
    ...overrides,
  } as Tryout
}

function makeLog() {
  return { info: vi.fn(), warn: vi.fn() }
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('buildPaymentConfirmationEmail', () => {
  it('includes subject with registration number and registration details', () => {
    const email = buildPaymentConfirmationEmail(baseTryout())

    expect(email.subject).toBe('Pagamento confirmado - Inscrição #42 - Avaliação AFC Paulista')
    expect(email.text).toContain('Olá, João!')
    expect(email.text).toContain('Número da inscrição: #42')
    expect(email.text).toContain('Categoria: Sub 15')
    expect(email.text).toContain('Posição: Atacante')
    expect(email.text).toContain('Próximos passos:')
    expect(email.html).toContain('#42')
    expect(email.html).toContain('Sub 15')
    expect(email.html).toContain('Atacante')
  })

  it('escapes HTML in athlete-provided fields', () => {
    const email = buildPaymentConfirmationEmail(
      baseTryout({ nome: '<script>alert(1)</script>', posicao: 'Meia & "Ala"' })
    )

    expect(email.html).not.toContain('<script>alert(1)</script>')
    expect(email.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(email.html).toContain('Meia &amp; &quot;Ala&quot;')
  })
})

describe('buildRegistrationEmail', () => {
  it('includes registration number, category, fee and payment link', () => {
    const email = buildRegistrationEmail(baseTryout())

    expect(email.subject).toBe('Inscrição recebida - #42 - Avaliação por Vídeo AFC Paulista')
    expect(email.text).toContain('Número da inscrição: #42')
    expect(email.text).toContain('Categoria: Sub 15')
    expect(email.text).toContain('Valor da avaliação: R$ 199,00')
    expect(email.text).toContain('https://mercadopago.com/checkout/pref-1')
    expect(email.html).toContain('https://mercadopago.com/checkout/pref-1')
    expect(email.html).toContain('Pagar avaliação (R$ 199,00)')
  })

  it('falls back to a "link em breve" message when there is no payment link', () => {
    const email = buildRegistrationEmail(baseTryout({ paymentLink: null }))

    expect(email.text).toContain('Em breve enviaremos o link de pagamento')
    expect(email.html).toContain('Em breve enviaremos o link de pagamento')
    expect(email.html).not.toContain('Pagar avaliação')
  })

  it('escapes HTML in the payment link and name', () => {
    const email = buildRegistrationEmail(
      baseTryout({ nome: '<b>X</b>', paymentLink: 'https://mp.com/?a=1&b="2"' })
    )

    expect(email.html).toContain('&lt;b&gt;X&lt;/b&gt;')
    expect(email.html).toContain('https://mp.com/?a=1&amp;b=&quot;2&quot;')
    expect(email.html).not.toContain('<b>X</b>')
  })
})

describe('sendTryoutPaymentConfirmationEmail', () => {
  it('returns false without calling fetch when RESEND_API_KEY is missing', async () => {
    vi.stubEnv('RESEND_API_KEY', '')
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    const log = makeLog()

    const ok = await sendTryoutPaymentConfirmationEmail(log, baseTryout())

    expect(ok).toBe(false)
    expect(fetchSpy).not.toHaveBeenCalled()
    expect(log.warn).toHaveBeenCalledTimes(1)
  })

  it('sends via the Resend API and returns true on success', async () => {
    vi.stubEnv('RESEND_API_KEY', 'test-key')
    vi.stubEnv('TRYOUT_EMAIL_FROM', 'AFC <equipe@afcpaulista.com.br>')
    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ id: 'email-1' }),
      text: async () => '',
    }))
    vi.stubGlobal('fetch', fetchMock)
    const log = makeLog()

    const ok = await sendTryoutPaymentConfirmationEmail(log, baseTryout())

    expect(ok).toBe(true)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://api.resend.com/emails')
    expect(init.headers).toMatchObject({ Authorization: 'Bearer test-key' })
    const body = JSON.parse(String(init.body)) as {
      from: string
      to: string[]
      subject: string
      text: string
      html: string
    }
    expect(body.from).toBe('AFC <equipe@afcpaulista.com.br>')
    expect(body.to).toEqual(['joao@example.com'])
    expect(body.subject).toContain('#42')
    expect(body.text).toContain('Número da inscrição: #42')
    expect(body.html).toContain('#42')
    expect(log.info).toHaveBeenCalledTimes(1)
  })

  it('uses the default onboarding sender when TRYOUT_EMAIL_FROM is unset', async () => {
    vi.stubEnv('RESEND_API_KEY', 'test-key')
    vi.stubEnv('TRYOUT_EMAIL_FROM', '')
    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ id: 'email-1' }),
      text: async () => '',
    }))
    vi.stubGlobal('fetch', fetchMock)

    await sendTryoutPaymentConfirmationEmail(makeLog(), baseTryout())

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    const body = JSON.parse(String(init.body)) as { from: string }
    expect(body.from).toBe('AFC Paulista <onboarding@resend.dev>')
  })

  it('returns false and warns on an HTTP error response', async () => {
    vi.stubEnv('RESEND_API_KEY', 'test-key')
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: false,
        status: 422,
        json: async () => ({}),
        text: async () => 'invalid from address',
      }))
    )
    const log = makeLog()

    const ok = await sendTryoutPaymentConfirmationEmail(log, baseTryout())

    expect(ok).toBe(false)
    expect(log.warn).toHaveBeenCalledWith(
      expect.objectContaining({ registrationId: 42, status: 422 }),
      expect.stringContaining('failed to send')
    )
  })

  it('returns false and warns when fetch throws (never propagates)', async () => {
    vi.stubEnv('RESEND_API_KEY', 'test-key')
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('network down')
      })
    )
    const log = makeLog()

    await expect(sendTryoutPaymentConfirmationEmail(log, baseTryout())).resolves.toBe(false)
    expect(log.warn).toHaveBeenCalledWith(
      expect.objectContaining({ registrationId: 42, err: 'network down' }),
      expect.stringContaining('errored')
    )
  })
})

describe('sendTryoutRegistrationEmail', () => {
  it('returns false without calling fetch when RESEND_API_KEY is missing', async () => {
    vi.stubEnv('RESEND_API_KEY', '')
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    const log = makeLog()

    const ok = await sendTryoutRegistrationEmail(log, baseTryout())

    expect(ok).toBe(false)
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('sends the registration email with the payment link and returns true', async () => {
    vi.stubEnv('RESEND_API_KEY', 'test-key')
    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ id: 'email-2' }),
      text: async () => '',
    }))
    vi.stubGlobal('fetch', fetchMock)

    const ok = await sendTryoutRegistrationEmail(makeLog(), baseTryout())

    expect(ok).toBe(true)
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    const body = JSON.parse(String(init.body)) as { subject: string; text: string }
    expect(body.subject).toBe('Inscrição recebida - #42 - Avaliação por Vídeo AFC Paulista')
    expect(body.text).toContain('https://mercadopago.com/checkout/pref-1')
  })

  it('returns false on an HTTP error response', async () => {
    vi.stubEnv('RESEND_API_KEY', 'test-key')
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: false,
        status: 500,
        json: async () => ({}),
        text: async () => 'server error',
      }))
    )

    await expect(sendTryoutRegistrationEmail(makeLog(), baseTryout())).resolves.toBe(false)
  })
})

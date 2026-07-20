import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import request from 'supertest'

const dbState = vi.hoisted(() => ({
  nextId: 42,
  lastInsertValues: null as Record<string, unknown> | null,
  lastUpdateSet: null as Record<string, unknown> | null,
}))

function buildRow(values: Record<string, unknown>, id: number) {
  return {
    id,
    paymentStatus: 'pending',
    paidManually: false,
    paidAt: null,
    paymentId: null,
    paymentLink: null,
    mpPaymentId: null,
    createdAt: new Date('2026-07-20T12:00:00Z'),
    ...values,
  }
}

vi.mock('@workspace/db', () => {
  const db = {
    insert: () => ({
      values: (values: Record<string, unknown>) => {
        dbState.lastInsertValues = values
        return {
          returning: async () => [buildRow(values, dbState.nextId)],
        }
      },
    }),
    update: () => ({
      set: (values: Record<string, unknown>) => {
        dbState.lastUpdateSet = values
        return {
          where: () => ({
            returning: async () => [
              buildRow({ ...(dbState.lastInsertValues ?? {}), ...values }, dbState.nextId),
            ],
          }),
        }
      },
    }),
    select: () => ({
      from: () => ({
        where: async () => [],
        orderBy: async () => [],
      }),
    }),
  }
  return {
    db,
    pool: {},
    tryoutsTable: { id: Symbol('id'), createdAt: Symbol('createdAt') },
    tryoutPaymentEventsTable: { id: Symbol('eventId'), tryoutId: Symbol('tryoutId'), createdAt: Symbol('eventCreatedAt') },
  }
})

const registrationEmailMock = vi.hoisted(() =>
  vi.fn(async (_log: unknown, _tryout: unknown) => true)
)
vi.mock('../lib/tryoutEmails', () => ({
  sendTryoutPaymentConfirmationEmail: vi.fn(async () => true),
  sendTryoutRegistrationEmail: registrationEmailMock,
}))

import app from '../app'

const CREATE_PATH = '/api/tryouts'

function validBody(overrides: Record<string, unknown> = {}) {
  return {
    nome: 'João',
    sobrenome: 'Silva',
    dataNascimento: '2010-01-15',
    endereco: 'Rua das Flores, 10',
    documento: '12345678900',
    telefone: '11999999999',
    email: 'joao@example.com',
    cidade: 'Atibaia',
    categoria: 'Sub 15',
    posicao: 'Atacante',
    experiencia: '2 anos em escolinha',
    motivacao: 'Quero ser profissional',
    videoLink: 'https://youtu.be/abc123',
    moradorBJ: false,
    source: 'website',
    nomeResponsavel: 'Maria Silva',
    telefoneResponsavel: '11988888888',
    ...overrides,
  }
}

function mockMpPreference(
  preference: { id?: string; init_point?: string },
  httpStatus = 201
) {
  const fetchMock = vi.fn(async () => ({
    ok: httpStatus >= 200 && httpStatus < 300,
    status: httpStatus,
    json: async () => preference,
    text: async () => JSON.stringify(preference),
  }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

beforeEach(() => {
  vi.stubEnv('MERCADO_PAGO_ACCESS_TOKEN', 'test-token')
  dbState.nextId = 42
  dbState.lastInsertValues = null
  dbState.lastUpdateSet = null
  registrationEmailMock.mockClear()
  registrationEmailMock.mockResolvedValue(true)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('POST /api/tryouts', () => {
  it('rejects an invalid body with 400 without touching the database', async () => {
    const fetchSpy = mockMpPreference({})
    const res = await request(app).post(CREATE_PATH).send({ nome: 'Só o nome' })

    expect(res.status).toBe(400)
    expect(dbState.lastInsertValues).toBeNull()
    expect(fetchSpy).not.toHaveBeenCalled()
    expect(registrationEmailMock).not.toHaveBeenCalled()
  })

  it('rejects a category outside Sub 15 / Sub 18', async () => {
    const res = await request(app)
      .post(CREATE_PATH)
      .send(validBody({ categoria: 'Sub 17' }))

    expect(res.status).toBe(400)
    expect(dbState.lastInsertValues).toBeNull()
  })

  it('rejects an athlete younger than 12 with 400', async () => {
    const res = await request(app)
      .post(CREATE_PATH)
      .send(validBody({ dataNascimento: '2016-01-01' }))

    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/faixa/i)
    expect(dbState.lastInsertValues).toBeNull()
  })

  it('rejects an athlete older than 25 with 400', async () => {
    const res = await request(app)
      .post(CREATE_PATH)
      .send(validBody({ dataNascimento: '1998-01-01' }))

    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/faixa/i)
    expect(dbState.lastInsertValues).toBeNull()
  })

  it('rejects a minor without guardian name/phone with 400', async () => {
    const res = await request(app)
      .post(CREATE_PATH)
      .send(validBody({ nomeResponsavel: undefined, telefoneResponsavel: undefined }))

    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/respons/i)
    expect(dbState.lastInsertValues).toBeNull()
  })

  it('rejects a minor whose guardian fields are only whitespace', async () => {
    const res = await request(app)
      .post(CREATE_PATH)
      .send(validBody({ nomeResponsavel: '   ', telefoneResponsavel: '  ' }))

    expect(res.status).toBe(400)
    expect(dbState.lastInsertValues).toBeNull()
  })

  it('creates a valid minor registration with the flat R$199 fee and payment link', async () => {
    const fetchMock = mockMpPreference({
      id: 'pref-abc',
      init_point: 'https://mercadopago.com/checkout/pref-abc',
    })

    const res = await request(app).post(CREATE_PATH).send(validBody())

    expect(res.status).toBe(201)
    expect(res.body.id).toBe(42)
    expect(res.body.valor).toBe(199)
    expect(res.body.paymentLink).toBe('https://mercadopago.com/checkout/pref-abc')
    expect(res.body.paymentId).toBe('pref-abc')
    expect(dbState.lastInsertValues).toMatchObject({
      nome: 'João',
      valor: 199,
      nomeResponsavel: 'Maria Silva',
    })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(registrationEmailMock).toHaveBeenCalledTimes(1)
    const emailedRow = registrationEmailMock.mock.calls[0]![1] as unknown as {
      id: number
      paymentLink: string | null
    }
    expect(emailedRow.id).toBe(42)
    expect(emailedRow.paymentLink).toBe('https://mercadopago.com/checkout/pref-abc')
  })

  it('sends the registration email even without a payment link', async () => {
    mockMpPreference({}, 500)

    const res = await request(app).post(CREATE_PATH).send(validBody())

    expect(res.status).toBe(201)
    expect(registrationEmailMock).toHaveBeenCalledTimes(1)
    const emailedRow = registrationEmailMock.mock.calls[0]![1] as unknown as { paymentLink: string | null }
    expect(emailedRow.paymentLink).toBeNull()
  })

  it('still returns 201 when the registration email send reports failure', async () => {
    registrationEmailMock.mockResolvedValue(false)
    mockMpPreference({ id: 'pref-1', init_point: 'https://mp/link' })

    const res = await request(app).post(CREATE_PATH).send(validBody())

    expect(res.status).toBe(201)
  })

  it('accepts an adult without guardian info', async () => {
    mockMpPreference({ id: 'pref-1', init_point: 'https://mp/link' })

    const res = await request(app)
      .post(CREATE_PATH)
      .send(
        validBody({
          dataNascimento: '2004-01-01',
          categoria: 'Sub 18',
          nomeResponsavel: undefined,
          telefoneResponsavel: undefined,
        })
      )

    expect(res.status).toBe(201)
    expect(dbState.lastInsertValues).toMatchObject({
      nomeResponsavel: null,
      telefoneResponsavel: null,
    })
  })

  it('sends the correct external_reference and amount to Mercado Pago', async () => {
    const fetchMock = mockMpPreference({ id: 'pref-1', init_point: 'https://mp/link' })

    const res = await request(app).post(CREATE_PATH).send(validBody())
    expect(res.status).toBe(201)

    const [url, options] = fetchMock.mock.calls[0] as unknown as [string, { body: string }]
    expect(url).toBe('https://api.mercadopago.com/checkout/preferences')
    const body = JSON.parse(options.body)
    expect(body.external_reference).toBe('42')
    expect(body.items[0].unit_price).toBe(199)
    expect(body.payer.email).toBe('joao@example.com')
  })

  it('still creates the registration (201, no link) when Mercado Pago fails', async () => {
    mockMpPreference({}, 500)

    const res = await request(app).post(CREATE_PATH).send(validBody())

    expect(res.status).toBe(201)
    expect(res.body.paymentLink).toBeNull()
    expect(res.body.paymentId).toBeNull()
    expect(dbState.lastUpdateSet).toBeNull()
  })

  it('still creates the registration (201, no link) when the Mercado Pago request throws', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('network down')
      })
    )

    const res = await request(app).post(CREATE_PATH).send(validBody())

    expect(res.status).toBe(201)
    expect(res.body.paymentLink).toBeNull()
    expect(dbState.lastUpdateSet).toBeNull()
  })

  it('still creates the registration when MERCADO_PAGO_ACCESS_TOKEN is unset', async () => {
    vi.stubEnv('MERCADO_PAGO_ACCESS_TOKEN', '')
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)

    const res = await request(app).post(CREATE_PATH).send(validBody())

    expect(res.status).toBe(201)
    expect(res.body.paymentLink).toBeNull()
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})

import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { createHmac } from 'node:crypto'
import request from 'supertest'

const dbState = vi.hoisted(() => ({
  selectResult: [] as unknown[],
  updateReturning: [] as unknown[],
  lastUpdateSet: null as Record<string, unknown> | null,
  insertedEvents: [] as Record<string, unknown>[],
}))

vi.mock('@workspace/db', () => {
  const db = {
    select: () => ({
      from: () => {
        const rows = dbState.selectResult
        const chain = {
          where: async () => rows,
          orderBy: async () => rows,
        }
        return chain
      },
    }),
    update: () => ({
      set: (values: Record<string, unknown>) => {
        dbState.lastUpdateSet = values
        return {
          where: () => ({
            returning: async () => dbState.updateReturning,
          }),
        }
      },
    }),
    insert: (table: unknown) => ({
      values: (values: Record<string, unknown>) => {
        if (table === eventsTable) {
          dbState.insertedEvents.push(values)
          return Promise.resolve()
        }
        return {
          returning: async () => dbState.updateReturning,
        }
      },
    }),
  }
  const eventsTable = {
    id: Symbol('eventId'),
    tryoutId: Symbol('tryoutId'),
    createdAt: Symbol('eventCreatedAt'),
  }
  return {
    db,
    pool: {},
    tryoutsTable: { id: Symbol('id'), createdAt: Symbol('createdAt') },
    tryoutPaymentEventsTable: eventsTable,
  }
})

const sendEmailMock = vi.hoisted(() => vi.fn(async () => true))
vi.mock('../lib/tryoutEmails', () => ({
  sendTryoutPaymentConfirmationEmail: sendEmailMock,
  sendTryoutRegistrationEmail: vi.fn(async () => true),
}))

import app from '../app'

const WEBHOOK_PATH = '/api/tryouts/mercadopago/webhook'

function baseTryout(overrides: Record<string, unknown> = {}) {
  return {
    id: 42,
    nome: 'João Silva',
    email: 'joao@example.com',
    categoria: 'Sub-17',
    posicao: 'Atacante',
    dataNascimento: '2010-01-01',
    telefone: '11999999999',
    nomeResponsavel: null,
    telefoneResponsavel: null,
    valor: 199,
    paymentStatus: 'pending',
    paidManually: false,
    paidAt: null,
    paymentId: null,
    paymentLink: null,
    mpPaymentId: null,
    source: 'website',
    createdAt: new Date('2026-07-01T00:00:00Z'),
    ...overrides,
  }
}

function mockMpPayment(payment: { status?: string; external_reference?: string; id?: number }, httpStatus = 200) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      ok: httpStatus >= 200 && httpStatus < 300,
      status: httpStatus,
      json: async () => payment,
      text: async () => JSON.stringify(payment),
    }))
  )
}

beforeEach(() => {
  vi.stubEnv('MERCADO_PAGO_ACCESS_TOKEN', 'test-token')
  vi.stubEnv('MERCADO_PAGO_WEBHOOK_SECRET', '')
  dbState.selectResult = []
  dbState.updateReturning = []
  dbState.lastUpdateSet = null
  dbState.insertedEvents = []
  sendEmailMock.mockClear()
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('POST /api/tryouts/mercadopago/webhook', () => {
  it('ignores non-payment events without calling Mercado Pago', async () => {
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)

    const res = await request(app)
      .post(WEBHOOK_PATH)
      .send({ type: 'merchant_order', data: { id: '123' } })

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ received: true })
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('ignores payment events without a payment id', async () => {
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)

    const res = await request(app).post(WEBHOOK_PATH).send({ type: 'payment' })

    expect(res.status).toBe(200)
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('returns 503 when the access token is not configured', async () => {
    vi.stubEnv('MERCADO_PAGO_ACCESS_TOKEN', '')
    const res = await request(app)
      .post(WEBHOOK_PATH)
      .send({ type: 'payment', data: { id: '555' } })

    expect(res.status).toBe(503)
  })

  it('acknowledges (200) when Mercado Pago says the payment does not exist', async () => {
    mockMpPayment({}, 404)

    const res = await request(app)
      .post(WEBHOOK_PATH)
      .send({ type: 'payment', data: { id: '555' } })

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ received: true })
    expect(dbState.lastUpdateSet).toBeNull()
  })

  it('returns 502 when the Mercado Pago lookup fails', async () => {
    mockMpPayment({}, 500)

    const res = await request(app)
      .post(WEBHOOK_PATH)
      .send({ type: 'payment', data: { id: '555' } })

    expect(res.status).toBe(502)
    expect(dbState.lastUpdateSet).toBeNull()
  })

  it('acknowledges but does nothing for an invalid external_reference', async () => {
    mockMpPayment({ status: 'approved', external_reference: 'not-a-number', id: 555 })

    const res = await request(app)
      .post(WEBHOOK_PATH)
      .send({ type: 'payment', data: { id: '555' } })

    expect(res.status).toBe(200)
    expect(dbState.lastUpdateSet).toBeNull()
  })

  it('acknowledges but does nothing for an unknown registration', async () => {
    mockMpPayment({ status: 'approved', external_reference: '42', id: 555 })
    dbState.selectResult = []

    const res = await request(app)
      .post(WEBHOOK_PATH)
      .send({ type: 'payment', data: { id: '555' } })

    expect(res.status).toBe(200)
    expect(dbState.lastUpdateSet).toBeNull()
  })

  it('marks a pending registration as paid on approved and sends the confirmation email', async () => {
    mockMpPayment({ status: 'approved', external_reference: '42', id: 555 })
    const tryout = baseTryout()
    dbState.selectResult = [tryout]
    dbState.updateReturning = [baseTryout({ paymentStatus: 'paid', paidAt: new Date() })]

    const res = await request(app)
      .post(WEBHOOK_PATH)
      .send({ type: 'payment', data: { id: '555' } })

    expect(res.status).toBe(200)
    expect(dbState.lastUpdateSet).toMatchObject({
      paymentStatus: 'paid',
      paidManually: false,
      mpPaymentId: '555',
    })
    expect(dbState.lastUpdateSet?.paidAt).toBeInstanceOf(Date)
    expect(sendEmailMock).toHaveBeenCalledTimes(1)
    expect(dbState.insertedEvents).toEqual([
      {
        tryoutId: 42,
        fromStatus: 'pending',
        toStatus: 'paid',
        source: 'webhook',
        actorEmail: null,
      },
    ])
  })

  it('marks a registration as refunded on refunded status without sending email', async () => {
    mockMpPayment({ status: 'refunded', external_reference: '42', id: 555 })
    const paidAt = new Date('2026-07-10T12:00:00Z')
    dbState.selectResult = [baseTryout({ paymentStatus: 'paid', paidAt })]
    dbState.updateReturning = [baseTryout({ paymentStatus: 'refunded', paidAt })]

    const res = await request(app)
      .post(WEBHOOK_PATH)
      .send({ type: 'payment', data: { id: '555' } })

    expect(res.status).toBe(200)
    expect(dbState.lastUpdateSet).toMatchObject({ paymentStatus: 'refunded' })
    expect(dbState.lastUpdateSet?.paidAt).toBe(paidAt)
    expect(sendEmailMock).not.toHaveBeenCalled()
    expect(dbState.insertedEvents).toEqual([
      {
        tryoutId: 42,
        fromStatus: 'paid',
        toStatus: 'refunded',
        source: 'webhook',
        actorEmail: null,
      },
    ])
  })

  it('keeps a rejected payment as pending', async () => {
    mockMpPayment({ status: 'rejected', external_reference: '42', id: 555 })
    dbState.selectResult = [baseTryout()]
    dbState.updateReturning = [baseTryout()]

    const res = await request(app)
      .post(WEBHOOK_PATH)
      .send({ type: 'payment', data: { id: '555' } })

    expect(res.status).toBe(200)
    expect(dbState.lastUpdateSet).toMatchObject({ paymentStatus: 'pending' })
    expect(sendEmailMock).not.toHaveBeenCalled()
  })

  it('does not regress an already-paid registration when a non-final status arrives', async () => {
    mockMpPayment({ status: 'in_process', external_reference: '42', id: 555 })
    dbState.selectResult = [baseTryout({ paymentStatus: 'paid', paidAt: new Date() })]

    const res = await request(app)
      .post(WEBHOOK_PATH)
      .send({ type: 'payment', data: { id: '555' } })

    expect(res.status).toBe(200)
    expect(dbState.lastUpdateSet).toBeNull()
  })

  it('does not overwrite paidAt on repeated approved notifications (idempotent)', async () => {
    mockMpPayment({ status: 'approved', external_reference: '42', id: 555 })
    const originalPaidAt = new Date('2026-07-05T09:30:00Z')
    dbState.selectResult = [baseTryout({ paymentStatus: 'paid', paidAt: originalPaidAt })]
    dbState.updateReturning = [baseTryout({ paymentStatus: 'paid', paidAt: originalPaidAt })]

    const res = await request(app)
      .post(WEBHOOK_PATH)
      .send({ type: 'payment', data: { id: '555' } })

    expect(res.status).toBe(200)
    expect(dbState.lastUpdateSet?.paidAt).toBe(originalPaidAt)
    expect(sendEmailMock).not.toHaveBeenCalled()
    expect(dbState.insertedEvents).toEqual([])
  })

  it('clears the manual-payment flag when the webhook confirms payment', async () => {
    mockMpPayment({ status: 'approved', external_reference: '42', id: 555 })
    const paidAt = new Date('2026-07-05T09:30:00Z')
    dbState.selectResult = [baseTryout({ paymentStatus: 'paid', paidManually: true, paidAt })]
    dbState.updateReturning = [baseTryout({ paymentStatus: 'paid', paidAt })]

    const res = await request(app)
      .post(WEBHOOK_PATH)
      .send({ type: 'payment', data: { id: '555' } })

    expect(res.status).toBe(200)
    expect(dbState.lastUpdateSet).toMatchObject({ paidManually: false })
    expect(dbState.lastUpdateSet?.paidAt).toBe(paidAt)
  })

  describe('x-signature validation (MERCADO_PAGO_WEBHOOK_SECRET set)', () => {
    const SECRET = 'super-secret'

    function sign(dataId: string, requestId: string, ts: string) {
      const manifest = `id:${dataId.toLowerCase()};request-id:${requestId};ts:${ts};`
      return createHmac('sha256', SECRET).update(manifest).digest('hex')
    }

    beforeEach(() => {
      vi.stubEnv('MERCADO_PAGO_WEBHOOK_SECRET', SECRET)
    })

    it('accepts a valid signature', async () => {
      mockMpPayment({ status: 'approved', external_reference: '42', id: 555 })
      dbState.selectResult = [baseTryout()]
      dbState.updateReturning = [baseTryout({ paymentStatus: 'paid', paidAt: new Date() })]

      const ts = '1721400000'
      const requestId = 'req-abc'
      const v1 = sign('555', requestId, ts)

      const res = await request(app)
        .post(`${WEBHOOK_PATH}?data.id=555`)
        .set('x-signature', `ts=${ts},v1=${v1}`)
        .set('x-request-id', requestId)
        .send({ type: 'payment', data: { id: '555' } })

      expect(res.status).toBe(200)
      expect(dbState.lastUpdateSet).toMatchObject({ paymentStatus: 'paid' })
    })

    it('rejects an invalid signature with 401', async () => {
      const fetchSpy = vi.fn()
      vi.stubGlobal('fetch', fetchSpy)

      const res = await request(app)
        .post(`${WEBHOOK_PATH}?data.id=555`)
        .set('x-signature', 'ts=1721400000,v1=deadbeef')
        .set('x-request-id', 'req-abc')
        .send({ type: 'payment', data: { id: '555' } })

      expect(res.status).toBe(401)
      expect(fetchSpy).not.toHaveBeenCalled()
      expect(dbState.lastUpdateSet).toBeNull()
    })

    it('rejects when signature headers are missing', async () => {
      const fetchSpy = vi.fn()
      vi.stubGlobal('fetch', fetchSpy)

      const res = await request(app)
        .post(`${WEBHOOK_PATH}?data.id=555`)
        .send({ type: 'payment', data: { id: '555' } })

      expect(res.status).toBe(401)
      expect(fetchSpy).not.toHaveBeenCalled()
    })
  })
})

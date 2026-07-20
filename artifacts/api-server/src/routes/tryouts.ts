import { Router, type IRouter } from 'express'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { desc } from 'drizzle-orm'
import { eq } from 'drizzle-orm'
import { db, tryoutsTable, tryoutPaymentEventsTable, type Tryout } from '@workspace/db'
import {
  CreateTryoutBody,
  ListTryoutsResponse,
  ListTryoutsResponseItem,
  ListTryoutPaymentEventsResponse,
  UpdateTryoutPaymentStatusBody,
} from '@workspace/api-zod'
import { sendTryoutPaymentConfirmationEmail, sendTryoutRegistrationEmail } from '../lib/tryoutEmails'
import { requireStaff, staffActorEmail } from '../middlewares/staffAuth'

const router: IRouter = Router()

const TRYOUT_FEE = 199

function serializeTryout(row: Tryout) {
  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
    paidAt: row.paidAt ? row.paidAt.toISOString() : null,
  }
}

async function recordPaymentEvent(
  log: { warn: (obj: object, msg: string) => void },
  event: {
    tryoutId: number
    fromStatus: string
    toStatus: string
    source: 'manual' | 'webhook'
    actorEmail: string | null
  }
): Promise<void> {
  try {
    await db.insert(tryoutPaymentEventsTable).values(event)
  } catch (err) {
    log.warn(
      { ...event, err: err instanceof Error ? err.message : String(err) },
      'Failed to record tryout payment event'
    )
  }
}

function publicBaseUrl(): string | null {
  const explicit = process.env.PUBLIC_URL?.trim()
  if (explicit) return explicit.replace(/\/$/, '')
  const domain =
    process.env.PUBLIC_DOMAIN?.trim() || process.env.REPLIT_DOMAINS?.split(',')[0]?.trim()
  if (domain) return `https://${domain}`
  return null
}

function ageOn(dateOfBirth: string, at: Date): number {
  const dob = new Date(`${dateOfBirth}T00:00:00Z`)
  let age = at.getUTCFullYear() - dob.getUTCFullYear()
  const monthDiff = at.getUTCMonth() - dob.getUTCMonth()
  if (monthDiff < 0 || (monthDiff === 0 && at.getUTCDate() < dob.getUTCDate())) {
    age -= 1
  }
  return age
}

async function createMercadoPagoPreference(
  log: { info: (obj: object, msg: string) => void; warn: (obj: object, msg: string) => void },
  params: { registrationId: number; title: string; amount: number; payerEmail: string }
): Promise<{ paymentId: string; paymentLink: string } | null> {
  const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN
  if (!accessToken) {
    log.warn(
      { registrationId: params.registrationId },
      'MERCADO_PAGO_ACCESS_TOKEN not set; skipping payment link generation'
    )
    return null
  }

  try {
    const response = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'X-Idempotency-Key': `tryout-${params.registrationId}`,
      },
      body: JSON.stringify({
        items: [
          {
            id: `tryout-${params.registrationId}`,
            title: params.title,
            quantity: 1,
            unit_price: params.amount,
            currency_id: 'BRL',
          },
        ],
        payer: { email: params.payerEmail },
        external_reference: String(params.registrationId),
        statement_descriptor: 'AFC PAULISTA',
        ...(publicBaseUrl()
          ? { notification_url: `${publicBaseUrl()}/api/tryouts/mercadopago/webhook` }
          : {}),
      }),
    })

    if (!response.ok) {
      const body = await response.text()
      log.warn(
        { registrationId: params.registrationId, status: response.status, body: body.slice(0, 500) },
        'Mercado Pago preference creation failed'
      )
      return null
    }

    const preference = (await response.json()) as { id?: string; init_point?: string }
    if (!preference.id || !preference.init_point) {
      log.warn({ registrationId: params.registrationId }, 'Mercado Pago response missing id/init_point')
      return null
    }

    log.info({ registrationId: params.registrationId, preferenceId: preference.id }, 'Mercado Pago preference created')
    return { paymentId: preference.id, paymentLink: preference.init_point }
  } catch (err) {
    log.warn(
      { registrationId: params.registrationId, err: err instanceof Error ? err.message : String(err) },
      'Mercado Pago request errored'
    )
    return null
  }
}

function verifyWebhookSignature(req: {
  headers: Record<string, string | string[] | undefined>
  query: Record<string, unknown>
}): { ok: boolean; reason?: string } {
  const secret = process.env.MERCADO_PAGO_WEBHOOK_SECRET
  if (!secret) return { ok: true }

  const signatureHeader = req.headers['x-signature']
  const requestId = req.headers['x-request-id']
  if (typeof signatureHeader !== 'string' || typeof requestId !== 'string') {
    return { ok: false, reason: 'missing x-signature or x-request-id header' }
  }

  const parts = new Map<string, string>()
  for (const piece of signatureHeader.split(',')) {
    const [key, ...rest] = piece.split('=')
    if (key && rest.length > 0) parts.set(key.trim(), rest.join('=').trim())
  }
  const ts = parts.get('ts')
  const v1 = parts.get('v1')
  if (!ts || !v1) return { ok: false, reason: 'malformed x-signature header' }

  const dataId = String((req.query['data.id'] ?? req.query['id'] ?? '') as string)
  const manifest = `id:${dataId.toLowerCase()};request-id:${requestId};ts:${ts};`
  const expected = createHmac('sha256', secret).update(manifest).digest('hex')

  const a = Buffer.from(expected, 'utf8')
  const b = Buffer.from(v1, 'utf8')
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return { ok: false, reason: 'signature mismatch' }
  }
  return { ok: true }
}

function mapPaymentStatus(mpStatus: string): 'paid' | 'refunded' | 'pending' {
  if (mpStatus === 'approved') return 'paid'
  if (mpStatus === 'refunded' || mpStatus === 'charged_back') return 'refunded'
  return 'pending'
}

router.post('/tryouts/mercadopago/webhook', async (req, res): Promise<void> => {
  const body = (req.body ?? {}) as { type?: string; action?: string; data?: { id?: unknown } }
  const topic = String(req.query['topic'] ?? req.query['type'] ?? body.type ?? '')
  const paymentId = String(body.data?.id ?? req.query['data.id'] ?? req.query['id'] ?? '')

  if (!topic.includes('payment') || !paymentId) {
    req.log.info({ topic, paymentId }, 'Mercado Pago webhook ignored (not a payment event)')
    res.status(200).json({ received: true })
    return
  }

  const signature = verifyWebhookSignature(req as never)
  if (!signature.ok) {
    req.log.warn({ reason: signature.reason }, 'Mercado Pago webhook signature rejected')
    res.status(401).json({ error: 'Invalid webhook signature' })
    return
  }

  const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN
  if (!accessToken) {
    req.log.warn('MERCADO_PAGO_ACCESS_TOKEN not set; cannot verify webhook payment')
    res.status(503).json({ error: 'Payment verification not configured' })
    return
  }

  const response = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })

  if (response.status === 404) {
    req.log.warn({ paymentId }, 'Mercado Pago payment not found')
    res.status(200).json({ received: true })
    return
  }
  if (!response.ok) {
    const text = await response.text()
    req.log.warn({ paymentId, status: response.status, body: text.slice(0, 500) }, 'Mercado Pago payment lookup failed')
    res.status(502).json({ error: 'Failed to verify payment with Mercado Pago' })
    return
  }

  const payment = (await response.json()) as {
    id?: number | string
    status?: string
    external_reference?: string
  }

  const registrationId = Number(payment.external_reference)
  if (!payment.status || !Number.isInteger(registrationId) || registrationId <= 0) {
    req.log.warn({ paymentId, externalReference: payment.external_reference }, 'Payment missing usable external_reference')
    res.status(200).json({ received: true })
    return
  }

  const [tryout] = await db.select().from(tryoutsTable).where(eq(tryoutsTable.id, registrationId))
  if (!tryout) {
    req.log.warn({ paymentId, registrationId }, 'Webhook references unknown tryout registration')
    res.status(200).json({ received: true })
    return
  }

  const newStatus = mapPaymentStatus(payment.status)

  if (tryout.paymentStatus === 'paid' && newStatus === 'pending') {
    req.log.info({ registrationId, mpStatus: payment.status }, 'Ignoring non-final status for already-paid registration')
    res.status(200).json({ received: true })
    return
  }

  const [updatedTryout] = await db
    .update(tryoutsTable)
    .set({
      paymentStatus: newStatus,
      paidManually: newStatus === 'paid' ? false : tryout.paidManually,
      mpPaymentId: String(payment.id ?? paymentId),
      paidAt: newStatus === 'paid' ? (tryout.paidAt ?? new Date()) : tryout.paidAt,
    })
    .where(eq(tryoutsTable.id, registrationId))
    .returning()

  if (newStatus !== tryout.paymentStatus) {
    await recordPaymentEvent(req.log, {
      tryoutId: registrationId,
      fromStatus: tryout.paymentStatus,
      toStatus: newStatus,
      source: 'webhook',
      actorEmail: null,
    })
  }

  if (newStatus === 'paid' && tryout.paymentStatus !== 'paid') {
    await sendTryoutPaymentConfirmationEmail(req.log, updatedTryout ?? tryout)
  }

  req.log.info(
    { registrationId, paymentId, mpStatus: payment.status, paymentStatus: newStatus },
    'Tryout payment status updated from Mercado Pago webhook'
  )
  res.status(200).json({ received: true })
})

router.get('/tryouts', requireStaff, async (req, res): Promise<void> => {
  req.log.info('Listing tryout registrations')
  const rows = await db.select().from(tryoutsTable).orderBy(desc(tryoutsTable.createdAt))
  res.json(ListTryoutsResponse.parse(rows.map(serializeTryout)))
})

router.patch('/tryouts/:id/payment-status', requireStaff, async (req, res): Promise<void> => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'ID de inscrição inválido' })
    return
  }

  const parsed = UpdateTryoutPaymentStatusBody.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message })
    return
  }
  const newStatus = parsed.data.paymentStatus

  const [tryout] = await db.select().from(tryoutsTable).where(eq(tryoutsTable.id, id))
  if (!tryout) {
    res.status(404).json({ error: 'Inscrição não encontrada' })
    return
  }

  if (newStatus === 'paid') {
    const wasPaid = tryout.paymentStatus === 'paid'
    const [updated] = await db
      .update(tryoutsTable)
      .set({
        paymentStatus: 'paid',
        paidManually: wasPaid ? tryout.paidManually : true,
        paidAt: tryout.paidAt ?? new Date(),
      })
      .where(eq(tryoutsTable.id, id))
      .returning()

    if (!wasPaid) {
      await recordPaymentEvent(req.log, {
        tryoutId: id,
        fromStatus: tryout.paymentStatus,
        toStatus: 'paid',
        source: 'manual',
        actorEmail: staffActorEmail(res),
      })
      await sendTryoutPaymentConfirmationEmail(req.log, updated)
    }

    req.log.info({ registrationId: id, wasPaid }, 'Tryout payment marked as paid manually by staff')
    res.json(ListTryoutsResponseItem.parse(serializeTryout(updated)))
    return
  }

  const [updated] = await db
    .update(tryoutsTable)
    .set({
      paymentStatus: 'pending',
      paidManually: false,
      paidAt: tryout.paidManually ? null : tryout.paidAt,
    })
    .where(eq(tryoutsTable.id, id))
    .returning()

  if (tryout.paymentStatus !== 'pending') {
    await recordPaymentEvent(req.log, {
      tryoutId: id,
      fromStatus: tryout.paymentStatus,
      toStatus: 'pending',
      source: 'manual',
      actorEmail: staffActorEmail(res),
    })
  }

  req.log.info({ registrationId: id }, 'Tryout payment reverted to pending manually by staff')
  res.json(ListTryoutsResponseItem.parse(serializeTryout(updated)))
})

router.get('/tryouts/:id/payment-events', requireStaff, async (req, res): Promise<void> => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'ID de inscrição inválido' })
    return
  }

  const [tryout] = await db.select().from(tryoutsTable).where(eq(tryoutsTable.id, id))
  if (!tryout) {
    res.status(404).json({ error: 'Inscrição não encontrada' })
    return
  }

  const events = await db
    .select()
    .from(tryoutPaymentEventsTable)
    .where(eq(tryoutPaymentEventsTable.tryoutId, id))
    .orderBy(desc(tryoutPaymentEventsTable.createdAt), desc(tryoutPaymentEventsTable.id))

  res.json(
    ListTryoutPaymentEventsResponse.parse(
      events.map((e) => ({ ...e, createdAt: e.createdAt.toISOString() }))
    )
  )
})

router.post('/tryouts', async (req, res): Promise<void> => {
  const parsed = CreateTryoutBody.safeParse(req.body)
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, 'Invalid tryout body')
    res.status(400).json({ error: parsed.error.message })
    return
  }

  const input = parsed.data

  const age = ageOn(input.dataNascimento, new Date())
  if (age < 12 || age > 25) {
    res.status(400).json({ error: 'Data de nascimento fora da faixa aceita para avaliação' })
    return
  }
  if (age < 18 && (!input.nomeResponsavel?.trim() || !input.telefoneResponsavel?.trim())) {
    res.status(400).json({ error: 'Nome e telefone do responsável são obrigatórios para menores de 18 anos' })
    return
  }

  const valor = TRYOUT_FEE

  const [tryout] = await db
    .insert(tryoutsTable)
    .values({
      ...input,
      nomeResponsavel: input.nomeResponsavel?.trim() || null,
      telefoneResponsavel: input.telefoneResponsavel?.trim() || null,
      valor,
    })
    .returning()

  req.log.info({ id: tryout.id, categoria: tryout.categoria, source: tryout.source }, 'Tryout registration created')

  const payment = await createMercadoPagoPreference(req.log, {
    registrationId: tryout.id,
    title: `Avaliação por Vídeo AFC Paulista - ${tryout.categoria} - Inscrição #${tryout.id}`,
    amount: valor,
    payerEmail: tryout.email,
  })

  let finalRow = tryout
  if (payment) {
    const [updated] = await db
      .update(tryoutsTable)
      .set({ paymentId: payment.paymentId, paymentLink: payment.paymentLink })
      .where(eq(tryoutsTable.id, tryout.id))
      .returning()
    finalRow = updated
  }

  await sendTryoutRegistrationEmail(req.log, finalRow)

  res.status(201).json(ListTryoutsResponseItem.parse(serializeTryout(finalRow)))
})

export default router

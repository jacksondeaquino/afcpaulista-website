import { Router, type IRouter } from 'express'
import { desc } from 'drizzle-orm'
import { eq } from 'drizzle-orm'
import { db, tryoutsTable, type Tryout } from '@workspace/db'
import { CreateTryoutBody, ListTryoutsResponse, ListTryoutsResponseItem } from '@workspace/api-zod'

const router: IRouter = Router()

const TRYOUT_FEE_GENERAL = 750
const TRYOUT_FEE_BJ_RESIDENT = 375

function serializeTryout(row: Tryout) {
  return { ...row, createdAt: row.createdAt.toISOString() }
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

router.get('/tryouts', async (req, res): Promise<void> => {
  const staffToken = process.env.STAFF_API_TOKEN
  if (!staffToken) {
    res.status(503).json({ error: 'Staff access is not configured' })
    return
  }

  const authHeader = req.headers.authorization ?? ''
  const provided = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : ''
  if (!provided || provided !== staffToken) {
    res.status(401).json({ error: 'Missing or invalid staff token' })
    return
  }

  req.log.info('Listing tryout registrations')
  const rows = await db.select().from(tryoutsTable).orderBy(desc(tryoutsTable.createdAt))
  res.json(ListTryoutsResponse.parse(rows.map(serializeTryout)))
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

  const valor = input.moradorBJ ? TRYOUT_FEE_BJ_RESIDENT : TRYOUT_FEE_GENERAL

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
    title: `Avaliação AFC Paulista - ${tryout.categoria} - Inscrição #${tryout.id}`,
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

  res.status(201).json(ListTryoutsResponseItem.parse(serializeTryout(finalRow)))
})

export default router

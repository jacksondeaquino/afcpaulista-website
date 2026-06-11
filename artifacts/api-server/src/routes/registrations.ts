import { Router, type IRouter } from 'express'
import { desc } from 'drizzle-orm'
import { db, registrationsTable, type Registration } from '@workspace/db'
import {
  CreateRegistrationBody,
  ListRegistrationsResponse,
  ListRegistrationsResponseItem,
} from '@workspace/api-zod'

const router: IRouter = Router()

function serializeRegistration(row: Registration) {
  return { ...row, createdAt: row.createdAt.toISOString() }
}

const CSV_COLUMNS: { key: keyof Registration; header: string }[] = [
  { key: 'id', header: 'ID' },
  { key: 'createdAt', header: 'Data de envio' },
  { key: 'tipo', header: 'Modalidade' },
  { key: 'nomeAtleta', header: 'Atleta' },
  { key: 'dataNascimento', header: 'Nascimento' },
  { key: 'nomeResponsavel', header: 'Responsavel' },
  { key: 'telefone', header: 'Telefone' },
  { key: 'email', header: 'E-mail' },
  { key: 'cidade', header: 'Cidade' },
  { key: 'categoria', header: 'Categoria' },
  { key: 'posicao', header: 'Posicao' },
  { key: 'mensalidade', header: 'Plano' },
  { key: 'experiencia', header: 'Experiencia' },
  { key: 'observacoes', header: 'Observacoes' },
]

function csvCell(value: unknown): string {
  if (value == null) return ''
  let str = value instanceof Date ? value.toISOString() : String(value)
  // Neutralize CSV/spreadsheet formula injection: cells starting with these
  // characters can be executed as formulas when opened in Excel/Sheets.
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

router.get('/registrations', async (req, res): Promise<void> => {
  req.log.info('Listing registrations')
  const rows = await db.select().from(registrationsTable).orderBy(desc(registrationsTable.createdAt))
  res.json(ListRegistrationsResponse.parse(rows.map(serializeRegistration)))
})

router.get('/registrations.csv', async (req, res): Promise<void> => {
  req.log.info('Exporting registrations as CSV')
  const rows = await db.select().from(registrationsTable).orderBy(desc(registrationsTable.createdAt))

  const lines = [
    CSV_COLUMNS.map((c) => csvCell(c.header)).join(','),
    ...rows.map((row) => CSV_COLUMNS.map((c) => csvCell(row[c.key])).join(',')),
  ]
  const csv = `\uFEFF${lines.join('\r\n')}`

  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', 'attachment; filename="registrations.csv"')
  res.send(csv)
})

router.post('/registrations', async (req, res): Promise<void> => {
  const parsed = CreateRegistrationBody.safeParse(req.body)
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, 'Invalid registration body')
    res.status(400).json({ error: parsed.error.message })
    return
  }

  const [registration] = await db.insert(registrationsTable).values(parsed.data).returning()
  req.log.info({ id: registration.id }, 'Registration created')
  res.status(201).json(ListRegistrationsResponseItem.parse(serializeRegistration(registration)))
})

export default router

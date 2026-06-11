import { Router, type IRouter } from 'express'
import { desc } from 'drizzle-orm'
import { db, waitlistTable, type WaitlistEntry } from '@workspace/db'
import {
  CreateWaitlistEntryBody,
  ListWaitlistResponse,
  ListWaitlistResponseItem,
} from '@workspace/api-zod'

const router: IRouter = Router()

function serializeWaitlistEntry(row: WaitlistEntry) {
  return { ...row, createdAt: row.createdAt.toISOString() }
}

const CSV_COLUMNS: { key: keyof WaitlistEntry; header: string }[] = [
  { key: 'id', header: 'ID' },
  { key: 'createdAt', header: 'Data de envio' },
  { key: 'nomeResponsavel', header: 'Responsavel' },
  { key: 'telefone', header: 'Telefone' },
  { key: 'email', header: 'E-mail' },
  { key: 'nomeCrianca', header: 'Crianca' },
  { key: 'idadeCrianca', header: 'Idade' },
  { key: 'bairro', header: 'Bairro' },
  { key: 'cidade', header: 'Cidade' },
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

router.get('/waitlist', async (req, res): Promise<void> => {
  req.log.info('Listing waitlist entries')
  const rows = await db.select().from(waitlistTable).orderBy(desc(waitlistTable.createdAt))
  res.json(ListWaitlistResponse.parse(rows.map(serializeWaitlistEntry)))
})

router.get('/waitlist.csv', async (req, res): Promise<void> => {
  req.log.info('Exporting waitlist as CSV')
  const rows = await db.select().from(waitlistTable).orderBy(desc(waitlistTable.createdAt))

  const lines = [
    CSV_COLUMNS.map((c) => csvCell(c.header)).join(','),
    ...rows.map((row) => CSV_COLUMNS.map((c) => csvCell(row[c.key])).join(',')),
  ]
  const csv = `\uFEFF${lines.join('\r\n')}`

  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', 'attachment; filename="waitlist.csv"')
  res.send(csv)
})

router.post('/waitlist', async (req, res): Promise<void> => {
  const parsed = CreateWaitlistEntryBody.safeParse(req.body)
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, 'Invalid waitlist body')
    res.status(400).json({ error: parsed.error.message })
    return
  }

  const [entry] = await db.insert(waitlistTable).values(parsed.data).returning()
  req.log.info({ id: entry.id }, 'Waitlist entry created')
  res.status(201).json(ListWaitlistResponseItem.parse(serializeWaitlistEntry(entry)))
})

export default router

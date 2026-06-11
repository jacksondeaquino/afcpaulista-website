import { Router, type IRouter } from 'express'
import { db, waitlistTable, type WaitlistEntry } from '@workspace/db'
import { CreateWaitlistEntryBody } from '@workspace/api-zod'

const router: IRouter = Router()

function serializeWaitlistEntry(row: WaitlistEntry) {
  return { ...row, createdAt: row.createdAt.toISOString() }
}

// Note: there is intentionally no public GET/list/CSV endpoint for the
// waitlist. Entries contain PII for young children and the app has no auth
// system, so signups are write-only over the API and read via the database.
router.post('/waitlist', async (req, res): Promise<void> => {
  const parsed = CreateWaitlistEntryBody.safeParse(req.body)
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, 'Invalid waitlist body')
    res.status(400).json({ error: parsed.error.message })
    return
  }

  const [entry] = await db.insert(waitlistTable).values(parsed.data).returning()
  req.log.info({ id: entry.id }, 'Waitlist entry created')
  res.status(201).json(serializeWaitlistEntry(entry))
})

export default router

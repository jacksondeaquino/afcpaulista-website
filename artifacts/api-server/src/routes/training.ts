import { Router, type IRouter } from 'express'
import { ListTrainingSessionsResponse } from '@workspace/api-zod'
import { db, trainingSessionsTable, type InsertTrainingSession } from '@workspace/db'

const router: IRouter = Router()

// Default weekly training schedule, seeded on first access if the table is empty.
const DEFAULT_SESSIONS: InsertTrainingSession[] = [
  { category: 'Sub-7 / Sub-9', title: 'Treino Sub-7 / Sub-9', weekday: 2, startTime: '18:00', location: 'Campo AFC Paulista' },
  { category: 'Sub-11 / Sub-13', title: 'Treino Sub-11 / Sub-13', weekday: 2, startTime: '19:30', location: 'Campo AFC Paulista' },
  { category: 'Sub-15 / Sub-17', title: 'Treino Sub-15 / Sub-17', weekday: 4, startTime: '18:00', location: 'Campo AFC Paulista' },
  { category: 'Sub-20', title: 'Treino Sub-20', weekday: 4, startTime: '19:30', location: 'Campo AFC Paulista' },
  { category: 'Todas as categorias', title: 'Treino Geral de Sábado', weekday: 6, startTime: '09:00', location: 'Campo AFC Paulista' },
]

router.get('/training-sessions', async (req, res, next) => {
  try {
    let sessions = await db.select().from(trainingSessionsTable)

    if (sessions.length === 0) {
      await db.insert(trainingSessionsTable).values(DEFAULT_SESSIONS)
      sessions = await db.select().from(trainingSessionsTable)
      req.log.info({ count: sessions.length }, 'Seeded default training sessions')
    }

    const data = ListTrainingSessionsResponse.parse(sessions)
    res.json(data)
  } catch (err) {
    next(err)
  }
})

export default router

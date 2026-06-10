import { Router, type IRouter } from 'express'
import healthRouter from './health'
import trainingRouter from './training'
import registrationsRouter from './registrations'

const router: IRouter = Router()

router.use(healthRouter)
router.use(trainingRouter)
router.use(registrationsRouter)

export default router

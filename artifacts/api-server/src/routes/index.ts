import { Router, type IRouter } from 'express'
import healthRouter from './health'
import trainingRouter from './training'
import registrationsRouter from './registrations'
import waitlistRouter from './waitlist'
import tryoutsRouter from './tryouts'

const router: IRouter = Router()

router.use(healthRouter)
router.use(trainingRouter)
router.use(registrationsRouter)
router.use(waitlistRouter)
router.use(tryoutsRouter)

export default router

import { pgTable, serial, text, integer, timestamp } from 'drizzle-orm/pg-core'
import { createInsertSchema } from 'drizzle-zod'
import { z } from 'zod/v4'
import { tryoutsTable } from './tryouts'

export const tryoutPaymentEventsTable = pgTable('tryout_payment_events', {
  id: serial('id').primaryKey(),
  tryoutId: integer('tryout_id')
    .notNull()
    .references(() => tryoutsTable.id),
  fromStatus: text('from_status').notNull(),
  toStatus: text('to_status').notNull(),
  source: text('source').notNull(),
  actorEmail: text('actor_email'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const insertTryoutPaymentEventSchema = createInsertSchema(tryoutPaymentEventsTable).omit({
  id: true,
  createdAt: true,
})
export type InsertTryoutPaymentEvent = z.infer<typeof insertTryoutPaymentEventSchema>
export type TryoutPaymentEvent = typeof tryoutPaymentEventsTable.$inferSelect

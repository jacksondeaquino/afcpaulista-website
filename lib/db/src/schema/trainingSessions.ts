import { pgTable, serial, text, integer } from 'drizzle-orm/pg-core'
import { createInsertSchema } from 'drizzle-zod'
import { z } from 'zod/v4'

// Weekday uses the JavaScript Date#getDay() convention: 0 = Sunday ... 6 = Saturday.
// startTime is stored as "HH:MM" (24h) local club time.
export const trainingSessionsTable = pgTable('training_sessions', {
  id: serial('id').primaryKey(),
  category: text('category').notNull(),
  title: text('title').notNull(),
  weekday: integer('weekday').notNull(),
  startTime: text('start_time').notNull(),
  location: text('location').notNull(),
})

export const insertTrainingSessionSchema = createInsertSchema(trainingSessionsTable).omit({
  id: true,
})

export type InsertTrainingSession = z.infer<typeof insertTrainingSessionSchema>
export type TrainingSession = typeof trainingSessionsTable.$inferSelect

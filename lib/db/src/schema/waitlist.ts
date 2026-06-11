import { pgTable, serial, text, integer, timestamp } from 'drizzle-orm/pg-core'
import { createInsertSchema } from 'drizzle-zod'
import { z } from 'zod/v4'

// Waitlist for the AFC Paulista community program ("Pequenos Craques").
// This is a community initiative for young children (ages 3-6) from the
// surrounding neighborhoods, separate from the official escolinha/categorias.
export const waitlistTable = pgTable('waitlist', {
  id: serial('id').primaryKey(),
  nomeResponsavel: text('nome_responsavel').notNull(),
  telefone: text('telefone').notNull(),
  email: text('email'),
  nomeCrianca: text('nome_crianca').notNull(),
  idadeCrianca: integer('idade_crianca').notNull(),
  bairro: text('bairro').notNull(),
  cidade: text('cidade'),
  observacoes: text('observacoes'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const insertWaitlistSchema = createInsertSchema(waitlistTable).omit({
  id: true,
  createdAt: true,
})
export type InsertWaitlistEntry = z.infer<typeof insertWaitlistSchema>
export type WaitlistEntry = typeof waitlistTable.$inferSelect

import { pgTable, serial, text, date, timestamp } from 'drizzle-orm/pg-core'
import { createInsertSchema } from 'drizzle-zod'
import { z } from 'zod/v4'

export const registrationsTable = pgTable('registrations', {
  id: serial('id').primaryKey(),
  tipo: text('tipo').notNull(),
  nomeAtleta: text('nome_atleta').notNull(),
  dataNascimento: date('data_nascimento', { mode: 'string' }).notNull(),
  nomeResponsavel: text('nome_responsavel').notNull(),
  telefone: text('telefone').notNull(),
  email: text('email'),
  cidade: text('cidade').notNull(),
  categoria: text('categoria'),
  posicao: text('posicao'),
  mensalidade: text('mensalidade'),
  experiencia: text('experiencia'),
  observacoes: text('observacoes'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const insertRegistrationSchema = createInsertSchema(registrationsTable).omit({
  id: true,
  createdAt: true,
})
export type InsertRegistration = z.infer<typeof insertRegistrationSchema>
export type Registration = typeof registrationsTable.$inferSelect

import { pgTable, serial, text, date, boolean, integer, timestamp } from 'drizzle-orm/pg-core'
import { createInsertSchema } from 'drizzle-zod'
import { z } from 'zod/v4'

export const tryoutsTable = pgTable('tryouts', {
  id: serial('id').primaryKey(),
  nome: text('nome').notNull(),
  sobrenome: text('sobrenome').notNull(),
  dataNascimento: date('data_nascimento', { mode: 'string' }).notNull(),
  endereco: text('endereco').notNull(),
  documento: text('documento').notNull(),
  telefone: text('telefone').notNull(),
  email: text('email').notNull(),
  cidade: text('cidade').notNull(),
  categoria: text('categoria').notNull(),
  posicao: text('posicao').notNull(),
  experiencia: text('experiencia').notNull(),
  motivacao: text('motivacao').notNull(),
  videoLink: text('video_link').notNull(),
  nomeResponsavel: text('nome_responsavel'),
  telefoneResponsavel: text('telefone_responsavel'),
  moradorBJ: boolean('morador_bj').notNull().default(false),
  source: text('source').notNull(),
  valor: integer('valor').notNull(),
  paymentId: text('payment_id'),
  paymentLink: text('payment_link'),
  paymentStatus: text('payment_status').notNull().default('pending'),
  mpPaymentId: text('mp_payment_id'),
  paidManually: boolean('paid_manually').notNull().default(false),
  paidAt: timestamp('paid_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const insertTryoutSchema = createInsertSchema(tryoutsTable).omit({
  id: true,
  createdAt: true,
})
export type InsertTryout = z.infer<typeof insertTryoutSchema>
export type Tryout = typeof tryoutsTable.$inferSelect

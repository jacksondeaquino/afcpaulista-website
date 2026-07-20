import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { useUser, useClerk } from '@clerk/react'
import { useListTryouts, useListTryoutPaymentEvents, useUpdateTryoutPaymentStatus, ApiError } from '@workspace/api-client-react'
import type { Tryout, TryoutPaymentEvent } from '@workspace/api-client-react'
import { Lock, LogOut, RefreshCw, ExternalLink, Phone, Mail, Download, CheckCircle2, Undo2, ShieldX, MessageCircle, History, Search, X } from 'lucide-react'
import { basePath } from '../clerk'

function formatBRL(valor: number): string {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function formatDate(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

function paymentStatus(t: Tryout): { label: string; className: string } {
  if (t.paymentStatus === 'paid') {
    return { label: 'Pago', className: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' }
  }
  if (t.paymentStatus === 'refunded') {
    return { label: 'Reembolsado', className: 'bg-red-500/15 text-red-400 border-red-500/30' }
  }
  if (t.paymentLink) {
    return { label: 'Aguardando pagamento', className: 'bg-[#D4A017]/15 text-[#D4A017] border-[#D4A017]/30' }
  }
  return { label: 'Sem link', className: 'bg-white/5 text-white/50 border-white/10' }
}

type StatusFilter = 'todos' | 'paid' | 'pending' | 'refunded' | 'sem-link'

function statusKey(t: Tryout): Exclude<StatusFilter, 'todos'> {
  if (t.paymentStatus === 'paid') return 'paid'
  if (t.paymentStatus === 'refunded') return 'refunded'
  return t.paymentLink ? 'pending' : 'sem-link'
}

function whatsappNumber(telefone: string): string | null {
  const digits = telefone.replace(/\D/g, '')
  if (digits.length < 10) return null
  return digits.startsWith('55') && digits.length >= 12 ? digits : `55${digits}`
}

function whatsappConfirmationUrl(t: Tryout): string | null {
  const numero = whatsappNumber(t.telefone)
  if (!numero) return null
  const message = [
    `Olá, ${t.nome}! Aqui é da equipe do AFC Paulista. ⚽`,
    '',
    `Confirmamos o pagamento da sua inscrição para a Avaliação por Vídeo.`,
    '',
    `Nº da inscrição: #${t.id}`,
    `Categoria: ${t.categoria}`,
    '',
    'Próximos passos:',
    '1. Nossa comissão técnica vai analisar o seu vídeo de avaliação.',
    '2. Você receberá o resultado por e-mail ou WhatsApp em até 15 dias úteis.',
    '3. Se o vídeo estiver indisponível ou com problema, entraremos em contato.',
    '',
    'Guarde o número da inscrição para qualquer contato com a equipe. Bola pra frente!',
  ].join('\n')
  return `https://wa.me/${numero}?text=${encodeURIComponent(message)}`
}

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

function csvEscape(value: string): string {
  if (/[",\n\r;]/.test(value)) {
    return '"' + value.replace(/"/g, '""') + '"'
  }
  return value
}

function exportCsv(rows: Tryout[], categoria: string) {
  const header = [
    'Nº',
    'Nome',
    'Categoria',
    'Posição',
    'Cidade',
    'Valor',
    'Pagamento',
    'Pago em',
    'Telefone',
    'E-mail',
    'Responsável',
    'Telefone do responsável',
    'Data da inscrição',
  ]
  const lines = rows.map((t) => {
    const status = paymentStatus(t)
    return [
      String(t.id),
      `${t.nome} ${t.sobrenome}`,
      t.categoria,
      t.posicao,
      t.cidade,
      formatBRL(t.valor),
      status.label,
      t.paymentStatus === 'paid' && t.paidAt ? formatDate(t.paidAt) : '',
      t.telefone,
      t.email,
      t.nomeResponsavel ?? '',
      t.telefoneResponsavel ?? '',
      formatDate(t.createdAt),
    ]
      .map(csvEscape)
      .join(',')
  })
  const csv = '\uFEFF' + [header.map(csvEscape).join(','), ...lines].join('\r\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const suffix = categoria === 'todas' ? 'todas' : categoria.toLowerCase().replace(/\s+/g, '-')
  const date = new Date().toISOString().slice(0, 10)
  a.href = url
  a.download = `inscricoes-avaliacao-${suffix}-${date}.csv`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

const STATUS_LABEL: Record<string, string> = {
  pending: 'Aguardando pagamento',
  paid: 'Pago',
  refunded: 'Reembolsado',
}

function eventDescription(e: TryoutPaymentEvent): string {
  const from = STATUS_LABEL[e.fromStatus] ?? e.fromStatus
  const to = STATUS_LABEL[e.toStatus] ?? e.toStatus
  const who =
    e.source === 'webhook'
      ? 'Mercado Pago (automático)'
      : e.actorEmail ?? 'equipe (token compartilhado)'
  return `${from} → ${to} · por ${who}`
}

function PaymentHistoryRow({ tryoutId, colSpan }: { tryoutId: number; colSpan: number }) {
  const events = useListTryoutPaymentEvents(tryoutId, {
    query: { queryKey: [`/tryouts/${tryoutId}/payment-events`], retry: false },
  })
  return (
    <tr className="bg-white/[0.02]">
      <td colSpan={colSpan} className="px-4 py-3">
        <div className="font-body text-xs uppercase tracking-wider text-white/40 mb-2">
          Histórico de pagamento — inscrição #{tryoutId}
        </div>
        {events.isLoading && <p className="font-body text-xs text-white/40">Carregando histórico…</p>}
        {events.error && (
          <p className="font-body text-xs text-red-300">
            Erro ao carregar o histórico: {events.error instanceof Error ? events.error.message : 'erro desconhecido'}
          </p>
        )}
        {events.data && events.data.length === 0 && (
          <p className="font-body text-xs text-white/40">
            Nenhuma mudança de pagamento registrada ainda para esta inscrição.
          </p>
        )}
        {events.data && events.data.length > 0 && (
          <ul className="space-y-1.5">
            {events.data.map((e) => (
              <li key={e.id} className="font-body text-xs text-white/70 flex flex-wrap gap-x-2">
                <span className="text-white/40 whitespace-nowrap">{formatDate(e.createdAt)}</span>
                <span>{eventDescription(e)}</span>
              </li>
            ))}
          </ul>
        )}
      </td>
    </tr>
  )
}

function SignInGate() {
  return (
    <div className="max-w-md mx-auto px-6 py-24 text-center">
      <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#D4A017]/10 border border-[#D4A017]/30 mb-6">
        <Lock className="w-6 h-6 text-[#D4A017]" />
      </div>
      <h1 className="font-display text-3xl text-white uppercase mb-2">Área da Equipe</h1>
      <p className="font-body text-sm text-white/50 mb-8">
        Entre com a sua conta da equipe para ver as inscrições de avaliação.
      </p>
      <Link
        to="/equipe/entrar"
        className="inline-block w-full bg-[#D4A017] text-black font-body font-semibold rounded-lg px-4 py-3 uppercase tracking-wider text-sm hover:bg-[#e0b02e] transition-colors"
      >
        Entrar
      </Link>
    </div>
  )
}

function NotAuthorized({ email, message, onSignOut }: { email: string | null; message: string; onSignOut: () => void }) {
  return (
    <div className="max-w-md mx-auto px-6 py-24 text-center">
      <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-red-500/10 border border-red-500/30 mb-6">
        <ShieldX className="w-6 h-6 text-red-400" />
      </div>
      <h1 className="font-display text-3xl text-white uppercase mb-2">Acesso não autorizado</h1>
      <p className="font-body text-sm text-white/50 mb-2">{message}</p>
      {email && <p className="font-body text-xs text-white/40 mb-8">Conectado como {email}</p>}
      <button
        onClick={onSignOut}
        className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-4 py-3 font-body text-sm text-white/70 hover:text-white hover:border-white/30 transition-colors"
      >
        <LogOut className="w-4 h-4" /> Sair da conta
      </button>
    </div>
  )
}

export default function EquipeInscricoesPage() {
  const { user, isLoaded, isSignedIn } = useUser()
  const { signOut } = useClerk()
  const [categoria, setCategoria] = useState<string>('todas')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('todos')
  const [historyId, setHistoryId] = useState<number | null>(null)
  const [busca, setBusca] = useState('')
  const [mutationError, setMutationError] = useState<string | null>(null)
  const queryClient = useQueryClient()

  const userId = user?.id ?? null

  const updateStatus = useUpdateTryoutPaymentStatus({
    mutation: {
      onSuccess: () => {
        setMutationError(null)
        void queryClient.invalidateQueries({ queryKey: ['listTryouts', userId] })
        void queryClient.invalidateQueries({
          predicate: (q) =>
            typeof q.queryKey[0] === 'string' && q.queryKey[0].endsWith('/payment-events'),
        })
      },
      onError: (err) => {
        setMutationError(err instanceof Error ? err.message : 'Erro ao atualizar o pagamento')
      },
    },
  })

  function handleMarkPaid(t: Tryout) {
    const confirmed = window.confirm(
      `Marcar a inscrição #${t.id} (${t.nome} ${t.sobrenome}) como PAGA?\n\n` +
        'Use apenas quando o pagamento foi recebido fora do Mercado Pago (Pix direto, dinheiro, acordo pelo WhatsApp). ' +
        'O atleta receberá o e-mail de confirmação.'
    )
    if (!confirmed) return
    updateStatus.mutate({ id: t.id, data: { paymentStatus: 'paid' } })
  }

  function handleUnmarkPaid(t: Tryout) {
    const confirmed = window.confirm(
      `Desfazer a confirmação manual da inscrição #${t.id} (${t.nome} ${t.sobrenome})?\n\n` +
        'A inscrição voltará para "Aguardando pagamento".'
    )
    if (!confirmed) return
    updateStatus.mutate({ id: t.id, data: { paymentStatus: 'pending' } })
  }

  useEffect(() => {
    document.title = 'Inscrições de Avaliação — Área da Equipe'
  }, [])

  const query = useListTryouts({
    query: { queryKey: ['listTryouts', userId], enabled: Boolean(isSignedIn), retry: false },
  })

  const rows = useMemo(() => {
    let data = query.data ?? []
    if (categoria !== 'todas') {
      data = data.filter((t) => t.categoria === categoria)
    }
    if (statusFilter !== 'todos') {
      data = data.filter((t) => statusKey(t) === statusFilter)
    }
    const termo = normalize(busca.trim())
    if (termo) {
      data = data.filter((t) => {
        const campos = [
          String(t.id),
          `#${t.id}`,
          `${t.nome} ${t.sobrenome}`,
          t.email,
          t.telefone,
          t.nomeResponsavel ?? '',
          t.telefoneResponsavel ?? '',
        ]
        return campos.some((c) => normalize(c).includes(termo))
      })
    }
    return data
  }, [query.data, categoria, statusFilter, busca])

  function handleSignOut() {
    void signOut({ redirectUrl: `${basePath}/equipe/inscricoes` || '/equipe/inscricoes' })
  }

  if (!isLoaded) {
    return <p className="font-body text-white/50 py-24 text-center">Carregando…</p>
  }

  if (!isSignedIn) {
    return <SignInGate />
  }

  if (query.error instanceof ApiError && (query.error.status === 401 || query.error.status === 403)) {
    const body = query.error.data as { error?: string } | null
    return (
      <NotAuthorized
        email={user?.primaryEmailAddress?.emailAddress ?? null}
        message={body?.error ?? 'Sua conta não tem acesso à área da equipe. Fale com a coordenação para liberar o seu e-mail.'}
        onSignOut={handleSignOut}
      />
    )
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <span className="font-body text-xs uppercase tracking-[0.2em] text-[#D4A017]">Área da Equipe</span>
          <h1 className="font-display text-3xl sm:text-4xl text-white uppercase mt-2">
            Inscrições de <span className="text-gold-gradient">Avaliação</span>
          </h1>
          {query.data && (
            <p className="font-body text-sm text-white/50 mt-2">
              {rows.length} inscrição{rows.length === 1 ? '' : 'ões'}
              {categoria !== 'todas' ? ` em ${categoria}` : busca.trim() ? '' : ' no total'}
              {busca.trim() ? ` para "${busca.trim()}"` : ''}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por nome, e-mail, telefone ou nº"
              className="w-64 bg-white/5 border border-white/10 rounded-lg pl-9 pr-8 py-2 font-body text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#D4A017]/60"
            />
            {busca && (
              <button
                onClick={() => setBusca('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
                title="Limpar busca"
                aria-label="Limpar busca"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <select
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 font-body text-sm text-white focus:outline-none focus:border-[#D4A017]/60 [&>option]:bg-[#111]"
          >
            <option value="todas">Todas as categorias</option>
            <option value="Sub 15">Sub 15</option>
            <option value="Sub 18">Sub 18</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 font-body text-sm text-white focus:outline-none focus:border-[#D4A017]/60 [&>option]:bg-[#111]"
            aria-label="Filtrar por status de pagamento"
          >
            <option value="todos">Todos os status</option>
            <option value="paid">Pago</option>
            <option value="pending">Aguardando pagamento</option>
            <option value="refunded">Reembolsado</option>
            <option value="sem-link">Sem link</option>
          </select>
          <button
            onClick={() => exportCsv(rows, categoria)}
            disabled={rows.length === 0}
            className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-3 py-2 font-body text-sm text-white/70 hover:text-white hover:border-white/30 transition-colors disabled:opacity-40 disabled:hover:text-white/70 disabled:hover:border-white/10"
            title="Exportar CSV"
          >
            <Download className="w-4 h-4" />
            Exportar CSV
          </button>
          <button
            onClick={() => query.refetch()}
            className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-3 py-2 font-body text-sm text-white/70 hover:text-white hover:border-white/30 transition-colors"
            title="Atualizar"
          >
            <RefreshCw className={`w-4 h-4 ${query.isFetching ? 'animate-spin' : ''}`} />
            Atualizar
          </button>
          <button
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-3 py-2 font-body text-sm text-white/70 hover:text-white hover:border-white/30 transition-colors"
            title="Sair"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </div>

      {user?.primaryEmailAddress?.emailAddress && (
        <p className="font-body text-xs text-white/40 -mt-4 mb-6">
          Conectado como {user.primaryEmailAddress.emailAddress}
        </p>
      )}

      {query.isLoading && (
        <p className="font-body text-white/50 py-12 text-center">Carregando inscrições…</p>
      )}

      {query.error && !(query.error instanceof ApiError && (query.error.status === 401 || query.error.status === 403)) && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 font-body text-sm text-red-300">
          Erro ao carregar inscrições: {query.error instanceof Error ? query.error.message : 'erro desconhecido'}
        </div>
      )}

      {mutationError && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 font-body text-sm text-red-300 mb-4">
          Erro ao atualizar o pagamento: {mutationError}
        </div>
      )}

      {query.data && rows.length === 0 && (
        <p className="font-body text-white/50 py-12 text-center">
          {busca.trim()
            ? `Nenhuma inscrição encontrada para "${busca.trim()}".`
            : 'Nenhuma inscrição encontrada.'}
        </p>
      )}

      {rows.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-white/10">
          <table className="w-full text-left font-body text-sm">
            <thead>
              <tr className="bg-white/5 text-white/50 uppercase text-xs tracking-wider">
                <th className="px-4 py-3 whitespace-nowrap">Nº</th>
                <th className="px-4 py-3">Nome</th>
                <th className="px-4 py-3 whitespace-nowrap">Categoria</th>
                <th className="px-4 py-3 whitespace-nowrap">Valor</th>
                <th className="px-4 py-3 whitespace-nowrap">Pagamento</th>
                <th className="px-4 py-3">Contato</th>
                <th className="px-4 py-3 whitespace-nowrap">Data</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {rows.map((t) => {
                const status = paymentStatus(t)
                return (
                  <React.Fragment key={t.id}>
                  <tr className="text-white/80 hover:bg-white/[0.03]">
                    <td className="px-4 py-3 font-semibold text-[#D4A017] whitespace-nowrap">#{t.id}</td>
                    <td className="px-4 py-3">
                      <div className="text-white">{t.nome} {t.sobrenome}</div>
                      <div className="text-xs text-white/40">{t.cidade} · {t.posicao}</div>
                      {t.nomeResponsavel && (
                        <div className="text-xs text-white/40">
                          Resp.: {t.nomeResponsavel}
                          {t.telefoneResponsavel ? ` (${t.telefoneResponsavel})` : ''}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">{t.categoria}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {formatBRL(t.valor)}
                      {t.moradorBJ && <div className="text-xs text-white/40">Morador BJ</div>}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`inline-block px-2 py-1 rounded border text-xs ${status.className}`}>
                        {status.label}
                        {t.paymentStatus === 'paid' && t.paidManually && ' (manual)'}
                      </span>
                      {t.paymentStatus === 'paid' && t.paidAt && (
                        <div className="text-xs text-white/40 mt-1">Confirmado em {formatDate(t.paidAt)}</div>
                      )}
                      {t.paymentStatus !== 'paid' && t.paymentLink && (
                        <a
                          href={t.paymentLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-2 inline-flex items-center gap-1 text-xs text-[#D4A017] hover:underline align-middle"
                        >
                          Link <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {t.paymentStatus === 'pending' && (
                        <button
                          onClick={() => handleMarkPaid(t)}
                          disabled={updateStatus.isPending}
                          className="mt-1.5 flex items-center gap-1 text-xs text-emerald-400/80 hover:text-emerald-300 disabled:opacity-40 transition-colors"
                          title="Marcar como pago (pagamento recebido fora do Mercado Pago)"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Marcar como pago
                        </button>
                      )}
                      {t.paymentStatus === 'paid' && whatsappConfirmationUrl(t) && (
                        <a
                          href={whatsappConfirmationUrl(t) ?? undefined}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1.5 flex items-center gap-1 text-xs text-emerald-400/80 hover:text-emerald-300 transition-colors"
                          title="Enviar confirmação de pagamento pelo WhatsApp"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> Confirmar no WhatsApp
                        </a>
                      )}
                      {t.paymentStatus === 'paid' && t.paidManually && (
                        <button
                          onClick={() => handleUnmarkPaid(t)}
                          disabled={updateStatus.isPending}
                          className="mt-1.5 flex items-center gap-1 text-xs text-white/40 hover:text-white/70 disabled:opacity-40 transition-colors"
                          title="Desfazer confirmação manual"
                        >
                          <Undo2 className="w-3.5 h-3.5" /> Desfazer
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <a
                        href={`tel:${t.telefone}`}
                        className="flex items-center gap-1.5 text-white/70 hover:text-white whitespace-nowrap"
                      >
                        <Phone className="w-3.5 h-3.5 text-[#D4A017]" /> {t.telefone}
                      </a>
                      <a
                        href={`mailto:${t.email}`}
                        className="flex items-center gap-1.5 text-white/70 hover:text-white mt-1"
                      >
                        <Mail className="w-3.5 h-3.5 text-[#D4A017]" />
                        <span className="break-all">{t.email}</span>
                      </a>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-white/60">
                      {formatDate(t.createdAt)}
                      <button
                        onClick={() => setHistoryId(historyId === t.id ? null : t.id)}
                        className={`mt-1.5 flex items-center gap-1 text-xs transition-colors ${historyId === t.id ? 'text-[#D4A017]' : 'text-white/40 hover:text-white/70'}`}
                        title="Ver histórico de mudanças de pagamento"
                      >
                        <History className="w-3.5 h-3.5" /> Histórico
                      </button>
                    </td>
                  </tr>
                  {historyId === t.id && <PaymentHistoryRow tryoutId={t.id} colSpan={7} />}
                  </React.Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

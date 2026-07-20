import type { Tryout } from '@workspace/db'

type Log = {
  info: (obj: object, msg: string) => void
  warn: (obj: object, msg: string) => void
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function buildPaymentConfirmationEmail(tryout: Tryout): { subject: string; text: string; html: string } {
  const firstName = tryout.nome.trim()
  const subject = `Pagamento confirmado - Inscrição #${tryout.id} - Avaliação AFC Paulista`

  const nextSteps = [
    'Nossa comissão técnica vai analisar o seu vídeo de avaliação.',
    'Você receberá o resultado por e-mail ou WhatsApp em até 15 dias úteis.',
    'Se o vídeo enviado estiver indisponível ou com problema, entraremos em contato pelo telefone cadastrado.',
  ]

  const text = [
    `Olá, ${firstName}!`,
    '',
    'Recebemos a confirmação do pagamento da sua inscrição para a Avaliação por Vídeo do AFC Paulista.',
    '',
    `Número da inscrição: #${tryout.id}`,
    `Categoria: ${tryout.categoria}`,
    `Posição: ${tryout.posicao}`,
    '',
    'Próximos passos:',
    ...nextSteps.map((s, i) => `${i + 1}. ${s}`),
    '',
    'Guarde o número da inscrição para qualquer contato com a equipe.',
    '',
    'Bola pra frente!',
    'AFC Paulista',
  ].join('\n')

  const html = `
  <div style="font-family: Arial, Helvetica, sans-serif; max-width: 560px; margin: 0 auto; color: #1a1a1a;">
    <div style="background: #14532d; color: #ffffff; padding: 20px 24px; border-radius: 8px 8px 0 0;">
      <h1 style="margin: 0; font-size: 20px;">Pagamento confirmado ✔</h1>
    </div>
    <div style="border: 1px solid #e5e7eb; border-top: 0; padding: 24px; border-radius: 0 0 8px 8px;">
      <p>Olá, <strong>${escapeHtml(firstName)}</strong>!</p>
      <p>Recebemos a confirmação do pagamento da sua inscrição para a <strong>Avaliação por Vídeo do AFC Paulista</strong>.</p>
      <table style="border-collapse: collapse; margin: 16px 0; width: 100%;">
        <tr>
          <td style="padding: 8px 12px; border: 1px solid #e5e7eb; background: #f9fafb;"><strong>Número da inscrição</strong></td>
          <td style="padding: 8px 12px; border: 1px solid #e5e7eb;">#${tryout.id}</td>
        </tr>
        <tr>
          <td style="padding: 8px 12px; border: 1px solid #e5e7eb; background: #f9fafb;"><strong>Categoria</strong></td>
          <td style="padding: 8px 12px; border: 1px solid #e5e7eb;">${escapeHtml(tryout.categoria)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 12px; border: 1px solid #e5e7eb; background: #f9fafb;"><strong>Posição</strong></td>
          <td style="padding: 8px 12px; border: 1px solid #e5e7eb;">${escapeHtml(tryout.posicao)}</td>
        </tr>
      </table>
      <p style="margin-bottom: 8px;"><strong>Próximos passos:</strong></p>
      <ol style="margin-top: 0; padding-left: 20px;">
        ${nextSteps.map((s) => `<li style="margin-bottom: 6px;">${escapeHtml(s)}</li>`).join('\n        ')}
      </ol>
      <p>Guarde o número da inscrição para qualquer contato com a equipe.</p>
      <p style="margin-bottom: 0;">Bola pra frente!<br /><strong>AFC Paulista</strong></p>
    </div>
  </div>`

  return { subject, text, html }
}

export async function sendTryoutPaymentConfirmationEmail(log: Log, tryout: Tryout): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    log.warn(
      { registrationId: tryout.id },
      'RESEND_API_KEY not set; skipping payment confirmation email'
    )
    return false
  }

  const from = process.env.TRYOUT_EMAIL_FROM?.trim() || 'AFC Paulista <onboarding@resend.dev>'
  const { subject, text, html } = buildPaymentConfirmationEmail(tryout)

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [tryout.email],
        subject,
        text,
        html,
      }),
    })

    if (!response.ok) {
      const body = await response.text()
      log.warn(
        { registrationId: tryout.id, status: response.status, body: body.slice(0, 500) },
        'Payment confirmation email failed to send'
      )
      return false
    }

    const result = (await response.json()) as { id?: string }
    log.info(
      { registrationId: tryout.id, emailId: result.id ?? null },
      'Payment confirmation email sent'
    )
    return true
  } catch (err) {
    log.warn(
      { registrationId: tryout.id, err: err instanceof Error ? err.message : String(err) },
      'Payment confirmation email errored'
    )
    return false
  }
}

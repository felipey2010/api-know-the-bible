import type { EmailMessage } from '../email'

export function verificationMessage(
  to: string,
  locale: string,
  code: string,
  minutes: number
): EmailMessage {
  const pt = locale === 'pt-BR'
  const subject = pt
    ? 'Confirme seu e-mail no Conheça a Bíblia'
    : 'Verify your Know the Bible email'
  const intro = pt ? 'Seu código de verificação é' : 'Your verification code is'
  const expiry = pt
    ? `O código expira em ${minutes} min. Se você não fez essa solicitação, ignore este e-mail.`
    : `This code expires in ${minutes} min. If you didn't request it, ignore this email.`
  return {
    to,
    subject,
    text: `${intro} ${code}.\n\n${expiry}`,
    html: `<p>${intro}</p><p><strong style="font-size:24px;letter-spacing:4px">${code}</strong></p><p>${expiry}</p>`,
  }
}

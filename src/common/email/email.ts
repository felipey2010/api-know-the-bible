import nodemailer from 'nodemailer'
import { BrevoClient } from '@getbrevo/brevo'
import { Resend } from 'resend'
import { env, type Env } from '../../config/env'
import { logger } from '../../config/logger'
import { errorFields } from '../utils/logger'

export interface EmailMessage {
  to: string
  subject: string
  text: string
  html: string
}
export interface EmailService {
  send(message: EmailMessage): Promise<void>
}

export function createEmailService(config: Env): EmailService {
  const transport = createTransport(config)
  const provider = config.provider
  return {
    async send(message) {
      try {
        await transport.send(message)
        logger.info('email.accepted', { provider })
      } catch (error) {
        logger.error('email.delivery_failed', { provider, ...errorFields(error) })
        throw error
      }
    },
  }
}

function createTransport(config: Env): EmailService {
  const { from } = config
  switch (config.provider) {
    case 'SMTP': {
      const transport = nodemailer.createTransport(config.smtp)
      return {
        async send(message) {
          await transport.sendMail({ ...message, from })
        },
      }
    }
    case 'BREVO': {
      const client = new BrevoClient({ apiKey: config.brevoKey! })
      return {
        async send({ to, subject, text, html }) {
          await client.transactionalEmails.sendTransacEmail({
            sender: { email: from },
            to: [{ email: to }],
            subject,
            textContent: text,
            htmlContent: html,
          })
        },
      }
    }
    case 'RESEND': {
      const client = new Resend(config.resendKey!)
      return {
        async send(message) {
          const { error } = await client.emails.send({ ...message, from })
          if (error) throw new Error('Resend rejected the email')
        },
      }
    }
  }
}
export const emailService = createEmailService(env)

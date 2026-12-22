import Joi from 'joi'
import { validate } from '../../../utils/http'

const email = Joi.string()
  .trim()
  .lowercase()
  .email({ tlds: { allow: false } })
  .max(254)
  .required()

const password = Joi.string().min(10).max(72, 'utf8').required()

const nickname = Joi.string()
  .trim()
  .min(1)
  .max(60)
  .pattern(/^[^\p{Cc}]+$/u)

const locale = Joi.string().valid('en', 'pt-BR')

export const validation = {
  register: validate({
    email,
    password,
    nickname: nickname.required(),
    locale: locale.default('en'),
  }),
  confirm: validate({
    email,
    code: Joi.string()
      .pattern(/^\d{6}$/)
      .required(),
  }),
  resend: validate({ email }),
  login: validate({ email, password }),
  google: validate({ id_token: Joi.string().max(10000).required(), locale: locale.default('en') }),
  refresh: validate({
    refresh_token: Joi.string()
      .pattern(/^[\w-]{43}$/)
      .required(),
  }),
  update: validate({ nickname, locale }),
}

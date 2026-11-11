import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Redeems a code
 * @class
 */
export class RedeemCodeIncoming extends SmartFox.xt(Incoming.RedeemCode, {
  /**
   * The code
   */
  code: Field.string(),
  /**
   * The captcha shown
   */
  captchaQuestion: Field.string(),
  /**
   * The captcha answer
   */
  captchaAnswer: Field.string(),
}) {}

import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * What a redeemed code came to
 */
export const RedeemResult = {
  /**
   * The code worked
   */
  Redeemed: 1,

  /**
   * The code is not valid
   */
  Invalid: -1,

  /**
   * The account's email is not confirmed
   */
  Unverified: -3,
} as const

/**
 * What a redeemed code came to
 */
export type RedeemResult = (typeof RedeemResult)[keyof typeof RedeemResult]

/**
 * What a redeemed code came to
 * @class
 */
export class RedeemCodeOutgoing extends SmartFox.xt(Outgoing.RedeemCode, {
  /**
   * The result
   */
  result: Field.int32(),
  /**
   * The details as JSON
   */
  details: Field.string(),
  /**
   * Whether gifts wait on another domain
   */
  giftsElsewhere: Field.boolean(),
}) {}

import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * A player who joined with the code
 */
export type ReferralEntry = {
  /**
   * Their username
   */
  readonly username: string

  /**
   * Their name bar
   */
  readonly nameBarData: number

  /**
   * Whether they are a member
   */
  readonly member: boolean
}

/**
 * A referral as the client reads it
 */
type ReferralJson = {
  /**
   * Their username
   */
  readonly name: string

  /**
   * The name shown
   */
  readonly moderatedUserName: string

  /**
   * Their name bar
   */
  readonly namebarData: number

  /**
   * Their account type
   */
  readonly account_type: string
}

/**
 * The list as the client reads it
 */
type ReferralPage = {
  /**
   * Each referral
   */
  readonly referrals: readonly ReferralJson[]
}

/**
 * The account type the client shows for members
 */
const MEMBER = 'Member'

/**
 * A page of referrals sent as JSON, or empty
 */
const referralJson = Field.transform<string, readonly ReferralEntry[] | null>(
  Field.string(),
  {
    /**
     * The referrals the client was sent
     * @param wire JSON text, or empty
     */
    decode: (wire: string): readonly ReferralEntry[] | null => {
      if (wire === '') return null

      let page: ReferralPage
      try {
        page = JSON.parse(wire) as ReferralPage
      } catch (cause) {
        throw new Error('Invalid referral list', { cause })
      }

      return page.referrals.map((referral: ReferralJson): ReferralEntry => ({
        username: referral.name,
        nameBarData: referral.namebarData,
        member: referral.account_type === MEMBER,
      }))
    },
    /**
     * The referrals as JSON
     * @param referrals the page, or null
     */
    encode: (referrals: readonly ReferralEntry[] | null): string => {
      if (referrals === null) return ''

      const page: ReferralPage = {
        referrals: referrals.map((referral: ReferralEntry): ReferralJson => ({
          name: referral.username,
          moderatedUserName: referral.username,
          namebarData: referral.nameBarData,
          account_type: referral.member ? MEMBER : 'Non-Member',
        })),
      }
      return JSON.stringify(page)
    },
  },
)

/**
 * A page of the player's referrals
 * @class
 */
export class ReferralListOutgoing extends SmartFox.xt(Outgoing.ReferralList, {
  /**
   * Whether it worked
   */
  status: Field.default(Field.int32(), 1),
  /**
   * The referrals, or null
   */
  referrals: Field.default(referralJson, null),
}) {
  /**
   * Says the page was refused
   * @param room the target room
   */
  public static refused(room: number): ReferralListOutgoing {
    return ReferralListOutgoing.of({ room, status: 0 })
  }
}

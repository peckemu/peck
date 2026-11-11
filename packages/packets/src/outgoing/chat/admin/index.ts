import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * The text that sends the client to another server
 */
const FORCE_RELOGIN = '__FORCE_RELOGIN__'

/**
 * A message from Animal Jam
 * @class
 */
export class AdminMessageOutgoing extends SmartFox.xt(
  Outgoing.AdminMessage,
  {
    /**
     * The message, or a translation id and its values
     */
    text: Field.string(),
    /**
     * Whether it is a system message
     */
    system: Field.boolean(),
  },
  { roomless: true },
) {
  /**
   * Shows a system message
   * @param text The message
   * @returns The packet
   */
  public static system(text: string): AdminMessageOutgoing {
    return AdminMessageOutgoing.of({
      text,
      system: true,
    })
  }

  /**
   * Shows a broadcast
   * @param text The message
   * @returns The packet
   */
  public static broadcast(text: string): AdminMessageOutgoing {
    return AdminMessageOutgoing.of({
      text,
      system: false,
    })
  }

  /**
   * Shows a translated message
   * @param id The translation id
   * @param values The values put into it
   * @param system Whether it is a system message
   * @returns The packet
   */
  public static translated(
    id: number,
    values: readonly string[],
    system: boolean,
  ): AdminMessageOutgoing {
    return AdminMessageOutgoing.of({
      text: [String(id), ...values].join('|'),
      system,
    })
  }

  /**
   * Sends the client to another server
   * @returns The packet
   */
  public static relogin(): AdminMessageOutgoing {
    return AdminMessageOutgoing.system(FORCE_RELOGIN)
  }
}

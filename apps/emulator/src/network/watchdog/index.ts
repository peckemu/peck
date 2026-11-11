import {
  DecoderError,
  type HandlerContext,
  InboundHandlerAdapter,
} from '@netifyjs/netify'
import { Session } from '@netifyjs/protocol'

import { type GameClient } from '../../clients/client/index.ts'
import { Gate } from '../gate/index.ts'

/**
 * Drops clients that send what can't be read and logs handler errors
 * @class
 */
export class Watchdog extends InboundHandlerAdapter {
  /**
   * Hangs up on a bad frame, logs anything else
   * @param context where it sits in the pipeline
   * @param error what went wrong
   */
  public override async exceptionCaught(
    context: HandlerContext,
    error: unknown,
  ): Promise<void> {
    const client = Session.of<GameClient>(context.channel).user
    if (client === null) return

    if (error instanceof DecoderError) {
      await Gate.drop(client, 'sent a bad frame', error)
      return
    }

    client.log.error({ err: error }, 'handler failed')
  }
}

import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * The node to move to
 * @class
 */
export class NodeHopOutgoing extends SmartFox.xt(Outgoing.NodeHop, {
  /**
   * The node's host
   */
  host: Field.string(),
}) {
  /**
   * Names the node to move to
   * @param room The target room
   * @param host The node's host
   * @returns The packet
   */
  public static to(room: number, host: string): NodeHopOutgoing {
    return NodeHopOutgoing.of({
      room,
      host,
    })
  }
}

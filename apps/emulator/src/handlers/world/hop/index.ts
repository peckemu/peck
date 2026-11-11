import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { type NodeInfo } from '@peck/cluster'
import { NodeHopIncoming, NodeHopOutgoing } from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { ClusterNode } from '../../../cluster/node/index.ts'
import { GameClient } from '../../../clients/client/index.ts'

/**
 * Sends a player to another node
 * @class
 */
@injectable()
@signedIn
export class NodeHopHandler {
  /**
   * This emulator's place in the cluster
   */
  private readonly node = inject<ClusterNode>(ClusterNode)

  /**
   * Names the emptiest open node
   * @param session who wants to move
   * @param packet the hop
   */
  @Guards.limit(3, 10_000)
  @on<NodeHopIncoming>(NodeHopIncoming)
  public async hop(
    session: Session<GameClient>,
    packet: NodeHopIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const others = await this.node.others()

    const target = NodeHopHandler.emptiest(others)
    if (!target) client.log.info('no node to move to')

    await client.send<NodeHopOutgoing>(
      NodeHopOutgoing.to(packet.room, target?.host ?? ''),
    )
  }

  /**
   * Picks the emptiest node with room
   * @param nodes The nodes
   * @returns The node, or null
   */
  private static emptiest(nodes: readonly NodeInfo[]): NodeInfo | null {
    const open = nodes.filter(
      (node) => !node.draining && node.players < node.capacity,
    )

    return open.toSorted((a, b) => a.players - b.players)[0] ?? null
  }
}

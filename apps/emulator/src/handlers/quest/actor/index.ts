import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import {
  QuestPositionIncoming,
  QuestPositionOutgoing,
  QuestScrollIncoming,
  QuestScrollOutgoing,
  QuestSeekIncoming,
  QuestSeekOutgoing,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { QuestRunner } from '../runner/index.ts'

/**
 * Says where an actor is
 * @class
 */
@injectable()
@signedIn
export class QuestPositionHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Tells the others where it is
   * @param session who moved it
   * @param packet where the actor is
   */
  @on<QuestPositionIncoming>(QuestPositionIncoming)
  public async position(
    session: Session<GameClient>,
    packet: QuestPositionIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const adventure = this.runner.playing(player.gameId)
    if (!adventure?.actor(packet.actorId)) return

    const moved = QuestPositionOutgoing.of({
      room: adventure.room?.id ?? packet.room,
      actorId: packet.actorId,
      x: packet.x,
      y: packet.y,
      velocity: packet.velocity,
      seekType: packet.seekType,
      nearestX: packet.nearestX,
      nearestY: packet.nearestY,
    })
    await this.runner.tell(adventure, moved, player.gameId)
  }
}

/**
 * Asks an actor to seek
 * @class
 */
@injectable()
@signedIn
export class QuestSeekHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Tells everyone what it seeks
   * @param session who saw it
   * @param packet what the actor is after
   */
  @on<QuestSeekIncoming>(QuestSeekIncoming)
  public async seek(
    session: Session<GameClient>,
    packet: QuestSeekIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const adventure = this.runner.playing(player.gameId)
    if (!adventure?.actor(packet.actorId)) return

    await this.runner.tell(
      adventure,
      QuestSeekOutgoing.of({
        room: adventure.room?.id ?? packet.room,
        actorId: packet.actorId,
        seekType: packet.seekType,
        userId: player.id,
      }),
    )
  }
}

/**
 * Moves in a side scrolling adventure
 * @class
 */
@injectable()
@signedIn
export class QuestScrollHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Tells the others where the player went
   * @param session who scrolled
   * @param packet where they went
   */
  @on<QuestScrollIncoming>(QuestScrollIncoming)
  public async scroll(
    session: Session<GameClient>,
    packet: QuestScrollIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const adventure = this.runner.playing(player.gameId)
    if (!adventure) return

    player.position = { x: packet.x, y: packet.y }
    await this.runner.tell(
      adventure,
      QuestScrollOutgoing.of({
        room: adventure.room?.id ?? packet.room,
        userId: player.id,
        x: packet.x,
        y: packet.y,
        flags: packet.flags,
      }),
      player.gameId,
    )
  }
}

import { Field } from '@netifyjs/protocol'
import { ChatKind, isChatKind } from '@peck/shared'

import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Someone in the room spoke
 * @class
 */
export class RoomChatOutgoing extends SmartFox.xt(Outgoing.RoomChat, {
  /**
   * The SmartFox user id of the speaker
   */
  userId: Field.int32(),
  /**
   * What they said
   */
  text: Field.string(),
  /**
   * How the message was made
   */
  kind: Field.custom<ChatKind>({
    /**
     * Reason it isn't a chat kind, or null
     * @param value what was given
     */
    refusal: (value: unknown): string | null =>
      typeof value === 'number' && isChatKind(value)
        ? null
        : 'is not a chat kind',
  }),
  /**
   * How the balloon shows it
   */
  level: Field.default(Field.int32(), 0),
}) {
  /**
   * Shows a two player game over a player's head
   * @param room The player's room
   * @param userId Their session id
   * @param hosting Whether they host it
   * @param gameDefId The game, or 0
   * @returns The packet
   */
  public static hostedGame(
    room: number,
    userId: number,
    hosting: boolean,
    gameDefId: number,
  ): RoomChatOutgoing {
    return RoomChatOutgoing.of({
      room,
      userId,
      text: RoomChatOutgoing.hosting(hosting, gameDefId),
      kind: ChatKind.CustomPvp,
      level: 0,
    })
  }

  /**
   * Shows whether a player is away
   * @param room their room
   * @param userId their session id
   * @param state their away state
   */
  public static away(
    room: number,
    userId: number,
    state: number,
  ): RoomChatOutgoing {
    return RoomChatOutgoing.of({
      room,
      userId,
      text: String(state),
      kind: ChatKind.Away,
      level: 0,
    })
  }

  /**
   * Writes a hosted game
   * @param hosting Whether it is hosted
   * @param gameDefId The game, or 0
   * @returns The text
   */
  public static hosting(hosting: boolean, gameDefId: number): string {
    return `${hosting ? 'on' : 'off'}|${String(gameDefId)}`
  }
}

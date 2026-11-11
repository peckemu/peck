import { Field, Packet } from '@netifyjs/protocol'
import { QuestActorType } from '@peck/shared'

import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * What an actor is made from
 */
export type ActorDefinition = {
  /**
   * Its type
   */
  readonly type: number

  /**
   * Its definition
   */
  readonly defId: number

  /**
   * Its definition's name
   */
  readonly defName: string
}

/**
 * An actor's definition as the start packet names it
 * @param actor actor template
 */
export const definitionOf = (actor: ActorDefinition): string =>
  actor.type === QuestActorType.Named ? actor.defName : String(actor.defId)

/**
 * An actor as an adventure starts
 * @class
 */
export class QuestStartActor extends Packet.of({
  /**
   * Its id
   */
  actorId: Field.string(),
  /**
   * Its type
   */
  type: Field.int32(),
  /**
   * Its definition's id or name
   */
  definition: Field.string(),
  /**
   * Its state
   */
  state: Field.int32(),
  /**
   * Whether it shows
   */
  visible: Field.boolean(),
  /**
   * Whether it needs a click
   */
  requireClick: Field.boolean(),
  /**
   * The path it walks, or empty
   */
  pathName: Field.string(),
  /**
   * Its animation state, or empty
   */
  swfState: Field.string(),
}) {}

/**
 * An adventure starts
 * @class
 */
export class QuestStartOutgoing extends SmartFox.xt(Outgoing.QuestStart, {
  /**
   * The adventure
   */
  scriptDefId: Field.int32(),
  /**
   * How many play
   */
  playerCount: Field.int32(),
  /**
   * How many actors, or -1
   */
  actorCount: Field.int32(),
  /**
   * The script's timestamp
   */
  timestamp: Field.optional(Field.string()),
  /**
   * The actors
   */
  actors: SmartFox.rest(Field.packet(QuestStartActor)),
}) {
  /**
   * Says the adventure did not start
   * @param room The target room
   * @param scriptDefId The adventure
   * @returns The packet
   */
  public static failed(room: number, scriptDefId: number): QuestStartOutgoing {
    return new QuestStartOutgoing({
      room,
      scriptDefId,
      playerCount: 0,
      actorCount: -1,
      timestamp: null,
      actors: [],
    })
  }
}

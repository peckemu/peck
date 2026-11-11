import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Why an adventure was refused
 */
export const QuestRefusal = {
  /**
   * No such adventure
   */
  Invalid: 'NV',

  /**
   * The adventure is full
   */
  Full: 'FULL',

  /**
   * Land animals only
   */
  Land: 'NLAND',

  /**
   * Ocean animals only
   */
  Ocean: 'NOCEAN',

  /**
   * Flying animals only
   */
  Air: 'NAIR',

  /**
   * Land or flying animals only
   */
  LandAir: 'NLANDAIR',

  /**
   * Members only
   */
  Members: 'NM',

  /**
   * Blocked by the host
   */
  Blocked: 'NB',

  /**
   * The level is too low
   */
  Level: 'NL',

  /**
   * Already adventuring
   */
  Busy: 'NAIL',

  /**
   * The level is too low for hard mode
   */
  HardLevel: 'NDL',

  /**
   * No private adventure
   */
  Missing: 'NQ',

  /**
   * Needs a pet
   */
  Pet: 'NP',

  /**
   * Not this animal
   */
  Animal: 'NA',
} as const

export type QuestRefusal = (typeof QuestRefusal)[keyof typeof QuestRefusal]

/**
 * A public lobby that was joined
 * @class
 */
export class QuestLobby extends Packet.of({
  /**
   * The adventure's instance
   */
  adventureId: Field.int32(),
  /**
   * The adventure
   */
  scriptDefId: Field.int32(),
  /**
   * Normal 0 or hard 1
   */
  difficulty: Field.int32(),
}) {}

/**
 * A private lobby that was opened
 * @class
 */
export class QuestPrivateLobby extends Packet.of({
  /**
   * The adventure's instance
   */
  adventureId: Field.int32(),
  /**
   * The adventure
   */
  scriptDefId: Field.int32(),
}) {}

/**
 * Why a lobby turned the player away
 * @class
 */
export class QuestLobbyRefusal extends Packet.of({
  /**
   * The reason code
   */
  reason: Field.string(),
  /**
   * The level or restriction, or null
   */
  detail: Field.default(Field.optional(Field.int32()), null),
}) {}

/**
 * Whether a public adventure was joined
 * @class
 */
export class QuestJoinOutgoing extends SmartFox.xt(Outgoing.QuestJoin, {
  /**
   * Whether it was joined
   */
  joined: Field.boolean(),
  /**
   * The lobby, or null
   */
  lobby: Field.default(Field.optional(Field.packet(QuestLobby)), null),
  /**
   * Why not, or null
   */
  refusal: Field.default(Field.optional(Field.packet(QuestLobbyRefusal)), null),
}) {
  /**
   * Says the lobby was joined
   * @param room The target room
   * @param adventureId The adventure's instance
   * @param scriptDefId The adventure
   * @param difficulty Normal 0 or hard 1
   * @returns The packet
   */
  public static joined(
    room: number,
    adventureId: number,
    scriptDefId: number,
    difficulty: number,
  ): QuestJoinOutgoing {
    return QuestJoinOutgoing.of({
      room,
      joined: true,
      lobby: QuestLobby.of({ adventureId, scriptDefId, difficulty }),
    })
  }

  /**
   * Refuses an adventure
   * @param room The target room
   * @param reason Why
   * @param detail The level or restriction, or null
   * @returns The packet
   */
  public static refused(
    room: number,
    reason: QuestRefusal,
    detail: number | null = null,
  ): QuestJoinOutgoing {
    return QuestJoinOutgoing.of({
      room,
      joined: false,
      refusal: QuestLobbyRefusal.of({ reason, detail }),
    })
  }
}

/**
 * Whether a private adventure was opened
 * @class
 */
export class QuestCreateOutgoing extends SmartFox.xt(Outgoing.QuestCreate, {
  /**
   * Whether it was opened
   */
  joined: Field.boolean(),
  /**
   * The lobby, or null
   */
  lobby: Field.default(Field.optional(Field.packet(QuestPrivateLobby)), null),
  /**
   * Why not, or null
   */
  refusal: Field.default(Field.optional(Field.packet(QuestLobbyRefusal)), null),
}) {
  /**
   * Says the private lobby was opened
   * @param room The target room
   * @param adventureId The adventure's instance
   * @param scriptDefId The adventure
   * @returns The packet
   */
  public static joined(
    room: number,
    adventureId: number,
    scriptDefId: number,
  ): QuestCreateOutgoing {
    return QuestCreateOutgoing.of({
      room,
      joined: true,
      lobby: QuestPrivateLobby.of({ adventureId, scriptDefId }),
    })
  }

  /**
   * Refuses a private adventure
   * @param room The target room
   * @param reason Why
   * @param detail The level or restriction, or null
   * @returns The packet
   */
  public static refused(
    room: number,
    reason: QuestRefusal,
    detail: number | null = null,
  ): QuestCreateOutgoing {
    return QuestCreateOutgoing.of({
      room,
      joined: false,
      refusal: QuestLobbyRefusal.of({ reason, detail }),
    })
  }
}

/**
 * Whether a private adventure was joined
 * @class
 */
export class QuestJoinPrivateOutgoing extends SmartFox.xt(
  Outgoing.QuestJoinPrivate,
  {
    /**
     * Whether it was joined
     */
    joined: Field.boolean(),
    /**
     * The lobby, or null
     */
    lobby: Field.default(Field.optional(Field.packet(QuestLobby)), null),
    /**
     * Why not, or null
     */
    refusal: Field.default(
      Field.optional(Field.packet(QuestLobbyRefusal)),
      null,
    ),
  },
) {
  /**
   * Says the private lobby was joined
   * @param room The target room
   * @param adventureId The adventure's instance
   * @param scriptDefId The adventure
   * @param difficulty Normal 0 or hard 1
   * @returns The packet
   */
  public static joined(
    room: number,
    adventureId: number,
    scriptDefId: number,
    difficulty: number,
  ): QuestJoinPrivateOutgoing {
    return QuestJoinPrivateOutgoing.of({
      room,
      joined: true,
      lobby: QuestLobby.of({ adventureId, scriptDefId, difficulty }),
    })
  }

  /**
   * Refuses a private adventure
   * @param room The target room
   * @param reason Why
   * @param detail The level or restriction, or null
   * @returns The packet
   */
  public static refused(
    room: number,
    reason: QuestRefusal,
    detail: number | null = null,
  ): QuestJoinPrivateOutgoing {
    return QuestJoinPrivateOutgoing.of({
      room,
      joined: false,
      refusal: QuestLobbyRefusal.of({ reason, detail }),
    })
  }
}

/**
 * Who waits in a lobby
 * @class
 */
export class QuestWaitingOutgoing extends SmartFox.xt(Outgoing.QuestWaiting, {
  /**
   * The players' session ids
   */
  userIds: SmartFox.rest(Field.int32()),
}) {}

/**
 * A lobby was left
 * @class
 */
export class QuestCancelOutgoing extends SmartFox.xt(
  Outgoing.QuestCancel,
  {},
) {}

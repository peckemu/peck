import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../headers/index.ts'

/**
 * A party in the list
 * @class
 */
export class ListedParty extends Packet.of({
  /**
   * The party
   */
  defId: Field.int32(),
  /**
   * Seconds to the start
   */
  secondsToStart: Field.int32(),
  /**
   * Seconds left
   */
  secondsToEnd: Field.int32(),
}) {}

/**
 * A hosted party
 * @class
 */
export class ListedHostedParty extends Packet.of({
  /**
   * The host's uuid
   */
  hostUuid: Field.string(),
  /**
   * Its name
   */
  name: Field.string(),
  /**
   * Its server
   */
  node: Field.string(),
  /**
   * The party
   */
  defId: Field.int32(),
  /**
   * Seconds left
   */
  secondsLeft: Field.int32(),
}) {}

/**
 * One page of hosted parties
 * @class
 */
export class HostedPartyPage extends Packet.of({
  /**
   * The first listed
   */
  start: Field.int32(),
  /**
   * How many are on the page
   */
  shown: Field.int32(),
  /**
   * The page
   */
  parties: Field.list(Field.packet(ListedHostedParty)),
}) {}

/**
 * A hosted party that just started
 * @class
 */
export class PartyHosting extends Packet.of({
  /**
   * Whether it's on
   */
  started: Field.default(Field.boolean(), true),
  /**
   * How long it lasts
   */
  secondsLeft: Field.int32(),
}) {}

/**
 * Where a hosted party runs
 * @class
 */
export class HostedPartyServer extends Packet.of({
  /**
   * The host's uuid
   */
  hostUuid: Field.string(),
  /**
   * Its server
   */
  node: Field.string(),
}) {}

/**
 * Why a party was refused
 */
export const PartyRefusal = {
  /**
   * Members only
   */
  Members: 'NM',

  /**
   * Not this animal
   */
  Animal: 'NA',

  /**
   * Needs a pet out
   */
  Pet: 'NP',

  /**
   * Not on
   */
  Ended: 'NE',
} as const

export type PartyRefusal = (typeof PartyRefusal)[keyof typeof PartyRefusal]

/**
 * Why hosting a party was refused
 */
export const HostRefusal = {
  /**
   * Not enough diamonds
   */
  Diamonds: 'ND',

  /**
   * Already hosting
   */
  Hosting: 'EXISTS',

  /**
   * Members only
   */
  Members: 'NM',

  /**
   * Not pickable
   */
  Invalid: 'INV',

  /**
   * Can't right now
   */
  Refused: 'NR',
} as const

export type HostRefusal = (typeof HostRefusal)[keyof typeof HostRefusal]

/**
 * The parties on and coming
 * @class
 */
export class PartyListOutgoing extends SmartFox.xt(Outgoing.PartyList, {
  /**
   * Whether it worked
   */
  status: Field.default(Field.string(), '1'),
  /**
   * The parties
   */
  parties: Field.list(Field.packet(ListedParty)),
}) {}

/**
 * Why a party was refused
 * @class
 */
export class PartyJoinOutgoing extends SmartFox.xt(Outgoing.PartyJoin, {
  /**
   * Whether it worked
   */
  status: Field.boolean(),
  /**
   * Why not
   */
  reason: Field.string(),
  /**
   * The party, or null
   */
  defId: Field.default(Field.optional(Field.int32()), null),
}) {
  /**
   * Refuses a party
   * @param room The target room
   * @param reason Why
   * @param defId The party
   * @returns The packet
   */
  public static refused(
    room: number,
    reason: PartyRefusal,
    defId: number,
  ): PartyJoinOutgoing {
    const withDef =
      reason === PartyRefusal.Animal || reason === PartyRefusal.Pet

    return PartyJoinOutgoing.of({
      room,
      status: false,
      reason,
      defId: withDef ? defId : null,
    })
  }
}

/**
 * The parties players host
 * @class
 */
export class HostedPartyListOutgoing extends SmartFox.xt(
  Outgoing.HostedPartyList,
  {
    /**
     * Whether it worked
     */
    status: Field.default(Field.string(), '1'),
    /**
     * How many are running
     */
    total: Field.int32(),
    /**
     * The page, or null
     */
    page: Field.optional(Field.packet(HostedPartyPage)),
  },
) {}

/**
 * Whether a party was hosted
 * @class
 */
export class PartyHostOutgoing extends SmartFox.xt(Outgoing.PartyHost, {
  /**
   * Whether it worked
   */
  status: Field.boolean(),
  /**
   * How long it runs, or null
   */
  hosting: Field.default(Field.optional(Field.packet(PartyHosting)), null),
  /**
   * Why not, or null
   */
  reason: Field.default(Field.optional(Field.string()), null),
}) {
  /**
   * Says the party is on
   * @param room The target room
   * @param secondsLeft How long it lasts
   * @returns The packet
   */
  public static hosted(room: number, secondsLeft: number): PartyHostOutgoing {
    return PartyHostOutgoing.of({
      room,
      status: true,
      hosting: PartyHosting.of({ secondsLeft }),
    })
  }

  /**
   * Says why it couldn't be hosted
   * @param room The target room
   * @param reason Why
   * @returns The packet
   */
  public static refused(room: number, reason: HostRefusal): PartyHostOutgoing {
    return PartyHostOutgoing.of({
      room,
      status: false,
      reason,
    })
  }
}

/**
 * Whether a hosted party was joined
 * @class
 */
export class HostedPartyJoinOutgoing extends SmartFox.xt(
  Outgoing.HostedPartyJoin,
  {
    /**
     * Whether it worked
     */
    status: Field.boolean(),
    /**
     * Why not, or null
     */
    reason: Field.default(Field.optional(Field.string()), null),
  },
) {
  /**
   * Says the party was joined
   * @param room The target room
   * @returns The packet
   */
  public static joined(room: number): HostedPartyJoinOutgoing {
    return HostedPartyJoinOutgoing.of({
      room,
      status: true,
    })
  }

  /**
   * Says why it couldn't be joined
   * @param room The target room
   * @param reason Why
   * @returns The packet
   */
  public static refused(
    room: number,
    reason: 'NPP' | 'BLK' | 'DIS',
  ): HostedPartyJoinOutgoing {
    return HostedPartyJoinOutgoing.of({
      room,
      status: false,
      reason,
    })
  }
}

/**
 * A hosted party's server
 * @class
 */
export class HostedPartyNodeOutgoing extends SmartFox.xt(
  Outgoing.HostedPartyNode,
  {
    /**
     * Whether it was found
     */
    status: Field.boolean(),
    /**
     * Where it is, or null
     */
    server: Field.default(
      Field.optional(Field.packet(HostedPartyServer)),
      null,
    ),
  },
) {
  /**
   * Says where the party is
   * @param room The target room
   * @param hostUuid The host's uuid
   * @param node The server
   * @returns The packet
   */
  public static found(
    room: number,
    hostUuid: string,
    node: string,
  ): HostedPartyNodeOutgoing {
    return HostedPartyNodeOutgoing.of({
      room,
      status: true,
      server: HostedPartyServer.of({ hostUuid, node }),
    })
  }

  /**
   * Says there is no such party
   * @param room The target room
   * @returns The packet
   */
  public static missing(room: number): HostedPartyNodeOutgoing {
    return HostedPartyNodeOutgoing.of({
      room,
      status: false,
    })
  }
}

/**
 * How long a player has left hosting
 * @class
 */
export class HostingTimeOutgoing extends SmartFox.xt(Outgoing.HostingTime, {
  /**
   * Seconds left
   */
  secondsLeft: Field.int32(),
}) {}

/**
 * A masterpiece on the party board
 */
export type BoardMasterpiece = {
  /**
   * Its id
   */
  readonly uniqueImageId: string

  /**
   * Its frame
   */
  readonly frame: number

  /**
   * The painter's username
   */
  readonly creatorName: string

  /**
   * The painter
   */
  readonly creatorGameId: number

  /**
   * The painter's uuid
   */
  readonly creatorUuid: string
}

/**
 * A board masterpiece in the client's own words
 */
type BoardEntry = {
  /**
   * Its frame
   */
  readonly frameId: number

  /**
   * Its picture's id
   */
  readonly resourceId: string

  /**
   * The painter's username
   */
  readonly userName: string

  /**
   * The painter
   */
  readonly creatorDBId: number

  /**
   * The painter's uuid
   */
  readonly creatorId: string
}

/**
 * The board's JSON
 */
type BoardPool = {
  /**
   * Every masterpiece on it
   */
  readonly pool: readonly BoardEntry[]
}

/**
 * The masterpieces
 * @class
 */
export class MasterpiecesOutgoing extends SmartFox.xt(Outgoing.Masterpieces, {
  /**
   * The masterpieces, sent as JSON or blank
   */
  pool: Field.transform<string, readonly BoardMasterpiece[]>(Field.string(), {
    /**
     * Reads the board's JSON
     * @param wire JSON text, or blank
     */
    decode: (wire: string): readonly BoardMasterpiece[] => {
      if (wire === '') return []

      const board = JSON.parse(wire) as BoardPool
      return board.pool.map((entry: BoardEntry): BoardMasterpiece => ({
        frame: entry.frameId,
        uniqueImageId: entry.resourceId,
        creatorName: entry.userName,
        creatorGameId: entry.creatorDBId,
        creatorUuid: entry.creatorId,
      }))
    },
    /**
     * Writes the board as JSON
     * @param pool masterpieces on the board
     */
    encode: (pool: readonly BoardMasterpiece[]): string => {
      if (pool.length === 0) return ''

      const board: BoardPool = {
        pool: pool.map((art: BoardMasterpiece): BoardEntry => ({
          frameId: art.frame,
          resourceId: art.uniqueImageId,
          userName: art.creatorName,
          creatorDBId: art.creatorGameId,
          creatorId: art.creatorUuid,
        })),
      }
      return JSON.stringify(board)
    },
  }),
}) {}

/**
 * The player's hosted party was ended
 * @class
 */
export class HostedPartyKilledOutgoing extends SmartFox.xt(
  Outgoing.HostedPartyKilled,
  {
    /**
     * The diamonds given back
     */
    refunded: Field.int32(),
  },
) {}

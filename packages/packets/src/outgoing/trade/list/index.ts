import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'
import { FramedMasterpiece } from '../../masterpiece/index.ts'
import { unsigned } from '../../unsigned/index.ts'

/**
 * Clothing on a trade list
 * @class
 */
export class TradedClothing extends Packet.of({
  /**
   * Its definition id
   */
  defId: Field.int32(),
  /**
   * Its place in the inventory
   */
  invId: Field.int32(),
  /**
   * Its colour
   */
  color: unsigned,
}) {}

/**
 * A den item on a trade list
 * @class
 */
export class TradedDenItem extends Packet.of({
  /**
   * Its definition id
   */
  defId: Field.int32(),
  /**
   * Its place in the inventory
   */
  invIdx: Field.int32(),
  /**
   * Which of its looks
   */
  version: Field.int32(),
  /**
   * The masterpiece it holds
   */
  masterpiece: Field.packet(FramedMasterpiece),
}) {}

/**
 * A pet on a trade list
 * @class
 */
export class TradedPet extends Packet.of({
  /**
   * The kind of pet
   */
  defId: Field.int32(),
  /**
   * Its place in the owner's pets
   */
  invId: Field.int32(),
  /**
   * The adoption time in seconds
   */
  createdTs: Field.int32(),
  /**
   * Its look
   */
  lBits: unsigned,
  /**
   * Extra traits
   */
  uBits: unsigned,
  /**
   * Unused look bits
   */
  eBits: unsigned,
  /**
   * Its name
   */
  name: Field.string(),
  /**
   * Its personality
   */
  personalityDefId: Field.int32(),
  /**
   * Its favourite toy
   */
  favoriteToyDefId: Field.int32(),
  /**
   * Its favourite food
   */
  favoriteFoodDefId: Field.int32(),
}) {}

/**
 * A player's trade list
 * @class
 */
export class TradeListOutgoing extends SmartFox.xt(Outgoing.TradeList, {
  /**
   * Whose trade list
   */
  userName: Field.string(),
  /**
   * The clothing
   */
  clothing: Field.default(Field.list(Field.packet(TradedClothing)), []),
  /**
   * The den items
   */
  denItems: Field.default(Field.list(Field.packet(TradedDenItem)), []),
  /**
   * The pets
   */
  pets: Field.default(Field.list(Field.packet(TradedPet)), []),
}) {}

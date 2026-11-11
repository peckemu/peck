import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'
import { MannequinLook } from '../mannequin/index.ts'
import { FramedMasterpiece } from '../../masterpiece/index.ts'

/**
 * A den item in its owner's list
 * @class
 */
export class InventoryDenItem extends Packet.of({
  /**
   * Its place in the player's den items
   */
  invIdx: Field.int32(),
  /**
   * Its definition id
   */
  defId: Field.int32(),
  /**
   * Its layer, or 0
   */
  categoryId: Field.int32(),
  /**
   * Its drawn look
   */
  version: Field.int32(),
  /**
   * The masterpiece in it
   */
  masterpiece: Field.packet(FramedMasterpiece),
  /**
   * The mannequin's look, or null
   */
  mannequin: Field.optional(Field.packet(MannequinLook)),
  /**
   * The den shop listing, or 0
   */
  denStoreInvIdx: Field.int32(),
}) {}

/**
 * The player's den items
 * @class
 */
export class DenItemsOutgoing extends SmartFox.xt(Outgoing.DenItems, {
  /**
   * The den room in use
   */
  activeDenIdx: Field.int32(),
  /**
   * How many items follow
   */
  itemCount: Field.int32(),
  /**
   * How many placed pets follow the items
   */
  petCount: Field.int32(),
  /**
   * The items, with no count in front
   */
  items: SmartFox.rest(Field.packet(InventoryDenItem)),
  /**
   * The placed pets' ids
   */
  pets: SmartFox.rest(Field.int32()),
}) {}

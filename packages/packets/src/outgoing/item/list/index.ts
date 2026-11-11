import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'
import { unsigned } from '../../unsigned/index.ts'

/**
 * Which list an il packet carries
 */
export const ItemListKind = {
  /**
   * The whole inventory
   */
  Inventory: 0,
  /**
   * What an avatar wears
   */
  Worn: 1,
  /**
   * Items added and taken
   */
  Change: 2,
} as const

/**
 * Something added to the inventory
 */
export type AddedItem = {
  /**
   * Its place in the inventory
   */
  readonly invId: number

  /**
   * Its definition id
   */
  readonly defId: number
}

/**
 * Inventory changes
 */
export type ItemChange = {
  /**
   * What is added
   */
  readonly added: readonly AddedItem[]

  /**
   * The places taken
   */
  readonly removed: readonly number[]
}

/**
 * An item in the inventory
 * @class
 */
export class ListedItem extends Packet.of({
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
  /**
   * The avatar slots wearing it
   */
  equippedAvatars: Field.string(),
  /**
   * The den shop listing, or 0
   */
  denStoreInvIdx: Field.int32(),
}) {}

/**
 * An item an avatar wears
 * @class
 */
export class WornItem extends Packet.of({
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
 * Added items then taken places, each led by its count
 */
const itemChange = Field.transform<readonly number[], ItemChange>(
  SmartFox.rest(Field.int32()),
  {
    /**
     * The change the client was sent
     * @param wire both counts then every value
     */
    decode: (wire: readonly number[]): ItemChange => {
      const [added = 0, , ...rest] = wire

      return {
        added: Array.from(
          { length: added },
          (_: unknown, index: number): AddedItem => ({
            invId: rest[index * 2] ?? 0,
            defId: rest[index * 2 + 1] ?? 0,
          }),
        ),
        removed: rest.slice(added * 2),
      }
    },
    /**
     * The change as values
     * @param change what was added and taken
     */
    encode: (change: ItemChange): readonly number[] => [
      change.added.length,
      change.removed.length,
      ...change.added.flatMap((item: AddedItem): number[] => [
        item.invId,
        item.defId,
      ]),
      ...change.removed,
    ],
  },
)

/**
 * Who an item list is for
 */
const itemListFields = {
  /**
   * Whether the avatar was found
   */
  found: Field.default(Field.boolean(), true),
  /**
   * The avatar's id among the player's avatars
   */
  perUserAvId: Field.int32(),
  /**
   * The player's username
   */
  userName: Field.string(),
  /**
   * The avatar's pattern, or 0
   */
  patternDefId: Field.int32(),
  /**
   * The eyes the avatar wears
   */
  eyesDefId: Field.int32(),
} as const

/**
 * A player's whole inventory
 * @class
 */
export class ItemListOutgoing extends SmartFox.xt(Outgoing.ItemList, {
  /**
   * Always the inventory
   */
  kind: Field.default(Field.int32(), ItemListKind.Inventory),
  ...itemListFields,
  /**
   * The items
   */
  items: Field.list(Field.packet(ListedItem)),
}) {}

/**
 * What an avatar wears
 * @class
 */
export class ItemWornOutgoing extends SmartFox.xt(Outgoing.ItemList, {
  /**
   * Always the worn list
   */
  kind: Field.default(Field.int32(), ItemListKind.Worn),
  ...itemListFields,
  /**
   * The items worn
   */
  items: Field.list(Field.packet(WornItem)),
}) {}

/**
 * Items added to and taken from the inventory
 * @class
 */
export class ItemChangeOutgoing extends SmartFox.xt(Outgoing.ItemList, {
  /**
   * Always a change
   */
  kind: Field.default(Field.int32(), ItemListKind.Change),
  /**
   * Whether the added item is worn
   */
  wear: Field.default(Field.boolean(), false),
  /**
   * The wearing avatar's id among the player's avatars
   */
  perUserAvId: Field.int32(),
  /**
   * The player's username
   */
  userName: Field.string(),
  /**
   * The added colour
   */
  color: Field.default(unsigned, 0),
  /**
   * What was added and taken
   */
  change: itemChange,
}) {}

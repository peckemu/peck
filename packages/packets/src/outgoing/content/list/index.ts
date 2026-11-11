import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Body types a generic list can have
 */
export const GenericListType = {
  /**
   * Clothing ids
   */
  Clothing: 1000,
  /**
   * Media and their names
   */
  Media: 1033,
  /**
   * Several typed groups of ids
   */
  Combined: 1060,
} as const

/**
 * A group of a combined list
 */
export type GenericListGroup = {
  /**
   * Its item type
   */
  readonly listType: number

  /**
   * Its ids
   */
  readonly ids: readonly number[]
}

/**
 * A picture on a media list
 * @class
 */
export class GenericListMedia extends Packet.of({
  /**
   * The picture
   */
  media: Field.int32(),
  /**
   * Its name string id
   */
  name: Field.int32(),
}) {}

/**
 * What every generic list starts with
 */
const genericListFields = {
  /**
   * The list id
   */
  listId: Field.int32(),
  /**
   * Its body type
   */
  listType: Field.int32(),
  /**
   * The title string id, or empty
   */
  titleStrId: Field.default(Field.string(), ''),
  /**
   * A field the client never reads
   */
  unused: Field.default(Field.string(), ''),
  /**
   * Whether the list is bought whole
   */
  diamondBundle: Field.transform<string, boolean>(Field.string(), {
    /**
     * Whether the client was told it's a bundle
     * @param wire true or false as text
     */
    decode: (wire: string): boolean => wire === 'true',
    /**
     * The flag as text
     * @param bundle whether it's bought whole
     */
    encode: (bundle: boolean): string => (bundle ? 'true' : 'false'),
  }),
  /**
   * What the whole list costs in diamonds
   */
  diamondCost: Field.int32(),
} as const

/**
 * Numbers sent as one comma list
 */
const commaList = Field.transform<string, readonly number[]>(Field.string(), {
  /**
   * The numbers the client sent
   * @param wire comma list, or blank
   */
  decode: (wire: string): readonly number[] =>
    wire === '' ? [] : wire.split(',').map(Number),
  /**
   * The numbers joined up
   * @param values every number in order
   */
  encode: (values: readonly number[]): string => values.join(','),
})

/**
 * A combined list's groups as they go over the wire
 * @class
 */
export class GenericListGroups extends Packet.of({
  /**
   * How many groups
   */
  count: Field.int32(),
  /**
   * Each group's item type
   */
  types: commaList,
  /**
   * How many ids each group has
   */
  sizes: commaList,
  /**
   * Every group's ids, one after another
   */
  ids: SmartFox.rest(Field.int32()),
}) {}

/**
 * A combined list's groups
 */
const combinedGroups = Field.transform<
  GenericListGroups,
  readonly GenericListGroup[]
>(Field.packet(GenericListGroups), {
  /**
   * The groups the client was sent
   * @param wire the groups laid out flat
   */
  decode: (wire: GenericListGroups): readonly GenericListGroup[] => {
    if (wire.count === 0) return []

    let next = 0
    return wire.types.map(
      (listType: number, index: number): GenericListGroup => {
        const start = next
        next += wire.sizes[index] ?? 0

        return { listType, ids: wire.ids.slice(start, next) }
      },
    )
  },
  /**
   * The groups laid out flat
   * @param groups each typed group
   */
  encode: (groups: readonly GenericListGroup[]): GenericListGroups =>
    GenericListGroups.of({
      count: groups.length,
      types: groups.map((group: GenericListGroup): number => group.listType),
      sizes: groups.map((group: GenericListGroup): number => group.ids.length),
      ids: groups.flatMap(
        (group: GenericListGroup): readonly number[] => group.ids,
      ),
    }),
})

/**
 * A generic list of ids
 * @class
 */
export class GenericListOutgoing extends SmartFox.xt(Outgoing.GenericList, {
  ...genericListFields,
  /**
   * The ids
   */
  ids: Field.list(Field.int32()),
}) {}

/**
 * A generic list of pictures
 * @class
 */
export class GenericMediaListOutgoing extends SmartFox.xt(
  Outgoing.GenericList,
  {
    ...genericListFields,
    /**
     * Always a media list
     */
    listType: Field.default(Field.int32(), GenericListType.Media),
    /**
     * Never a bundle
     */
    diamondBundle: Field.default(genericListFields.diamondBundle, false),
    /**
     * Never sold whole
     */
    diamondCost: Field.default(Field.int32(), 0),
    /**
     * The pictures
     */
    media: Field.list(Field.packet(GenericListMedia)),
  },
) {}

/**
 * A generic list split into typed groups
 * @class
 */
export class GenericCombinedListOutgoing extends SmartFox.xt(
  Outgoing.GenericList,
  {
    ...genericListFields,
    /**
     * Always a combined list
     */
    listType: Field.default(Field.int32(), GenericListType.Combined),
    /**
     * The groups
     */
    groups: combinedGroups,
  },
) {}

/**
 * A list sent back as it was stored
 * @class
 */
export class StoredListOutgoing extends SmartFox.xt(Outgoing.GenericList, {
  /**
   * The list asked for
   */
  listId: Field.int32(),
  /**
   * Its values, as they were stored
   */
  values: SmartFox.rest(Field.string()),
}) {}

import { inject, injectable } from '@needle-di/core'
import {
  GenericListCatalogue,
  MASTERPIECE_FRAME_LISTS,
  WALL_ART_LISTS,
  GenericListContents,
  type Shelf,
  ShopStock,
} from '@peck/game'
import {
  GenericCombinedListOutgoing,
  type GenericListGroup,
  GenericListIncoming,
  GenericListOutgoing,
  GenericListType,
  GenericMediaListOutgoing,
  StoredListOutgoing,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { on, type Session } from '@netifyjs/protocol'

import { GameClient } from '../../../clients/client/index.ts'

/**
 * Lists the client can't take empty
 * @sxip These lists should not be sent empty to the client otherwise it causes issues i found, why? no idea, just observed it
 */
const UNSAFE_EMPTY = {
  ids: new Set([16, 401, 416, 424, 624]),
  types: new Set([1037]),
}

/**
 * Sends a generic list
 * @class
 */
@injectable()
@signedIn
export class GenericListHandler {
  /**
   * Every generic list
   */
  private readonly lists = inject<GenericListCatalogue>(GenericListCatalogue)

  /**
   * The shop stock
   */
  private readonly stock = inject<ShopStock>(ShopStock)

  /**
   * The generic list contents
   */
  private readonly contents = inject<GenericListContents>(GenericListContents)

  /**
   * Sends the wanted list
   * @param session who sent it
   * @param packet the list they want
   */
  @on<GenericListIncoming>(GenericListIncoming)
  public async list(
    session: Session<GameClient>,
    packet: GenericListIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const contents = this.contents.get(packet.listId)
    if (contents) {
      return client.send<StoredListOutgoing>(
        StoredListOutgoing.of({
          room: packet.room,
          listId: packet.listId,
          values: contents,
        }),
      )
    }

    const frames =
      MASTERPIECE_FRAME_LISTS.get(packet.listId) ??
      WALL_ART_LISTS.get(packet.listId)
    if (frames) {
      return client.send<GenericMediaListOutgoing>(
        GenericMediaListOutgoing.of({
          room: packet.room,
          listId: packet.listId,
          media: frames,
        }),
      )
    }

    const list = this.lists.get(packet.listId)
    if (!list) return

    const shelf = this.stock.shelf(list.defId)
    const ids = shelf?.get(list.type) ?? list.ids

    const empty = ids.length === 0 && !shelf
    if (
      empty &&
      (UNSAFE_EMPTY.ids.has(list.defId) || UNSAFE_EMPTY.types.has(list.type))
    ) {
      return
    }

    const head = {
      room: packet.room,
      listId: list.defId,
      diamondCost: list.diamondCost,
      diamondBundle: list.diamondBundle,
    }

    if (list.type === GenericListType.Combined) {
      return client.send<GenericCombinedListOutgoing>(
        GenericCombinedListOutgoing.of({
          ...head,
          groups: this.groups(shelf, list.ids),
        }),
      )
    }

    await client.send<GenericListOutgoing>(
      GenericListOutgoing.of({ ...head, listType: list.type, ids }),
    )
  }

  /**
   * Splits a combined list into its groups
   * @param shelf What the shop sells
   * @param ids The list's own ids
   * @returns The groups
   */
  private groups(
    shelf: Shelf | null,
    ids: readonly number[],
  ): GenericListGroup[] {
    if (!shelf) return [{ listType: GenericListType.Clothing, ids }]

    return [...shelf].map(([listType, stocked]) => ({ listType, ids: stocked }))
  }
}

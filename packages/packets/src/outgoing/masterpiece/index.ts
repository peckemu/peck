import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../headers/index.ts'

/**
 * A den item's masterpiece as its owner sees it, blank if it holds none
 * @class
 */
export class FramedMasterpiece extends Packet.of({
  /**
   * Whether staff let it through
   */
  approved: Field.default(
    Field.transform<string, boolean>(Field.string(), {
      /**
       * Reads the client's word for it
       * @param wire text from the client
       */
      decode: (wire: string): boolean => wire === 'true',
      /**
       * Spells it out as a word
       * @param approved whether staff let it through
       */
      encode: (approved: boolean): string => String(approved),
    }),
    true,
  ),
  /**
   * Its picture's id
   */
  uniqueImageId: Field.default(Field.string(), ''),
  /**
   * Who painted it
   */
  creatorGameId: Field.default(Field.int32(), 0),
  /**
   * The painter's uuid
   */
  creatorUuid: Field.default(Field.string(), ''),
}) {}

/**
 * A masterpiece other players may see, blank if there's nothing to show
 * @class
 */
export class ShownMasterpiece extends Packet.of({
  /**
   * Its picture's id
   */
  uniqueImageId: Field.default(Field.string(), ''),
  /**
   * Who painted it
   */
  creatorGameId: Field.default(Field.int32(), 0),
  /**
   * The painter's uuid
   */
  creatorUuid: Field.default(Field.string(), ''),
}) {}

/**
 * A framed masterpiece placed in a den
 * @class
 */
export class DenMasterpiece extends Packet.of({
  /**
   * Its frame's definition id
   */
  defId: Field.int32(),
  /**
   * Its place in the owner's den items
   */
  invIdx: Field.int32(),
  /**
   * Its frame
   */
  version: Field.int32(),
  /**
   * Whether staff let it through
   */
  approved: Field.transform<string, boolean>(Field.string(), {
    /**
     * Reads the client's flag
     * @param wire text from the client
     */
    decode: (wire: string): boolean => wire === '1',
    /**
     * Writes 1, or nothing at all
     * @param approved whether staff let it through
     */
    encode: (approved: boolean): string => (approved ? '1' : ''),
  }),
  /**
   * The painting itself
   */
  masterpiece: Field.packet(ShownMasterpiece),
}) {}

/**
 * The masterpieces in a den
 * @class
 */
export class DenMasterpiecesOutgoing extends SmartFox.xt(
  Outgoing.DenMasterpieces,
  {
    /**
     * The masterpieces, counted
     */
    items: Field.list(Field.packet(DenMasterpiece)),
  },
) {}

/**
 * Who painted a masterpiece
 * @class
 */
export class MasterpieceCreatorOutgoing extends SmartFox.xt(
  Outgoing.MasterpieceCreator,
  {
    /**
     * Their username
     */
    creatorName: Field.string(),
  },
) {}

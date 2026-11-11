import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../headers/index.ts'

/**
 * Asks for the masterpieces in a den
 * @class
 */
export class DenMasterpiecesIncoming extends SmartFox.xt(
  Incoming.DenMasterpieces,
  {
    /**
     * Whose den
     */
    userName: Field.string(),
  },
) {}

/**
 * Asks for a masterpiece's painter
 * @class
 */
export class MasterpieceCreatorIncoming extends SmartFox.xt(
  Incoming.MasterpieceCreator,
  {
    /**
     * Its den
     */
    denUserName: Field.string(),
    /**
     * The masterpiece
     */
    uniqueImageId: Field.string(),
  },
) {}

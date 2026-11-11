import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Pays for a photo booth picture
 * @class
 */
export class AvatarPhotoIncoming extends SmartFox.xt(
  Incoming.AvatarPhoto,
  {},
) {}

/**
 * Asks about a photo booth picture
 * @class
 */
export class AvatarPhotoCheckIncoming extends SmartFox.xt(
  Incoming.AvatarPhotoCheck,
  {},
) {}

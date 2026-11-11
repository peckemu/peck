import { Guards } from '@netifyjs/protocol'

import { type Client } from '../../client/index.ts'

/**
 * Needs a logged in player
 */
export const signedIn = Guards.for<Client>().guard((session): string | null =>
  session.user?.authenticated === true ? null : 'Not logged in',
)

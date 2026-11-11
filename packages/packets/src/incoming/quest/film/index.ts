import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Finishes an adventure's film
 * @class
 */
export class QuestFilmIncoming extends SmartFox.xt(Incoming.QuestFilm, {}) {}

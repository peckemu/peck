import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Plays a film
 * @class
 */
export class QuestFilmOutgoing extends SmartFox.xt(Outgoing.QuestFilm, {
  /**
   * The film
   */
  mediaId: Field.int32(),
}) {}

/**
 * Loads a film
 * @class
 */
export class QuestPreloadOutgoing extends SmartFox.xt(Outgoing.QuestPreload, {
  /**
   * The film
   */
  mediaId: Field.int32(),
}) {}

/**
 * Fades the screen
 * @class
 */
export class QuestFadeOutgoing extends SmartFox.xt(Outgoing.QuestFade, {
  /**
   * Whether it fades in
   */
  fadeIn: Field.int32(),
}) {}

/**
 * Shakes the room
 * @class
 */
export class QuestShakeOutgoing extends SmartFox.xt(Outgoing.QuestShake, {
  /**
   * How long
   */
  milliseconds: Field.float64(),
}) {}

/**
 * Plays a sound
 * @class
 */
export class QuestSoundOutgoing extends SmartFox.xt(Outgoing.QuestSound, {
  /**
   * The sound
   */
  name: Field.string(),
}) {}

/**
 * Plays a voice over
 * @class
 */
export class QuestVoiceOverOutgoing extends SmartFox.xt(
  Outgoing.QuestVoiceOver,
  {
    /**
     * The voice over
     */
    name: Field.string(),
    /**
     * Its subtitle
     */
    subtitle: Field.string(),
  },
) {}

/**
 * Changes the music
 * @class
 */
export class QuestMusicOutgoing extends SmartFox.xt(Outgoing.QuestMusic, {
  /**
   * The music, or 0
   */
  name: Field.string(),
}) {}

/**
 * Loads a sound pack
 * @class
 */
export class QuestMediaLibraryOutgoing extends SmartFox.xt(
  Outgoing.QuestMediaLibrary,
  {
    /**
     * The sound pack
     */
    mediaId: Field.int32(),
  },
) {}

/**
 * Loads a sound pack
 * @class
 */
export class QuestSoundPackOutgoing extends SmartFox.xt(
  Outgoing.QuestSoundPack,
  {
    /**
     * The sound pack
     */
    mediaId: Field.int32(),
  },
) {}

/**
 * Records a page view
 * @class
 */
export class QuestPostUriOutgoing extends SmartFox.xt(Outgoing.QuestPostUri, {
  /**
   * The page
   */
  uri: Field.string(),
}) {}

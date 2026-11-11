import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * A minigame as the client lists it
 * @class
 */
export class DescribedMinigame extends Packet.of({
  /**
   * The game's id
   */
  defId: Field.int32(),
  /**
   * Its name string id
   */
  titleStrId: Field.int32(),
  /**
   * The server extension it runs on
   */
  extName: Field.string(),
  /**
   * The game movie
   */
  swfName: Field.string(),
  /**
   * The fewest players
   */
  minPlayers: Field.int32(),
  /**
   * The most players it holds
   */
  maxPlayers: Field.int32(),
  /**
   * The most players watching
   */
  maxSpectators: Field.int32(),
  /**
   * The game type
   */
  type: Field.int32(),
  /**
   * Its card picture
   */
  gameCardMediaId: Field.int32(),
  /**
   * The user variable counting plays
   */
  gameCountUserVarRef: Field.int32(),
  /**
   * A user variable of its own
   */
  custom1UserVarRef: Field.int32(),
  /**
   * Another user variable of its own
   */
  custom2UserVarRef: Field.int32(),
  /**
   * Whether it is played against another player
   */
  readyForPvp: Field.boolean(),
  /**
   * Its gem multiplier
   */
  gemMultiplier: Field.int32(),
  /**
   * The needed pet, or 0
   */
  petDefId: Field.int32(),
  /**
   * The user variable unlocking pro mode
   */
  proModeUserVarRefId: Field.int32(),
  /**
   * The user variable its scores go in
   */
  leaderboardUserVarRef: Field.int32(),
  /**
   * Its icon in the game library
   */
  gameLibraryIconMediaId: Field.int32(),
  /**
   * 1 land, 2 ocean, or 0
   */
  requiredAvatarType: Field.int32(),
}) {}

/**
 * Minigames
 * @class
 */
export class MinigameInfoOutgoing extends SmartFox.xt(Outgoing.MinigameInfo, {
  /**
   * The games
   */
  games: Field.list(Field.packet(DescribedMinigame)),
}) {}

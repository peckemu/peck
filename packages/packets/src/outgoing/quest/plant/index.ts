import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * A plant that took root
 * @class
 */
export class PlantedSeed extends Packet.of({
  /**
   * The plant's actor id
   */
  actorName: Field.string(),
  /**
   * The seed
   */
  defId: Field.int32(),
  /**
   * Where across
   */
  x: Field.int32(),
  /**
   * Where down
   */
  y: Field.int32(),
  /**
   * The planter's session id
   */
  launcherUserId: Field.int32(),
}) {}

/**
 * A seed count
 * @class
 */
export class QuestSeedOutgoing extends SmartFox.xt(Outgoing.QuestSeed, {
  /**
   * The seed, or 0
   */
  defId: Field.int32(),
  /**
   * How many are held
   */
  count: Field.int32(),
  /**
   * The most held
   */
  max: Field.int32(),
}) {}

/**
 * A seed was planted
 * @class
 */
export class QuestPlantOutgoing extends SmartFox.xt(Outgoing.QuestPlant, {
  /**
   * Whether it took root
   */
  planted: Field.boolean(),
  /**
   * The planter's username
   */
  userName: Field.string(),
  /**
   * The plant, or null
   */
  plant: Field.default(Field.optional(Field.packet(PlantedSeed)), null),
}) {
  /**
   * Says a seed took root
   * @param room The target room
   * @param userName The planter's username
   * @param plant The plant
   * @returns The packet
   */
  public static planted(
    room: number,
    userName: string,
    plant: PlantedSeed,
  ): QuestPlantOutgoing {
    return QuestPlantOutgoing.of({
      room,
      planted: true,
      userName,
      plant,
    })
  }

  /**
   * Refuses a seed
   * @param room The target room
   * @param userName The planter's username
   * @returns The packet
   */
  public static refused(room: number, userName: string): QuestPlantOutgoing {
    return QuestPlantOutgoing.of({
      room,
      planted: false,
      userName,
    })
  }
}

/**
 * A plant ate a phantom
 * @class
 */
export class QuestPlantAteOutgoing extends SmartFox.xt(Outgoing.QuestPlantAte, {
  /**
   * The plant
   */
  plantActorId: Field.string(),
  /**
   * The phantom
   */
  phantomActorId: Field.string(),
}) {}

/**
 * A plant recoils
 * @class
 */
export class QuestRecoilOutgoing extends SmartFox.xt(Outgoing.QuestRecoil, {
  /**
   * The plant
   */
  actorId: Field.string(),
}) {}

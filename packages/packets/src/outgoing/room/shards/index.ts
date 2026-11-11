import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * A shard in the server selector
 * @class
 */
export class Shard extends Packet.of({
  /**
   * The shard's id
   */
  id: Field.int32(),
  /**
   * Its language id
   */
  language: Field.int32(),
  /**
   * How full it is
   */
  population: Field.int32(),
  /**
   * How many buddies are on it
   */
  buddies: Field.int32(),
}) {}

/**
 * A server node and its shards
 * @class
 */
export class ShardNode extends Packet.of({
  /**
   * The node's host
   */
  host: Field.string(),
  /**
   * Its shards
   */
  shards: SmartFox.rest(Field.packet(Shard)),
}) {}

/**
 * The shards on each node
 * @class
 */
export class ShardListOutgoing extends SmartFox.xt(Outgoing.ShardList, {
  /**
   * Each host and its shards
   */
  nodes: SmartFox.rest(Field.packet(ShardNode)),
}) {}

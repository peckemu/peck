import { Field, type TransformField } from '@netifyjs/protocol'

/**
 * A colour or bit field the client reads unsigned
 */
export const unsigned: TransformField<number, number> = Field.transform<
  number,
  number
>(Field.uint32(), {
  /**
   * The value as the client sent it
   * @param wire unsigned value
   */
  decode: (wire: number): number => wire,
  /**
   * The value as the client reads it
   * @param value value as stored
   */
  encode: (value: number): number => value >>> 0,
})

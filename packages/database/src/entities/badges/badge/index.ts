import {
  currentTimestamp,
  Entity,
  Field,
  type filledKey,
  Id,
  type idKey,
  sql,
  uuid,
} from 'uql-orm'

import { Account } from '../../accounts/account/index.ts'

/**
 * A badge staff hand out
 * @class
 */
@Entity<Badge>({
  name: 'badges',
  checks: [
    {
      name: 'badges_key_check',
      where: (badge) => sql`
        char_length(${badge.key}) BETWEEN 1 AND 40
        AND translate(${badge.key}, 'abcdefghijklmnopqrstuvwxyz0123456789-', '') = ''
      `,
    },
    {
      name: 'badges_name_check',
      where: (badge) => sql`char_length(btrim(${badge.name})) BETWEEN 1 AND 40`,
    },
    {
      name: 'badges_description_check',
      where: (badge) => sql`char_length(${badge.description}) <= 280`,
    },
    {
      name: 'badges_color_check',
      where: (badge) => sql`
        char_length(${badge.color}) = 7
        AND left(${badge.color}, 1) = '#'
        AND translate(lower(substr(${badge.color}, 2)), '0123456789abcdef', '') = ''
      `,
    },
    { name: 'badges_position_check', where: { position: { $gte: 0 } } },
  ],
})
export class Badge {
  /**
   * Primary key column
   */
  declare public [idKey]?: 'id'

  /**
   * Columns Postgres fills in
   */
  declare public [filledKey]?:
    'id' | 'description' | 'position' | 'hidden' | 'createdAt' | 'updatedAt'

  /**
   * Its id
   */
  @Id({ type: 'uuid', defaultValue: uuid })
  public id!: string

  /**
   * Lowercase slug staff refer to it by
   */
  @Field({ type: 'text', nullable: false, unique: true })
  public key!: string

  /**
   * What players see it called
   */
  @Field({ type: 'text', nullable: false })
  public name!: string

  /**
   * What it was given for
   */
  @Field({ type: 'text', nullable: false, defaultValue: '' })
  public description!: string

  /**
   * Bucket key of its picture, or null
   */
  @Field({ type: 'text', nullable: true })
  public icon?: string | null

  /**
   * Hex colour it is drawn in
   */
  @Field({ type: 'text', nullable: false })
  public color!: string

  /**
   * Where it sits in lists
   */
  @Field({
    type: Number,
    columnType: 'integer',
    nullable: false,
    defaultValue: 0,
  })
  public position!: number

  /**
   * Kept off public pages
   */
  @Field({ type: Boolean, nullable: false, defaultValue: false })
  public hidden!: boolean

  /**
   * Staff member who made it
   */
  @Field({ references: () => Account, nullable: true, onDelete: 'SET NULL' })
  public createdBy?: string | null

  /**
   * When it was made
   */
  @Field({ type: Date, nullable: false, defaultValue: currentTimestamp })
  public createdAt!: Date

  /**
   * When it last changed
   */
  @Field({
    type: Date,
    nullable: false,
    defaultValue: currentTimestamp,
    onUpdate: () => new Date(),
  })
  public updatedAt!: Date
}

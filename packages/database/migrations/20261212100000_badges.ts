import { currentTimestamp, uuid } from 'uql-orm'
import { defineBuilderMigration } from 'uql-orm/migrate'

import { addChecks } from '../src/checks/index.ts'

/**
 * Creates the badge tables
 */
export default defineBuilderMigration({
  /**
   * Applies the migration
   * @param schema the schema builder
   */
  async up(schema) {
    await schema.createTable('badges', (table) => {
      table.uuid('id').primaryKey().defaultValue(uuid)
      table.text('key').notNullable().unique()
      table.text('name').notNullable()
      table.text('description').notNullable().defaultValue('')
      table.text('icon').nullable()
      table.text('color').notNullable()
      table.integer('position').notNullable().defaultValue(0)
      table.boolean('hidden').notNullable().defaultValue(false)
      table
        .uuid('created_by')
        .nullable()
        .references('accounts', 'id')
        .onDelete('SET NULL')
      table
        .timestamptz('created_at')
        .notNullable()
        .defaultValue(currentTimestamp)
      table
        .timestamptz('updated_at')
        .notNullable()
        .defaultValue(currentTimestamp)
      table.index(['created_by'], 'badges__created_by_idx')
    })

    await addChecks(schema, 'badges', {
      _uql_badges__badges_key_check_8410ed: `char_length("key") BETWEEN 1 AND 40 AND translate("key", 'abcdefghijklmnopqrstuvwxyz0123456789-', '') = ''`,
      _uql_badges__badges_name_check_f36413:
        'char_length(btrim("name")) BETWEEN 1 AND 40',
      _uql_badges__badges_description_check_26f234:
        'char_length("description") <= 280',
      _uql_badges__badges_color_check_2c9419: `char_length("color") = 7 AND left("color", 1) = '#' AND translate(lower(substr("color", 2)), '0123456789abcdef', '') = ''`,
      _uql_badges__badges_position_check_7aee25: '"position" >= 0',
    })

    await schema.createTable('account_badges', (table) => {
      table
        .uuid('account_id')
        .notNullable()
        .references('accounts', 'id')
        .onDelete('CASCADE')
      table
        .uuid('badge_id')
        .notNullable()
        .references('badges', 'id')
        .onDelete('CASCADE')
      table
        .uuid('granted_by')
        .nullable()
        .references('accounts', 'id')
        .onDelete('SET NULL')
      table
        .timestamptz('granted_at')
        .notNullable()
        .defaultValue(currentTimestamp)
      table.text('note').nullable()
      table.primaryKey(['account_id', 'badge_id'])
      table.index(['badge_id'], 'account_badges__badge_id_idx')
      table.index(['granted_by'], 'account_badges__granted_by_idx')
    })

    await addChecks(schema, 'account_badges', {
      _uql_account_badges__account_badges_note_check_2d8d82:
        'char_length("note") <= 280',
    })
  },

  /**
   * Reverts the migration
   * @param schema the schema builder
   */
  async down(schema) {
    await schema.dropTable('account_badges')
    await schema.dropTable('badges')
  },
})

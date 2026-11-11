import { Field } from '@netifyjs/protocol'
import { type ChatKind, ChatKind as Kind, isChatKind } from '@peck/shared'

import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * The raw text
 */
/**
 * The kinds with an extra value
 */
const WITH_EXTRA: ReadonlySet<number> = new Set([Kind.Action, Kind.CustomPvp])

/**
 * A chat message split into its parts
 */
type Parts = {
  /**
   * What was said
   */
  readonly text: string

  /**
   * How it was made
   */
  readonly kind: number

  /**
   * The value
   */
  readonly extra: string
}

/**
 * Splits a chat message
 * @param written The text
 * @returns The parts, or null
 */
const split = (written: string): Parts | null => {
  const parts = written.split('%')
  if (parts.length < 2) return null

  const last = parts.at(-1) ?? ''
  const before = Number(parts.at(-2))

  if (parts.length >= 3 && /^-?\d+$/.test(last) && WITH_EXTRA.has(before)) {
    return { text: parts.slice(0, -2).join('%'), kind: before, extra: last }
  }

  return { text: parts.slice(0, -1).join('%'), kind: Number(last), extra: '' }
}

/**
 * Turns the client's entities back into text
 * @param text chat text as sent
 */
const decoded = (text: string): string =>
  text
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&apos;', "'")
    .replaceAll('&quot;', '"')
    .replaceAll('&amp;', '&')

/**
 * A public chat message
 * @class
 */
export class PublicChatIncoming extends SmartFox.sys(
  Incoming.PublicChat,
  {
    /**
     * The decoded text
     */
    text: Field.transform<string, string>(Field.string(), {
      /**
       * The message without its kind, entities turned back into text
       * @param written what the client sent
       */
      decode: (written: string): string => {
        const parts = split(written)
        if (!parts) throw new Error('Chat has no kind')

        return decoded(parts.text)
      },
      /**
       * Never written back
       * @param text the message
       */
      encode: (text: string): string => text,
    }),
    /**
     * How the message was made
     */
    kind: Field.transform<string, ChatKind>(Field.string(), {
      /**
       * The kind at the end of the message
       * @param written what the client sent
       */
      decode: (written: string): ChatKind => {
        const kind = split(written)?.kind ?? -1
        if (!isChatKind(kind)) throw new Error('Chat has an unknown kind')

        return kind
      },
      /**
       * Never written back
       * @param kind the kind
       */
      encode: (kind: ChatKind): string => String(kind),
    }),
    /**
     * The value after the kind, for actions and PvP
     */
    extra: Field.transform<string, string>(Field.string(), {
      /**
       * The extra value, or nothing
       * @param written what the client sent
       */
      decode: (written: string): string => split(written)?.extra ?? '',
      /**
       * Never written back
       * @param extra the value
       */
      encode: (extra: string): string => extra,
    }),
  },
  { paths: { text: 'txt', kind: 'txt', extra: 'txt' } },
) {}

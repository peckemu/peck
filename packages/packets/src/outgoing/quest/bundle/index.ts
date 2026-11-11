import { Field } from '@netifyjs/protocol'
import { deflateSync, inflateSync } from 'node:zlib'

import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * One bundled message
 */
export type BundledMessage = {
  /**
   * Its header
   */
  readonly header: string

  /**
   * Its fields
   */
  readonly fields: readonly string[]
}

/**
 * Packs messages into a deflated, base64 bundle
 * @class
 */
class BundleCodec {
  /**
   * Packs the messages
   * @param messages what goes in the bundle
   */
  public static pack(messages: readonly BundledMessage[]): string {
    const parts = [BundleCodec.short(messages.length)]
    for (const { header, fields } of messages) {
      parts.push(BundleCodec.short(fields.length + 1))
      for (const text of [header, ...fields]) {
        parts.push(BundleCodec.utf(text))
      }
    }

    return deflateSync(Buffer.concat(parts)).toString('base64')
  }

  /**
   * Unpacks the messages
   * @param payload bundle off the wire
   */
  public static unpack(payload: string): readonly BundledMessage[] {
    const bytes = BundleCodec.inflate(payload)
    const messages: BundledMessage[] = []

    let offset = 2
    for (let message = bytes.readInt16BE(0); message > 0; message--) {
      const texts: string[] = []
      const count = bytes.readInt16BE(offset)
      offset += 2

      for (let index = 0; index < count; index++) {
        const length = bytes.readUInt16BE(offset)
        texts.push(bytes.toString('utf8', offset + 2, offset + 2 + length))
        offset += 2 + length
      }

      const [header = '', ...fields] = texts
      messages.push({ header, fields })
    }

    return messages
  }

  /**
   * Inflates a bundle
   * @param payload bundle off the wire
   */
  private static inflate(payload: string): Buffer {
    try {
      return inflateSync(Buffer.from(payload, 'base64'))
    } catch (cause) {
      throw new Error('Bundle is corrupt', { cause })
    }
  }

  /**
   * Writes a short
   * @param value number to write
   */
  private static short(value: number): Buffer {
    const bytes = Buffer.alloc(2)
    bytes.writeInt16BE(value)
    return bytes
  }

  /**
   * Writes a string with its length
   * @param text string to write
   */
  private static utf(text: string): Buffer {
    const bytes = Buffer.from(text, 'utf8')
    const length = Buffer.alloc(2)
    length.writeUInt16BE(bytes.length)
    return Buffer.concat([length, bytes])
  }
}

/**
 * Several adventure messages
 * @class
 */
export class QuestBundleOutgoing extends SmartFox.xt(Outgoing.QuestBundle, {
  /**
   * The messages, packed
   */
  messages: Field.transform<string, readonly BundledMessage[]>(Field.string(), {
    /**
     * The messages as the bundle held them
     * @param payload deflated base64 bundle
     */
    decode: (payload: string): readonly BundledMessage[] =>
      BundleCodec.unpack(payload),
    /**
     * The bundle the client unpacks
     * @param messages what goes in it
     */
    encode: (messages: readonly BundledMessage[]): string =>
      BundleCodec.pack(messages),
  }),
}) {}

import {
  type FallbackField,
  Field,
  type Fields,
  type FieldType,
  type ListOptions,
  Packet,
  type PacketClass,
} from '@netifyjs/protocol'

import { RestField } from '../rest/index.ts'

/**
 * Any SmartFox packet, coming in or going out
 */
export type SmartFoxPacket = {
  /**
   * Room it came from or goes to
   */
  readonly room: number
}

/**
 * A packet the server sends
 */
export type OutgoingPacket = SmartFoxPacket

/**
 * How a packet goes over the wire
 */
export type SmartFoxFormat = 'xt' | 'sys' | 'json'

/**
 * Where a sys packet's fields sit in its XML
 */
export type SysLayout = {
  /**
   * Path under body for each field, like login/@z
   */
  readonly paths: Readonly<Record<string, string>>
  /**
   * Field that gets the msg element's h attribute, or null
   */
  readonly signature: string | null
  /**
   * Field that gets the raw text inside body, or null
   */
  readonly signedBody: string | null
}

/**
 * A packet's SmartFox details
 */
export type SmartFoxMeta = {
  /**
   * Command or action it's sent as
   */
  readonly header: string
  /**
   * Which of SmartFox's formats it uses
   */
  readonly format: SmartFoxFormat
  /**
   * Room it goes out with if none is given
   */
  readonly room: number
  /**
   * Leaves the room out of an XT frame
   */
  readonly roomless: boolean
  /**
   * Where a sys packet's fields sit
   */
  readonly layout: SysLayout
}

/**
 * Settings for an XT or JSON packet
 */
export type SmartFoxOptions = {
  /**
   * Room it goes out with if none is given
   */
  readonly room?: number
  /**
   * Leaves the room out of an XT frame
   */
  readonly roomless?: boolean
}

/**
 * Settings for a sys packet
 */
export type SysOptions = SmartFoxOptions & {
  /**
   * Path under body for each field, like login/@z
   */
  readonly paths?: Readonly<Record<string, string>>
  /**
   * Field that gets the msg element's h attribute
   */
  readonly signature?: string
  /**
   * Field that gets the raw text inside body
   */
  readonly signedBody?: string
}

/**
 * Fields plus the room every SmartFox packet carries
 */
export type RoomFields<F extends Fields> = F & {
  /**
   * Room it came from or goes to
   */
  readonly room: FallbackField<number>
}

/**
 * A Netify packet class with its SmartFox details
 */
export type SmartFoxClass<F extends Fields> = PacketClass<RoomFields<F>> & {
  /**
   * Header, format and room
   */
  readonly smartfox: SmartFoxMeta
}

/**
 * Builds Netify packets that speak SmartFox
 * @class
 */
export class SmartFox {
  /**
   * A packet sent as an %xt% string
   * @param header command it's sent as
   * @param fields values in wire order
   * @param options room and logging settings
   */
  public static xt<const F extends Fields>(
    header: string,
    fields: F,
    options: SmartFoxOptions = {},
  ): SmartFoxClass<F> {
    return SmartFox.define<F>(header, 'xt', fields, options, {})
  }

  /**
   * A packet sent as sys XML
   * @param header body action it's sent as
   * @param fields its values
   * @param options where each value sits
   */
  public static sys<const F extends Fields>(
    header: string,
    fields: F,
    options: SysOptions = {},
  ): SmartFoxClass<F> {
    return SmartFox.define<F>(header, 'sys', fields, options, options)
  }

  /**
   * A packet sent as a JSON object
   * @param header command it's sent as
   * @param fields its values, by key
   * @param options room and logging settings
   */
  public static json<const F extends Fields>(
    header: string,
    fields: F,
    options: SmartFoxOptions = {},
  ): SmartFoxClass<F> {
    return SmartFox.define<F>(header, 'json', fields, options, {})
  }

  /**
   * Every XT value left, with no count in front
   * @param item each value's field
   * @param options how many values it allows
   */
  public static rest<T>(
    item: FieldType<T>,
    options: ListOptions = {},
  ): RestField<T> {
    return new RestField<T>(item, options)
  }

  /**
   * Makes the Netify class and pins the details on it
   * @param header command or action
   * @param format which format it uses
   * @param fields its values
   * @param options room and logging settings
   * @param sys where sys values sit
   */
  private static define<F extends Fields>(
    header: string,
    format: SmartFoxFormat,
    fields: F,
    options: SmartFoxOptions,
    sys: SysOptions,
  ): SmartFoxClass<F> {
    const room = options.room ?? (format === 'sys' ? 0 : -1)
    const type = Packet.of<RoomFields<F>>({
      ...fields,
      room: Field.default<number>(Field.int32(), room),
    })

    const smartfox: SmartFoxMeta = {
      header,
      format,
      room,
      roomless: options.roomless ?? false,
      layout: {
        paths: sys.paths ?? {},
        signature: sys.signature ?? null,
        signedBody: sys.signedBody ?? null,
      },
    }
    return Object.assign(type, { smartfox })
  }
}

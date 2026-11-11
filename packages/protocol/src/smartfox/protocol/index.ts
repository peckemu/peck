import { DecoderError, EncoderError } from '@netifyjs/netify'
import {
  BooleanField,
  CustomField,
  FallbackField,
  type FieldType,
  JsonField,
  ListField,
  LiteralField,
  NestedField,
  NumberField,
  OptionalField,
  type PacketAttempt,
  type Schema,
  type SchemaEntry,
  TextField,
  TextProtocol,
  TransformField,
  UnionField,
} from '@netifyjs/protocol'
import { XML } from 'bun'

import {
  type SmartFoxFormat,
  type SmartFoxMeta,
  type SmartFoxPacket,
} from '../packet/index.ts'
import { SysElement } from '../element/index.ts'
import { PolicyRequest, RawPacket } from '../raw/index.ts'
import { RestField } from '../rest/index.ts'

/**
 * Any SmartFox packet class, whatever its fields
 */
export type AnySmartFoxClass = {
  /**
   * Header, format and room
   */
  readonly smartfox: SmartFoxMeta
  /**
   * Netify's schema for its fields
   */
  readonly schema: Schema
  /**
   * Class name, for errors
   */
  readonly name: string
  /**
   * Builds one from field values and checks it
   * @param values the values by name
   */
  tryOf(values: unknown): PacketAttempt<unknown>
}

/**
 * Values still to read from an XT frame
 */
type Cursor = {
  /**
   * Command the values came with
   */
  readonly header: string
  /**
   * Every value after the room
   */
  readonly args: readonly string[]
  /**
   * Next value to read
   */
  index: number
}

/**
 * Settings for the protocol
 */
export type SmartFoxProtocolOptions = {
  /**
   * Biggest frame a client may send, 64 KiB by default
   */
  readonly maxFrameLength?: number
  /**
   * Packets the server reads
   */
  readonly incoming: readonly AnySmartFoxClass[]
}

/**
 * Animal Jam Classic's SmartFox wire format on Netify
 * @class
 */
export class SmartFoxProtocol extends TextProtocol {
  /**
   * Sent back to a policy request
   */
  public static readonly policy: string =
    '<cross-domain-policy><allow-access-from domain="*" to-ports="*"/></cross-domain-policy>'

  /**
   * Registered packets by format and header
   */
  private readonly incoming: ReadonlyMap<string, AnySmartFoxClass>

  /**
   * @param options frame limit and packets to read
   */
  private constructor(options: SmartFoxProtocolOptions) {
    super(
      {
        /**
         * Biggest frame a client may send
         */
        maxFrameLength:
          options.maxFrameLength ?? TextProtocol.defaultMaxFrameLength,
        /**
         * Server side of the connection
         */
        role: 'server',
      },
      'null',
    )

    const incoming = new Map<string, AnySmartFoxClass>()
    for (const type of options.incoming) {
      const key = SmartFoxProtocol.key(
        type.smartfox.format,
        type.smartfox.header,
      )
      if (incoming.has(key)) throw new Error(`${key} is registered twice`)

      incoming.set(key, type)
    }

    this.incoming = incoming
  }

  /**
   * Makes a packet from read values
   * @param type the packet class
   * @param values its fields by name
   */
  private static build(
    type: AnySmartFoxClass,
    values: Readonly<Record<string, unknown>>,
  ): object {
    const attempt = type.tryOf(values)
    if (!attempt.ok) {
      throw new DecoderError(`${type.smartfox.header}: ${attempt.reason}`)
    }

    const { packet } = attempt
    if (typeof packet !== 'object' || packet === null) {
      throw new DecoderError(`${type.smartfox.header} did not make a packet`)
    }

    return packet
  }

  /**
   * Whether a value is a SmartFox packet class
   * @param value anything
   */
  public static isClass(value: unknown): value is AnySmartFoxClass {
    return typeof value === 'function' && 'smartfox' in value
  }

  /**
   * Whether a value is a packet with a room
   * @param value anything decoded
   */
  public static isPacket(value: unknown): value is SmartFoxPacket {
    return (
      typeof value === 'object' &&
      value !== null &&
      'room' in value &&
      typeof value.room === 'number'
    )
  }

  /**
   * Makes the protocol
   * @param options frame limit and packets to read
   */
  public static of(options: SmartFoxProtocolOptions): SmartFoxProtocol {
    return new SmartFoxProtocol(options)
  }

  /**
   * Turns one frame into a packet
   * @param text the frame without its NUL
   */
  protected parse(text: string): object {
    if (text === PolicyRequest.frame) return new PolicyRequest()

    switch (text.charAt(0)) {
      case '%':
        return this.xt(text)
      case '<':
        return this.sys(text)
      case '{':
        return this.json(text)
      default:
        throw new DecoderError('Frame has an unknown format')
    }
  }

  /**
   * Turns a packet into one frame
   * @param packet a SmartFox packet or a ready frame
   */
  protected format(packet: unknown): string | null {
    if (typeof packet === 'string') return SmartFoxProtocol.checked(packet)
    if (typeof packet !== 'object' || packet === null) return null

    const type: unknown = packet.constructor
    if (!SmartFoxProtocol.isClass(type)) return null

    const meta = type.smartfox
    const refusal = type.schema.refusal(packet)
    if (refusal !== null) {
      throw new EncoderError(`${meta.header}: ${refusal}`)
    }

    const entries = SmartFoxProtocol.fields(type)
    const room = (packet as { readonly room: number }).room
    switch (meta.format) {
      case 'xt':
        return SmartFoxProtocol.checked(
          SmartFoxProtocol.writeXt(meta, room, packet, entries),
        )
      case 'sys':
        return SmartFoxProtocol.writeSys(meta, room, packet, entries)
      case 'json':
        return JSON.stringify({
          t: 'xt',
          b: {
            r: room,
            o: {
              _cmd: meta.header,
              ...SmartFoxProtocol.values(packet, entries),
            },
          },
        })
    }
  }

  /**
   * Reads an %xt% frame
   * @param text the frame
   */
  private xt(text: string): object {
    if (text.length < 2 || !text.endsWith('%')) {
      throw new DecoderError('XT frame is malformed')
    }

    const [handler, , header, room, ...args] = text.slice(1, -1).split('%')
    if (handler !== 'xt' || header === undefined || room === undefined) {
      throw new DecoderError('XT frame is malformed')
    }

    const roomId = SmartFoxProtocol.integer(room)
    if (roomId === null) throw new DecoderError('Room is not a number')

    const type = this.incoming.get(SmartFoxProtocol.key('xt', header))
    if (type === undefined) return new RawPacket(header, roomId, 'xt', args)

    const cursor: Cursor = { header, args, index: 0 }
    const values: Record<string, unknown> = { room: roomId }
    for (const entry of SmartFoxProtocol.fields(type)) {
      values[entry.name] = SmartFoxProtocol.readXt(
        entry.field,
        cursor,
        entry.name,
      )
    }

    return SmartFoxProtocol.build(type, values)
  }

  /**
   * Reads a sys XML frame
   * @param text the frame
   */
  private sys(text: string): object {
    if (SmartFoxProtocol.forbidden(text)) {
      throw new DecoderError('XML has forbidden markup')
    }

    let document: unknown
    try {
      document = XML.parse(text)
    } catch (cause) {
      throw new DecoderError('XML is invalid', { cause })
    }

    const msg = SmartFoxProtocol.child(document, 'msg')
    const body = SmartFoxProtocol.child(msg, 'body')
    const header = SmartFoxProtocol.child(body, '@action')
    if (typeof header !== 'string') {
      throw new DecoderError('XML is not a SmartFox message')
    }

    const written = SmartFoxProtocol.child(body, '@r')
    const room = SmartFoxProtocol.integer(
      typeof written === 'string' ? written : '-1',
    )
    if (room === null) throw new DecoderError('Room is not a number')

    const type = this.incoming.get(SmartFoxProtocol.key('sys', header))
    if (type === undefined) return new RawPacket(header, room, 'sys')

    const { layout } = type.smartfox
    const signature = SmartFoxProtocol.child(msg, '@h')
    const values: Record<string, unknown> = { room }
    for (const entry of SmartFoxProtocol.fields(type)) {
      if (entry.name === layout.signature) {
        values[entry.name] = typeof signature === 'string' ? signature : null
        continue
      }

      if (entry.name === layout.signedBody) {
        values[entry.name] = SmartFoxProtocol.inside(text)
        continue
      }

      const path = layout.paths[entry.name]
      if (path === undefined) continue

      values[entry.name] = SmartFoxProtocol.readText(
        entry.field,
        SmartFoxProtocol.at(body, path),
        header,
        entry.name,
      )
    }

    return SmartFoxProtocol.build(type, values)
  }

  /**
   * Reads a JSON frame
   * @param text the frame
   */
  private json(text: string): object {
    let document: unknown
    try {
      document = JSON.parse(text)
    } catch (cause) {
      throw new DecoderError('JSON is invalid', { cause })
    }

    const body = SmartFoxProtocol.child(document, 'b')
    const header = SmartFoxProtocol.child(body, 'c')
    const room = SmartFoxProtocol.child(body, 'r')
    if (typeof header !== 'string') {
      throw new DecoderError('JSON is not a SmartFox message')
    }

    if (
      room !== null &&
      (typeof room !== 'number' || !Number.isSafeInteger(room))
    ) {
      throw new DecoderError('Room is not a number')
    }

    const roomId = typeof room === 'number' ? room : -1
    const type = this.incoming.get(SmartFoxProtocol.key('json', header))
    if (type === undefined) return new RawPacket(header, roomId, 'json')

    const params = SmartFoxProtocol.child(body, 'p')
    const values: Record<string, unknown> = { room: roomId }
    for (const entry of SmartFoxProtocol.fields(type)) {
      const value = SmartFoxProtocol.child(params, entry.name)
      values[entry.name] =
        value === null && !(entry.field instanceof OptionalField)
          ? undefined
          : value
    }

    return SmartFoxProtocol.build(type, values)
  }

  /**
   * Reads one field from the XT values left
   * @param field type of the field
   * @param cursor values not yet read
   * @param label field's name, for errors
   */
  private static readXt(
    field: FieldType<unknown>,
    cursor: Cursor,
    label: string,
  ): unknown {
    const left = cursor.args.length - cursor.index

    if (field instanceof RestField) {
      const items: unknown[] = []
      while (cursor.index < cursor.args.length) {
        items.push(SmartFoxProtocol.readXt(field.item, cursor, label))
      }

      return items
    }

    if (field instanceof ListField) {
      const count = SmartFoxProtocol.integer(
        SmartFoxProtocol.next(cursor, label),
      )
      if (count === null || count < 0 || count > left - 1) {
        throw new DecoderError(`${cursor.header}: ${label} has a bad count`)
      }

      return Array.from({ length: count }, (): unknown =>
        SmartFoxProtocol.readXt(field.item, cursor, label),
      )
    }

    if (field instanceof NestedField) {
      const values: Record<string, unknown> = {}
      for (const entry of field.type.schema.entries) {
        values[entry.name] = SmartFoxProtocol.readXt(
          entry.field,
          cursor,
          `${label}.${entry.name}`,
        )
      }

      return field.type.from(values)
    }

    if (field instanceof OptionalField) {
      return left > 0
        ? SmartFoxProtocol.readXt(field.inner, cursor, label)
        : null
    }

    if (field instanceof FallbackField) {
      return left > 0
        ? SmartFoxProtocol.readXt(field.inner, cursor, label)
        : field.fresh()
    }

    if (field instanceof TransformField) {
      return field.decode(SmartFoxProtocol.readXt(field.inner, cursor, label))
    }

    return SmartFoxProtocol.readText(
      field,
      SmartFoxProtocol.next(cursor, label),
      cursor.header,
      label,
    )
  }

  /**
   * Turns text into a field's value
   * @param field type the value should be
   * @param text text from the frame, or undefined
   * @param header packet it came in
   * @param label field it's for
   */
  private static readText(
    field: FieldType<unknown>,
    text: string | undefined,
    header: string,
    label: string,
  ): unknown {
    if (field instanceof OptionalField) {
      return text === undefined
        ? null
        : SmartFoxProtocol.readText(field.inner, text, header, label)
    }

    if (field instanceof FallbackField) {
      return text === undefined
        ? field.fresh()
        : SmartFoxProtocol.readText(field.inner, text, header, label)
    }

    if (field instanceof TransformField) {
      return field.decode(
        SmartFoxProtocol.readText(field.inner, text, header, label),
      )
    }

    if (text === undefined) {
      throw new DecoderError(`${header}: ${label} is missing`)
    }
    if (field instanceof TextField) return text
    if (field instanceof BooleanField) return text !== '0'

    const whole = !(field instanceof NumberField) || field.whole
    const value = whole
      ? SmartFoxProtocol.integer(text)
      : SmartFoxProtocol.decimal(text)
    if (value === null) {
      throw new DecoderError(`${header}: ${label} is not a number`)
    }

    if (
      !(field instanceof NumberField) &&
      !(field instanceof LiteralField) &&
      !(field instanceof UnionField)
    ) {
      throw new DecoderError(`${header}: ${label} can't be read from text`)
    }

    return field instanceof NumberField && field.kind === 'uint32'
      ? value >>> 0
      : value
  }

  /**
   * Writes an XT frame
   * @param meta header and roomless setting
   * @param room room it goes to
   * @param packet the values
   * @param entries the packet's fields
   */
  private static writeXt(
    meta: SmartFoxMeta,
    room: number,
    packet: object,
    entries: readonly SchemaEntry[],
  ): string {
    const values: string[] = meta.roomless
      ? ['xt', meta.header]
      : ['xt', meta.header, String(room)]
    for (const entry of entries) {
      SmartFoxProtocol.putXt(
        entry.field,
        (packet as Readonly<Record<string, unknown>>)[entry.name],
        values,
        `${meta.header}: ${entry.name}`,
      )
    }

    return `%${values.map((value: string): string => `${value}%`).join('')}`
  }

  /**
   * Writes one field as XT values
   * @param field type of the field
   * @param value what to write
   * @param values XT values so far
   * @param label field's name, for errors
   */
  private static putXt(
    field: FieldType<unknown>,
    value: unknown,
    values: string[],
    label: string,
  ): void {
    if (field instanceof ListField) {
      const items = value as readonly unknown[]
      if (!(field instanceof RestField)) values.push(String(items.length))

      for (const item of items) {
        SmartFoxProtocol.putXt(field.item, item, values, label)
      }
      return
    }

    if (field instanceof NestedField) {
      for (const entry of field.type.schema.entries) {
        SmartFoxProtocol.putXt(
          entry.field,
          (value as Readonly<Record<string, unknown>>)[entry.name],
          values,
          `${label}.${entry.name}`,
        )
      }

      return
    }

    if (field instanceof OptionalField) {
      if (value !== null && value !== undefined) {
        SmartFoxProtocol.putXt(field.inner, value, values, label)
      }

      return
    }

    if (field instanceof FallbackField) {
      SmartFoxProtocol.putXt(field.inner, value ?? field.fresh(), values, label)
      return
    }

    if (field instanceof TransformField) {
      SmartFoxProtocol.putXt(field.inner, field.encode(value), values, label)
      return
    }

    const text = SmartFoxProtocol.text(field, value, label)
    if (text.includes('%')) throw new EncoderError(`${label} contains %`)

    values.push(text)
  }

  /**
   * Writes a sys reply
   * @param meta header and paths
   * @param room room it goes to
   * @param packet the values
   * @param entries the packet's fields
   */
  private static writeSys(
    meta: SmartFoxMeta,
    room: number,
    packet: object,
    entries: readonly SchemaEntry[],
  ): string {
    const body = new SysElement('body')
    body.put(['@action'], meta.header)
    body.put(['@r'], String(room))
    for (const entry of entries) {
      const path = meta.layout.paths[entry.name]
      if (path === undefined) continue

      const value = (packet as Readonly<Record<string, unknown>>)[entry.name]
      body.put(
        path.split('/'),
        SmartFoxProtocol.text(entry.field, value, entry.name),
      )
    }

    return `<msg t="sys">${body.write()}</msg>`
  }

  /**
   * A scalar field's value as text
   * @param field type of the value
   * @param value what to write
   * @param label field it's for
   */
  private static text(
    field: FieldType<unknown>,
    value: unknown,
    label: string,
  ): string {
    if (field instanceof BooleanField) return value === true ? '1' : '0'
    if (field instanceof JsonField) return JSON.stringify(value)
    if (
      field instanceof TextField ||
      field instanceof CustomField ||
      field instanceof NumberField ||
      field instanceof LiteralField ||
      field instanceof UnionField
    ) {
      return String(value)
    }

    throw new EncoderError(`${label} can't be written as text`)
  }

  /**
   * A packet's own values, room left out
   * @param packet the packet
   * @param entries its fields
   */
  private static values(
    packet: object,
    entries: readonly SchemaEntry[],
  ): Record<string, unknown> {
    const values: Record<string, unknown> = {}
    for (const entry of entries) {
      const value = (packet as Readonly<Record<string, unknown>>)[entry.name]
      if (value !== null && value !== undefined) values[entry.name] = value
    }

    return values
  }

  /**
   * A packet's fields without the room
   * @param type the packet class
   */
  private static fields(type: AnySmartFoxClass): readonly SchemaEntry[] {
    return type.schema.entries.filter(
      (entry: SchemaEntry): boolean => entry.name !== 'room',
    )
  }

  /**
   * Next XT value
   * @param cursor values not yet read
   * @param label field it's for
   */
  private static next(cursor: Cursor, label: string): string {
    const value = cursor.args[cursor.index]
    if (value === undefined) {
      throw new DecoderError(`${cursor.header}: ${label} is missing`)
    }

    cursor.index += 1
    return value
  }

  /**
   * Text at a path under body, or undefined
   * @param body the body element
   * @param path like login/@z or login/nick
   */
  private static at(body: unknown, path: string): string | undefined {
    let node: unknown = body
    for (const part of path.split('/')) {
      node = SmartFoxProtocol.child(node, part)
    }

    if (typeof node === 'string') return node
    if (typeof node === 'object' && node !== null) {
      const text = SmartFoxProtocol.child(node, '#text')
      return typeof text === 'string' ? text : ''
    }

    return undefined
  }

  /**
   * One child of a parsed element, or null
   * @param node the element
   * @param name child or attribute name
   */
  private static child(node: unknown, name: string): unknown {
    if (typeof node !== 'object' || node === null || Array.isArray(node)) {
      return null
    }

    return Object.hasOwn(node, name)
      ? (node as Readonly<Record<string, unknown>>)[name]
      : null
  }

  /**
   * Raw text between body's tags
   * @param frame the whole XML frame
   */
  private static inside(frame: string): string {
    const open = frame.indexOf('<body')
    if (open === -1) return ''

    const close = frame.indexOf('>', open)
    const end = frame.lastIndexOf('</body>')
    if (close === -1 || frame.charAt(close - 1) === '/' || end < close) {
      return ''
    }

    return frame.slice(close + 1, end)
  }

  /**
   * Whether the XML has markup the client never sends
   * @param text the whole XML frame
   */
  private static forbidden(text: string): boolean {
    const upper = text.toUpperCase()
    return (
      upper.includes('<!DOCTYPE') ||
      upper.includes('<!ENTITY') ||
      text.includes('<?')
    )
  }

  /**
   * A whole number, or null
   * @param text as the client wrote it
   */
  private static integer(text: string): number | null {
    const value = Number(text)
    return Number.isSafeInteger(value) && String(value) === text ? value : null
  }

  /**
   * A decimal, or null
   * @param text as the client wrote it
   */
  private static decimal(text: string): number | null {
    const value = Number(text)
    return text !== '' && text.trim() === text && Number.isFinite(value)
      ? value
      : null
  }

  /**
   * A frame with no NUL inside it
   * @param frame the text to send
   */
  private static checked(frame: string): string {
    if (frame.includes('\0')) throw new EncoderError('Frame contains a NUL')

    return frame
  }

  /**
   * Registry key for a packet
   * @param format which format it uses
   * @param header command or action
   */
  private static key(format: SmartFoxFormat, header: string): string {
    return `${format}:${header}`
  }
}

/**
 * One XML element of a sys reply, built up path by path
 * @class
 */
export class SysElement {
  /**
   * Tag name
   */
  private readonly name: string

  /**
   * Attributes in the order they were set
   */
  private readonly attributes = new Map<string, string>()

  /**
   * Child elements by tag name
   */
  private readonly children = new Map<string, SysElement>()

  /**
   * Text inside it
   */
  private text = ''

  /**
   * @param name tag name
   */
  public constructor(name: string) {
    this.name = name
  }

  /**
   * Sets a value at a path like login/nick or login/@z
   * @param path steps below this element
   * @param value text to put there
   */
  public put(path: readonly string[], value: string): void {
    const [step, ...rest] = path
    if (step === undefined) {
      this.text = value
      return
    }

    if (rest.length === 0 && step.startsWith('@')) {
      this.attributes.set(step.slice(1), value)
      return
    }

    let child = this.children.get(step)
    if (child === undefined) {
      child = new SysElement(step)
      this.children.set(step, child)
    }

    child.put(rest, value)
  }

  /**
   * The element as XML
   */
  public write(): string {
    let attributes = ''
    for (const [name, value] of this.attributes) {
      attributes += ` ${name}="${SysElement.escape(value)}"`
    }

    let inner = SysElement.escape(this.text)
    for (const child of this.children.values()) inner += child.write()

    return `<${this.name}${attributes}>${inner}</${this.name}>`
  }

  /**
   * Text made safe for XML
   * @param text raw text
   */
  public static escape(text: string): string {
    return text
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&apos;')
  }
}

import {
  type FieldType,
  ListField,
  type ListOptions,
  type Rule,
} from '@netifyjs/protocol'

/**
 * A list that takes every XT value left, with no count in front
 * @class
 */
export class RestField<T> extends ListField<T> {
  /**
   * Limits it was made with
   */
  private readonly limits: ListOptions

  /**
   * @param item each value's field
   * @param options how many values it allows
   * @param rules extra checks from Netify
   */
  public constructor(
    item: FieldType<T>,
    options: ListOptions = {},
    rules: readonly Rule<never>[] = [],
  ) {
    super(item, options, rules)
    this.limits = options
  }

  /**
   * Keeps rules on a rest list
   * @param rules every rule now on the field
   */
  protected override rebuild(rules: readonly Rule<never>[]): RestField<T> {
    return new RestField<T>(this.item, this.limits, rules)
  }
}

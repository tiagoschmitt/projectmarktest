export class TopicVersion {
  private readonly _value: number;

  constructor(value: number) {
    if (value < 1) {
      throw new Error('Topic version must be greater than 0');
    }
    this._value = value;
  }

  get value(): number {
    return this._value;
  }

  increment(): TopicVersion {
    return new TopicVersion(this._value + 1);
  }

  equals(other: TopicVersion): boolean {
    return this._value === other._value;
  }

  isGreaterThan(other: TopicVersion): boolean {
    return this._value > other._value;
  }

  toString(): string {
    return `v${this._value}`;
  }
}
export enum ResourceTypeEnum {
  VIDEO = 'video',
  ARTICLE = 'article',
  PDF = 'pdf',
  LINK = 'link',
  IMAGE = 'image',
  DOCUMENT = 'document'
}

export class ResourceType {
  private readonly _type: ResourceTypeEnum;

  constructor(type: ResourceTypeEnum) {
    this._type = type;
  }

  get type(): ResourceTypeEnum {
    return this._type;
  }

  isMediaType(): boolean {
    return this._type === ResourceTypeEnum.VIDEO || this._type === ResourceTypeEnum.IMAGE;
  }

  isDocument(): boolean {
    return this._type === ResourceTypeEnum.PDF || this._type === ResourceTypeEnum.DOCUMENT;
  }

  equals(other: ResourceType): boolean {
    return this._type === other._type;
  }

  toString(): string {
    return this._type;
  }
}
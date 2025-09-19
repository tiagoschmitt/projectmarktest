import { BaseEntity } from './base.entity';
import { TopicVersion } from '../value-objects/topic-version.value-object';

export class Topic extends BaseEntity {
  private _name: string;
  private _content: string;
  private _version: TopicVersion;
  private _parentTopicId: string | null;
  private _childTopicIds: string[];

  constructor(
    id: string,
    name: string,
    content: string,
    version: number = 1,
    parentTopicId: string | null = null,
    childTopicIds: string[] = [],
    createdAt?: Date,
    updatedAt?: Date
  ) {
    super(id, createdAt, updatedAt);
    this.validateName(name);
    this.validateContent(content);

    this._name = name;
    this._content = content;
    this._version = new TopicVersion(version);
    this._parentTopicId = parentTopicId;
    this._childTopicIds = [...childTopicIds];
  }

  get name(): string {
    return this._name;
  }

  get content(): string {
    return this._content;
  }

  get version(): TopicVersion {
    return this._version;
  }

  get parentTopicId(): string | null {
    return this._parentTopicId;
  }

  get childTopicIds(): string[] {
    return [...this._childTopicIds];
  }

  get isRootTopic(): boolean {
    return this._parentTopicId === null;
  }

  get hasChildren(): boolean {
    return this._childTopicIds.length > 0;
  }

  updateContent(name: string, content: string): Topic {
    this.validateName(name);
    this.validateContent(content);

    // Create new version with updated content (immutable versioning)
    return new Topic(
      this._id,
      name,
      content,
      this._version.increment().value,
      this._parentTopicId,
      this._childTopicIds,
      this._createdAt,
      new Date()
    );
  }

  setParent(parentId: string | null): Topic {
    if (parentId === this._id) {
      throw new Error('Topic cannot be its own parent');
    }

    return new Topic(
      this._id,
      this._name,
      this._content,
      this._version.increment().value,
      parentId,
      this._childTopicIds,
      this._createdAt,
      new Date()
    );
  }

  addChild(childId: string): Topic {
    if (childId === this._id) {
      throw new Error('Topic cannot be its own child');
    }
    if (this._childTopicIds.includes(childId)) {
      throw new Error('Child topic already exists');
    }

    const updatedChildren = [...this._childTopicIds, childId];

    return new Topic(
      this._id,
      this._name,
      this._content,
      this._version.increment().value,
      this._parentTopicId,
      updatedChildren,
      this._createdAt,
      new Date()
    );
  }

  removeChild(childId: string): Topic {
    const index = this._childTopicIds.indexOf(childId);
    if (index === -1) {
      throw new Error('Child topic not found');
    }

    const updatedChildren = this._childTopicIds.filter((id) => id !== childId);

    return new Topic(
      this._id,
      this._name,
      this._content,
      this._version.increment().value,
      this._parentTopicId,
      updatedChildren,
      this._createdAt,
      new Date()
    );
  }

  private validateName(name: string): void {
    if (!name || name.trim().length === 0) {
      throw new Error('Topic name cannot be empty');
    }
    if (name.length > 200) {
      throw new Error('Topic name cannot exceed 200 characters');
    }
  }

  private validateContent(content: string): void {
    if (!content || content.trim().length === 0) {
      throw new Error('Topic content cannot be empty');
    }
    if (content.length > 10000) {
      throw new Error('Topic content cannot exceed 10000 characters');
    }
  }
}

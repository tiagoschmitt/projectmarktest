export interface CreateTopicDto {
  name: string;
  content: string;
  parentTopicId?: string;
}

export interface UpdateTopicDto {
  name: string;
  content: string;
}

export interface TopicResponseDto {
  id: string;
  name: string;
  content: string;
  version: number;
  parentTopicId: string | null;
  childTopicIds: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface TopicHierarchyDto {
  topic: TopicResponseDto;
  children: TopicHierarchyDto[];
}

export interface TopicPathDto {
  path: TopicResponseDto[];
  distance: number;
}

export interface TopicVersionDto {
  id: string;
  name: string;
  content: string;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}
import {
  IsString,
  IsOptional,
  IsObject,
  IsUUID,
  IsArray,
} from 'class-validator';

export class RunDto {
  @IsUUID('4', { message: '无效的应用ID' })
  appId: string;

  @IsOptional()
  @IsUUID('4', { message: '无效的工作流ID' })
  workflowId?: string;

  @IsObject({ message: '输入必须为对象' })
  inputs: Record<string, unknown>;

  @IsOptional()
  @IsString({ message: '会话ID必须为字符串' })
  sessionId?: string;
}

export class StreamRunDto extends RunDto {}

export class ChatDto {
  @IsString({ message: '消息必须为字符串' })
  message: string;

  @IsOptional()
  @IsArray({ message: '历史记录必须为数组' })
  history?: Array<{
    role: 'user' | 'assistant' | 'system';
    content: string;
  }>;

  @IsOptional()
  @IsString({ message: '会话ID必须为字符串' })
  sessionId?: string;

  @IsOptional()
  @IsUUID('4', { message: '无效的知识库ID' })
  knowledgeBaseId?: string;
}

import { IsString, IsOptional, IsUUID, IsArray } from 'class-validator';

export class CreateWorkflowDto {
  @IsString({ message: '名称必须为字符串' })
  name: string;

  @IsOptional()
  @IsString({ message: '描述必须为字符串' })
  description?: string;

  @IsUUID('4', { message: '无效的应用ID' })
  applicationId: string;

  @IsOptional()
  @IsArray({ message: '节点必须为数组' })
  nodes?: any[];

  @IsOptional()
  @IsArray({ message: '边必须为数组' })
  edges?: any[];

  @IsOptional()
  variables?: Record<string, unknown>;
}

import { IsString, IsOptional } from 'class-validator';

export class UpdateKnowledgeBaseDto {
  @IsString({ message: '名称必须为字符串' })
  @IsOptional()
  name?: string;

  @IsString({ message: '描述必须为字符串' })
  @IsOptional()
  description?: string;

  @IsString({ message: '类型必须为字符串' })
  @IsOptional()
  type?: string;
}

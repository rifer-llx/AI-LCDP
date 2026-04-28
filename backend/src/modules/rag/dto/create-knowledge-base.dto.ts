import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class CreateKnowledgeBaseDto {
  @IsString({ message: '名称必须为字符串' })
  @IsNotEmpty({ message: '名称不能为空' })
  name: string;

  @IsString({ message: '描述必须为字符串' })
  @IsOptional()
  description?: string;

  @IsString({ message: '类型必须为字符串' })
  @IsOptional()
  type?: string;
}

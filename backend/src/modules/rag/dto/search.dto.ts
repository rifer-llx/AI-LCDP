import {
  IsString,
  IsUUID,
  IsOptional,
  IsNumber,
  Min,
  Max,
} from 'class-validator';

export class SearchDto {
  @IsUUID('4', { message: '无效的知识库ID' })
  knowledgeBaseId: string;

  @IsString({ message: '查询必须为字符串' })
  query: string;

  @IsOptional()
  @IsNumber({}, { message: 'TopK必须为数字' })
  @Min(1, { message: 'TopK最小为1' })
  @Max(20, { message: 'TopK最大为20' })
  topK?: number;
}

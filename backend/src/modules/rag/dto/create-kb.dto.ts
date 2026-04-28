import {
  IsString,
  IsOptional,
  IsNumber,
  IsIn,
  Min,
  Max,
} from 'class-validator';

export class CreateKnowledgeBaseDto {
  @IsString({ message: '名称必须为字符串' })
  name: string;

  @IsOptional()
  @IsString({ message: '描述必须为字符串' })
  description?: string;

  @IsOptional()
  @IsString({ message: '嵌入模型必须为字符串' })
  @IsIn(['text-embedding-v1', 'text-embedding-v2', 'text-embedding-v3'], {
    message: '无效的嵌入模型',
  })
  embeddingModel?: string;

  @IsOptional()
  @IsNumber({}, { message: '块大小必须为数字' })
  @Min(100, { message: '块大小最小为100' })
  @Max(2000, { message: '块大小最大为2000' })
  chunkSize?: number;

  @IsOptional()
  @IsNumber({}, { message: '块重叠必须为数字' })
  @Min(0, { message: '块重叠最小为0' })
  @Max(500, { message: '块重叠最大为500' })
  chunkOverlap?: number;

  @IsOptional()
  @IsNumber({}, { message: 'TopK必须为数字' })
  @Min(1, { message: 'TopK最小为1' })
  @Max(20, { message: 'TopK最大为20' })
  topK?: number;

  @IsOptional()
  @IsNumber({}, { message: '相似度阈值必须为数字' })
  @Min(0, { message: '相似度阈值最小为0' })
  @Max(1, { message: '相似度阈值最大为1' })
  similarityThreshold?: number;
}

import { IsString, IsNotEmpty } from 'class-validator';

export class CreateDocumentDto {
  @IsString({ message: '名称必须为字符串' })
  @IsNotEmpty({ message: '名称不能为空' })
  name: string;

  @IsString({ message: '知识库ID必须为字符串' })
  @IsNotEmpty({ message: '知识库ID不能为空' })
  knowledgeBaseId: string;
}

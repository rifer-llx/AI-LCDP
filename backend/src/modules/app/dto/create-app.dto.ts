import { IsString, IsOptional, MaxLength, IsIn } from 'class-validator';

export class CreateAppDto {
  @IsString({ message: '名称必须是字符串' })
  @MaxLength(100, { message: '名称不能超过100个字符' })
  name: string;

  @IsOptional()
  @IsString({ message: '描述必须是字符串' })
  @MaxLength(500, { message: '描述不能超过500个字符' })
  description?: string;

  @IsOptional()
  @IsString({ message: '图标必须是字符串' })
  icon?: string;

  @IsOptional()
  @IsString({ message: '状态必须是字符串' })
  @IsIn(['draft', 'published', 'archived'], { message: '状态值无效' })
  status?: string;
}

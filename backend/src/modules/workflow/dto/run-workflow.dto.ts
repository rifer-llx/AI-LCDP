import { IsObject, IsOptional } from 'class-validator';

export class RunWorkflowDto {
  @IsObject({ message: '输入必须为对象' })
  inputs: Record<string, any>;

  @IsOptional()
  sessionId?: string;
}

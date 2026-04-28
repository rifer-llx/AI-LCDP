import { Injectable } from '@nestjs/common';
import { INodeExecutor } from '../../types';
import { AiService } from '../../../ai/ai.service';

interface LLMNodeConfig {
  model?: string;
  systemPrompt?: string;
  userPrompt?: string;
  temperature?: number;
  maxTokens?: number;
}

interface LLMNode {
  data: LLMNodeConfig;
}

@Injectable()
export class LLMNodeExecutor implements INodeExecutor {
  constructor(private readonly aiService: AiService) {}

  async execute(
    node: LLMNode,
    context: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const nodeData = node.data;
    const { model, systemPrompt, userPrompt, temperature, maxTokens } =
      nodeData;

    // 替换上下文变量
    const resolvedUserPrompt = this.resolveVariables(userPrompt ?? '', context);

    const response = await this.aiService.chatWithLLM(
      resolvedUserPrompt,
      systemPrompt,
      [],
      model ?? 'qwen-turbo',
      temperature ?? 0.7,
      maxTokens ?? 2048,
    );

    return { result: response };
  }

  private resolveVariables(
    template: string,
    context: Record<string, unknown>,
  ): string {
    return template.replace(/\{\{(.+?)\}\}/g, (match: string, p1: string) => {
      const keys = p1.trim().split('.');
      let value: unknown = context;
      for (const key of keys) {
        if (value && typeof value === 'object' && key in value) {
          value = (value as Record<string, unknown>)[key];
        } else {
          return match;
        }
      }
      if (value === null || value === undefined) {
        return String(value);
      }
      if (typeof value === 'object') {
        return JSON.stringify(value);
      }
      if (typeof value === 'string') {
        return value;
      }
      return String(value as string | number | boolean | bigint | symbol);
    });
  }
}

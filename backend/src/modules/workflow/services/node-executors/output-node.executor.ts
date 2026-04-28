import { Injectable } from '@nestjs/common';
import { INodeExecutor, WorkflowNode, WorkflowNodeData } from '../../types';

@Injectable()
export class OutputNodeExecutor implements INodeExecutor {
  async execute(
    node: WorkflowNode,
    context: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const nodeData: WorkflowNodeData | undefined = node.data;
    const outputValue: string | undefined = nodeData?.outputValue;

    const resolvedOutput = this.resolveVariables(outputValue, context);

    return await Promise.resolve({ finalOutput: resolvedOutput });
  }

  private resolveVariables(
    template: string | undefined,
    context: Record<string, unknown>,
  ): unknown {
    if (typeof template !== 'string') {
      return template;
    }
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
      return String(value as string | number | boolean | bigint | symbol);
    });
  }
}

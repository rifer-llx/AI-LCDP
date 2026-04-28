import { Injectable } from '@nestjs/common';
import { INodeExecutor, StartNodeData, WorkflowNode } from '../../types';

@Injectable()
export class StartNodeExecutor implements INodeExecutor {
  execute(
    node: WorkflowNode,
    context: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    void context;
    const nodeData = node.data as StartNodeData | undefined;
    const output: Record<string, unknown> = {};
    const variables = nodeData?.variables;

    if (variables && Array.isArray(variables)) {
      for (const variable of variables) {
        const key =
          typeof variable.key === 'string'
            ? variable.key
            : String(variable.key);
        output[key] = variable.value;
      }
    }
    return Promise.resolve(output);
  }
}

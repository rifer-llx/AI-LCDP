import { Injectable } from '@nestjs/common';
import { INodeExecutor, UserInputNodeData, WorkflowNode } from '../../types';

@Injectable()
export class UserInputNodeExecutor implements INodeExecutor {
  execute(
    node: WorkflowNode,
    context: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const nodeData = node.data as UserInputNodeData | undefined;
    const inputField: string | undefined = nodeData?.inputField;

    if (!inputField) {
      throw new Error('Missing required inputField configuration');
    }

    const inputValue: unknown = context[inputField];

    if (inputValue === undefined) {
      throw new Error(`Missing required user input for field: ${inputField}`);
    }

    return Promise.resolve({ [inputField]: inputValue });
  }
}

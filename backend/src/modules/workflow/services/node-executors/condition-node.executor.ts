import { Injectable } from '@nestjs/common';
import { INodeExecutor } from '../../types';

interface ConditionNodeData {
  conditions?: Condition[];
}

interface Condition {
  variable: string;
  operator: string;
  value: unknown;
}

@Injectable()
export class ConditionNodeExecutor implements INodeExecutor {
  execute(
    node: { data: ConditionNodeData },
    context: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const nodeData = node.data;
    const { conditions } = nodeData;

    let result = true;
    if (conditions && Array.isArray(conditions)) {
      for (const condition of conditions) {
        const { variable, operator, value } = condition;
        const contextValue = this.resolveVariable(variable, context);
        if (!this.evaluate(contextValue, operator, value)) {
          result = false;
          break;
        }
      }
    }

    return Promise.resolve({ result });
  }

  private resolveVariable(
    template: string,
    context: Record<string, unknown>,
  ): unknown {
    if (!template) return undefined;
    const keys = template
      .replace(/\{\{|\}\}/g, '')
      .trim()
      .split('.');
    let value: unknown = context;
    for (const key of keys) {
      if (value && typeof value === 'object' && key in value) {
        value = (value as Record<string, unknown>)[key];
      } else {
        return undefined;
      }
    }
    return value;
  }

  private evaluate(
    contextValue: unknown,
    operator: string,
    value: unknown,
  ): boolean {
    switch (operator) {
      case '===':
        return contextValue === value;
      case '!==':
        return contextValue !== value;
      case '>':
        return (
          contextValue != null &&
          value != null &&
          (contextValue as number) > (value as number)
        );
      case '<':
        return (
          contextValue != null &&
          value != null &&
          (contextValue as number) < (value as number)
        );
      case '>=':
        return (
          contextValue != null &&
          value != null &&
          (contextValue as number) >= (value as number)
        );
      case '<=':
        return (
          contextValue != null &&
          value != null &&
          (contextValue as number) <= (value as number)
        );
      case 'contains':
        return (
          typeof contextValue === 'string' &&
          contextValue.includes(String(value))
        );
      default:
        return false;
    }
  }
}

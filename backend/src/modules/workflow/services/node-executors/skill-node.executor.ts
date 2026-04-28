import { Injectable } from '@nestjs/common';
import { INodeExecutor, SkillNodeData, WorkflowNode } from '../../types';
import { SkillService } from '../../../skill/services/skill.service';

@Injectable()
export class SkillNodeExecutor implements INodeExecutor {
  constructor(private readonly skillService: SkillService) {}

  async execute(
    node: WorkflowNode,
    context: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const nodeData = node.data as SkillNodeData | undefined;
    const { skillId, parameters } = nodeData ?? {};

    if (!skillId) {
      return { result: null };
    }

    const resolvedParams = this.resolveParameters(parameters, context);

    const result = await this.skillService.executeSkill(
      skillId,
      resolvedParams,
    );

    return { result };
  }

  private resolveParameters(
    params: Record<string, unknown> | undefined,
    context: Record<string, unknown>,
  ): Record<string, unknown> {
    const resolvedParams: Record<string, unknown> = {};
    if (!params) return resolvedParams;

    for (const key in params) {
      const value = params[key];
      if (typeof value === 'string') {
        resolvedParams[key] = this.resolveVariables(value, context);
      } else {
        resolvedParams[key] = value;
      }
    }
    return resolvedParams;
  }

  private resolveVariables(
    template: string,
    context: Record<string, unknown>,
  ): string {
    return template.replace(/\{\{(.+?)\}\}/g, (match: string, p1: string) => {
      const keys = p1.trim().split('.');
      let value: unknown = context;
      for (const key of keys) {
        if (
          value &&
          typeof value === 'object' &&
          key in (value as Record<string, unknown>)
        ) {
          value = (value as Record<string, unknown>)[key];
        } else {
          return match;
        }
      }
      if (typeof value === 'object' && value !== null) {
        return JSON.stringify(value);
      }
      return String(value);
    });
  }
}

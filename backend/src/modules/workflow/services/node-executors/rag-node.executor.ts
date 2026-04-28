import { Injectable } from '@nestjs/common';
import {
  INodeExecutor,
  RAGNodeData,
  RetrievedDocument,
  WorkflowNode,
} from '../../types';
import { RAGService } from '../../../rag/rag.service';

@Injectable()
export class RAGNodeExecutor implements INodeExecutor {
  constructor(private readonly ragService: RAGService) {}

  async execute(
    node: WorkflowNode,
    context: Record<string, unknown>,
  ): Promise<Record<string, RetrievedDocument[]>> {
    const nodeData = node.data as RAGNodeData | undefined;
    const knowledgeBaseId: string | undefined = nodeData?.knowledgeBaseId;
    const query: string | undefined = nodeData?.query;
    const topK: number | undefined = nodeData?.topK;

    if (!knowledgeBaseId) {
      return { documents: [] };
    }

    const resolvedQuery = this.resolveVariables(query, context);

    const documents = await this.ragService.retrieve(
      resolvedQuery,
      knowledgeBaseId,
      topK,
    );

    return { documents };
  }

  private resolveVariables(
    template: string | undefined,
    context: Record<string, unknown>,
  ): string {
    if (typeof template !== 'string') {
      return '';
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

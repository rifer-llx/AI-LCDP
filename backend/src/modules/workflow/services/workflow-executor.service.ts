import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma.service';
import { NodeExecutorFactory } from './node-executor.factory';
import { RunWorkflowDto } from '../dto/run-workflow.dto';
import {
  EdgeTarget,
  SSEEventData,
  ErrorEventData,
  WorkflowGraphEdge,
  WorkflowGraphNode,
} from '../types';
import { Subject } from 'rxjs';

@Injectable()
export class WorkflowExecutorService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly factory: NodeExecutorFactory,
  ) {}

  async executeWorkflow(
    workflowId: string,
    runDto: RunWorkflowDto,
    sseSubject?: Subject<unknown>,
  ) {
    const workflow = await this.prisma.workflow.findUnique({
      where: { id: workflowId },
    });

    if (!workflow) {
      throw new Error('Workflow not found');
    }

    const nodes = JSON.parse(workflow.nodes) as WorkflowGraphNode[];
    const edges = JSON.parse(workflow.edges) as WorkflowGraphEdge[];

    const adjList = new Map<string, EdgeTarget[]>();
    const inDegree = new Map<string, number>();

    for (const node of nodes) {
      adjList.set(node.id, []);
      inDegree.set(node.id, 0);
    }

    for (const edge of edges) {
      const neighbors = adjList.get(edge.source);
      if (neighbors) {
        neighbors.push({
          target: edge.target,
          sourceHandle: edge.sourceHandle,
        });
      }
      inDegree.set(edge.target, (inDegree.get(edge.target) || 0) + 1);
    }

    const context: Record<string, unknown> = { ...runDto.inputs };
    const executed = new Set<string>();
    const skipped = new Set<string>();
    const runtimeInDegree = new Map<string, number>(inDegree);

    const queue: string[] = nodes
      .filter((n) => inDegree.get(n.id) === 0)
      .map((n) => n.id);

    while (queue.length > 0) {
      const nodeId = queue.shift() as string;

      if (executed.has(nodeId) || skipped.has(nodeId)) continue;

      const node = nodes.find((n) => n.id === nodeId);
      if (!node) continue;

      const executor = this.factory.getExecutor(node.type);

      try {
        const nodeStatusEvent: SSEEventData = {
          nodeId,
          status: 'running',
        };
        sseSubject?.next({ type: 'node_status', data: nodeStatusEvent });

        const output = await executor.execute(node, context);
        context[nodeId] = output;
        executed.add(nodeId);

        const successEvent: SSEEventData = {
          nodeId,
          status: 'success',
          output,
        };
        sseSubject?.next({ type: 'node_status', data: successEvent });

        const downstream = adjList.get(nodeId) || [];

        if (node.type === 'condition') {
          const conditionResult = (output as Record<string, unknown>)?.result;
          const matchHandle = conditionResult ? 'true' : 'false';
          const skipHandle = conditionResult ? 'false' : 'true';

          for (const edge of downstream) {
            if (edge.sourceHandle === matchHandle) {
              const deg = (runtimeInDegree.get(edge.target) || 1) - 1;
              runtimeInDegree.set(edge.target, deg);
              if (deg <= 0) {
                queue.push(edge.target);
              }
            } else if (edge.sourceHandle === skipHandle) {
              this.skipBranch(edge.target, adjList, skipped, sseSubject);
            }
          }
        } else {
          for (const edge of downstream) {
            const deg = (runtimeInDegree.get(edge.target) || 1) - 1;
            runtimeInDegree.set(edge.target, deg);
            if (deg <= 0 && !skipped.has(edge.target)) {
              queue.push(edge.target);
            }
          }
        }
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error ? error.message : 'Unknown error';
        const failedEvent: SSEEventData = {
          nodeId,
          status: 'failed',
          error: errorMessage,
        };
        sseSubject?.next({ type: 'node_status', data: failedEvent });

        const errorEvent: ErrorEventData = {
          message: `Error executing node ${nodeId}: ${errorMessage}`,
        };
        sseSubject?.next({ type: 'error', data: errorEvent });
        throw error;
      }
    }

    sseSubject?.next({ type: 'done', data: { finalContext: context } });
    return context;
  }

  private skipBranch(
    nodeId: string,
    adjList: Map<string, EdgeTarget[]>,
    skipped: Set<string>,
    sseSubject?: Subject<unknown>,
  ) {
    if (skipped.has(nodeId)) return;
    skipped.add(nodeId);

    const skippedEvent: SSEEventData = {
      nodeId,
      status: 'skipped',
    };
    sseSubject?.next({ type: 'node_status', data: skippedEvent });

    const downstream = adjList.get(nodeId) || [];
    for (const edge of downstream) {
      this.skipBranch(edge.target, adjList, skipped, sseSubject);
    }
  }
}

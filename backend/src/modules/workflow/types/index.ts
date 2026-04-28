export interface INodeExecutor {
  execute(
    node: any,
    context: Record<string, any>,
  ): Promise<Record<string, any>>;
}

export interface WorkflowNodeData {
  outputValue?: string;
  variables?: Array<{ key: string; value: unknown }>;
}

export interface WorkflowNode {
  data?: WorkflowNodeData;
}

export interface RAGNodeData {
  knowledgeBaseId?: string;
  query?: string;
  topK?: number;
  similarityThreshold?: number;
}

export interface RetrievedDocument {
  content: string;
  score?: number;
  metadata?: Record<string, unknown>;
}

export interface StartNodeData {
  variables?: Array<{ key: string; value: unknown }>;
}

export interface UserInputNodeData {
  inputField?: string;
}

export interface WorkflowGraphNode {
  id: string;
  type: string;
  data?: WorkflowNodeData;
}

export interface WorkflowGraphEdge {
  source: string;
  target: string;
  sourceHandle?: string;
}

export interface EdgeTarget {
  target: string;
  sourceHandle?: string;
}

export interface SSEEventData {
  nodeId: string;
  status: 'running' | 'success' | 'failed' | 'skipped';
  output?: Record<string, unknown>;
  error?: string;
}

export interface ErrorEventData {
  message: string;
}

export interface SkillNodeData {
  skillId?: string;
  parameters?: Record<string, unknown>;
}

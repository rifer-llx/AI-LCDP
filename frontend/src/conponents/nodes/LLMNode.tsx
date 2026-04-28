import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { RobotOutlined } from '@ant-design/icons';
import BaseNode from './BaseNode';
import type { LLMNodeData } from '../../types';

const LLMNode = ({ id, data }: { id: string; data: LLMNodeData }) => {
  return (
    <BaseNode id={id} label={data.label || '大语言模型'} icon={<RobotOutlined />} color="#7c3aed" width={240}>
      <Handle type="source" position={Position.Right} />
      <Handle type="target" position={Position.Left} />
    </BaseNode>
  );
};

export default memo(LLMNode);
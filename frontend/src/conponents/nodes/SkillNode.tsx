import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { ToolOutlined } from '@ant-design/icons';
import BaseNode from './BaseNode';
import type { SkillNodeData } from '../../types';

const SkillNode = ({ id, data }: { id: string; data: SkillNodeData }) => {
  return (
    <BaseNode id={id} label={data.label || '工具调用'} icon={<ToolOutlined />} color="#0891b2" width={240}>
      <Handle type="source" position={Position.Right} />
      <Handle type="target" position={Position.Left} />
    </BaseNode>
  );
};

export default memo(SkillNode);

'use client';

import { memo } from 'react';
import { Handle, Position, type NodeProps } from 'reactflow';
import { cn } from '@/lib/utils';
import type { NodeData } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { NodeIcon } from './icons';
import { useI18n } from '@/hooks/use-i18n';

const nodeColorClasses: Record<string, string> = {
    problem: 'bg-red-900/50 border-red-500',
    rootCause: 'bg-yellow-900/50 border-yellow-500',
    solution: 'bg-green-900/50 border-green-500',
    sideEffect: 'bg-purple-900/50 border-purple-500',
    impediment: 'bg-orange-900/50 border-orange-500',
    actor: 'bg-blue-900/50 border-blue-500',
    resource: 'bg-indigo-900/50 border-indigo-500',
    suggestion: 'bg-gray-700/50 border-gray-500 border-dashed',
};

const CustomNode = memo(({ data, sourcePosition, targetPosition, selected }: NodeProps<NodeData>) => {
  const { t } = useI18n();
  const colorClass = nodeColorClasses[data.type] || nodeColorClasses.problem;

  return (
    <>
      <Handle type="target" position={targetPosition || Position.Top} className="!bg-primary" />
      <Card className={cn(
        "w-[200px] shadow-lg transition-all duration-150 ease-in-out",
        colorClass,
        selected && 'ring-2 ring-accent shadow-accent/50'
      )}>
        <CardHeader className="flex flex-row items-start space-x-3 space-y-0 p-3">
          <NodeIcon type={data.type} className="h-5 w-5 text-foreground/80 mt-1 shrink-0" />
          <CardTitle className="text-sm font-medium font-headline leading-tight whitespace-pre-wrap">{data.label}</CardTitle>
        </CardHeader>
        {data.description && (
             <CardContent className="p-3 pt-0 text-xs text-foreground/70">
                <p className='whitespace-pre-wrap'>{data.description}</p>
             </CardContent>
        )}
        {data.reason && data.type === 'suggestion' && (
             <CardContent className="p-3 pt-0 text-xs text-foreground/70">
                <p className='font-bold'>{t('reason')}:</p>
                <p className='whitespace-pre-wrap'>{data.reason}</p>
             </CardContent>
        )}
      </Card>
      <Handle type="source" position={sourcePosition || Position.Bottom} className="!bg-primary" />
    </>
  );
});

CustomNode.displayName = 'CustomNode';

export const nodeTypes = {
  problem: CustomNode,
  rootCause: CustomNode,
  solution: CustomNode,
  sideEffect: CustomNode,
  impediment: CustomNode,
  actor: CustomNode,
  resource: CustomNode,
  suggestion: CustomNode,
};

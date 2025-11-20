'use client';

import { memo } from 'react';
import { Handle, Position, useReactFlow, type NodeProps, type HandleProps } from 'reactflow';
import { cn } from '@/lib/utils';
import type { CivicNode, NodeData } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { NodeIcon } from './icons';
import { useI18n } from '@/hooks/use-i18n';
import { Button } from '../ui/button';
import { Wand2, Link } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';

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

const AiHandle = (props: HandleProps & { node: CivicNode }) => {
  const { node, type: handleType } = props;
  const { t } = useI18n();
  const { onAISuggestNode, onAIConnectExistingNode } = node.data;

  const onSuggestClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onAISuggestNode) {
      onAISuggestNode(node, handleType);
    }
  };

  const onConnectExistingClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onAIConnectExistingNode) {
      onAIConnectExistingNode(node, handleType);
    }
  }

  const getTooltipPosition = () => {
    switch (props.position) {
      case Position.Top: return { top: -32, left: '50%', transform: 'translateX(-50%)' };
      case Position.Bottom: return { bottom: -32, left: '50%', transform: 'translateX(-50%)' };
      case Position.Left: return { left: -32, top: '50%', transform: 'translateY(-50%)' };
      case Position.Right: return { right: -32, top: '50%', transform: 'translateY(-50%)' };
    }
  }

  return (
    <div className={cn("group relative", props.className)}>
        <Handle {...props} className="!bg-primary transition-all group-hover:scale-125" />
        <div 
          className="absolute z-10 flex gap-1 scale-0 opacity-0 transition-all duration-200 group-hover:scale-100 group-hover:opacity-100"
          style={getTooltipPosition()}
        >
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6"
                    onClick={onSuggestClick}
                >
                    <Wand2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{t('suggestNewNode')}</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6"
                    onClick={onConnectExistingClick}
                >
                    <Link className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{t('connectToExisting')}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
    </div>
  )
}


const CustomNode = memo(({ data, sourcePosition, targetPosition, selected, id }: NodeProps<NodeData>) => {
  const { t } = useI18n();
  const { getNode } = useReactFlow();
  const colorClass = nodeColorClasses[data.type] || nodeColorClasses.problem;

  const node = getNode(id) as CivicNode;

  return (
    <>
      <AiHandle type="target" position={targetPosition || Position.Top} node={node} />
      <Card className={cn(
        "w-auto min-w-[200px] max-w-[250px] shadow-lg transition-all duration-150 ease-in-out whitespace-pre-wrap",
        colorClass,
        selected && 'ring-2 ring-accent shadow-accent/50'
      )}>
        <CardHeader className="flex flex-row items-start space-x-3 space-y-0 p-3">
          <NodeIcon type={data.type} className="h-5 w-5 text-foreground/80 mt-1 shrink-0" />
          <CardTitle className="text-sm font-medium font-headline leading-tight">{data.label}</CardTitle>
        </CardHeader>
        {data.description && (
             <CardContent className="p-3 pt-0 text-xs text-foreground/70">
                <p>{data.description}</p>
             </CardContent>
        )}
        {data.reason && data.type === 'suggestion' && (
             <CardContent className="p-3 pt-0 text-xs text-foreground/70">
                <p className='font-bold'>{t('reason')}:</p>
                <p>{data.reason}</p>
             </CardContent>
        )}
      </Card>
      <AiHandle type="source" position={sourcePosition || Position.Bottom} node={node} />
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

'use client';

import { memo } from 'react';
import { Handle, Position, useReactFlow, type NodeProps } from 'reactflow';
import { cn } from '@/lib/utils';
import type { CivicNode, NodeData } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { NodeIcon } from './icons';
import { useI18n } from '@/hooks/use-i18n';
import { Button } from '../ui/button';
import { Wand2, Link, BrainCircuit, Pencil } from 'lucide-react';
import { Tooltip, TooltipProvider, TooltipContent, TooltipTrigger } from '../ui/tooltip';

const nodeColorClasses: Record<string, string> = {
    problem: 'bg-red-900/50 border-red-500',
    rootCause: 'bg-yellow-900/50 border-yellow-500',
    solution: 'bg-green-900/50 border-green-500',
    sideEffect: 'bg-purple-900/50 border-purple-500',
    impediment: 'bg-orange-900/50 border-orange-500',
    actor: 'bg-blue-900/50 border-blue-500',
    resource: 'bg-indigo-900/50 border-indigo-500',
};

const AiHandle = ({ node, handleType, position, className }: { node: CivicNode, handleType: 'source' | 'target', position: Position, className?: string}) => {
    const { t } = useI18n();

    const onSuggestClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (node.data.onAISuggestNode) {
            node.data.onAISuggestNode(node, handleType);
        }
    };

    const onConnectExistingClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (node.data.onAIConnectExistingNode) {
            node.data.onAIConnectExistingNode(node, handleType);
        }
    }

    return (
        <div className={cn("absolute group", className)}>
            <Handle type={handleType} position={position} className="!bg-primary opacity-50 group-hover:opacity-100 transition-opacity" />
            
            <div className="absolute z-10 flex gap-1 transform -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                style={{
                ...(position === Position.Top && { top: '-20px', left: '50%' }),
                ...(position === Position.Bottom && { bottom: '-20px', left: '50%' }),
                ...(position === Position.Left && { left: '-20px', top: '50%' }),
                ...(position === Position.Right && { right: '-20px', top: '50%' }),
                }}
            >
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button size="icon" variant="default" className="h-7 w-7 rounded-full shadow-lg" onClick={onSuggestClick}>
                                <Wand2 className="h-4 w-4" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>{t('suggestNewNode')}</p>
                        </TooltipContent>
                    </Tooltip>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button size="icon" variant="default" className="h-7 w-7 rounded-full shadow-lg" onClick={onConnectExistingClick}>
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
    );
};


const CustomNode = memo(({ data, selected, id }: NodeProps<NodeData>) => {
  const { getNode } = useReactFlow();
  const colorClass = nodeColorClasses[data.type] || nodeColorClasses.problem;
  const { t } = useI18n();

  const node = getNode(id) as CivicNode;
  
  const onIntegrateNodeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (data.onAIConnectExistingNode) {
        data.onAIConnectExistingNode(node, 'source');
    }
  }

  const onEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (data.onEditNode) {
        data.onEditNode(node);
    }
  }

  return (
    <div className="relative">
        <AiHandle node={node} handleType="target" position={Position.Top} className="top-0 left-1/2 -translate-x-1/2" />
        <AiHandle node={node} handleType="source" position={Position.Bottom} className="bottom-0 left-1/2 -translate-x-1/2" />
        <AiHandle node={node} handleType="target" position={Position.Left} className="left-0 top-1/2 -translate-y-1/2" />
        <AiHandle node={node} handleType="source" position={Position.Right} className="right-0 top-1/2 -translate-y-1/2" />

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
        </Card>
        
        {selected && (
            <div className="absolute -bottom-2 -right-12 z-10 flex flex-col gap-2">
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button size="icon" variant="default" className="h-8 w-8 rounded-full shadow-lg" onClick={onIntegrateNodeClick}>
                                <BrainCircuit className="h-4 w-4" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent side="right">
                            <p>{t('connectToExisting')}</p>
                        </TooltipContent>
                    </Tooltip>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button size="icon" variant="secondary" className="h-8 w-8 rounded-full shadow-lg" onClick={onEditClick}>
                                <Pencil className="h-4 w-4" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent side="right">
                            <p>{t('editNode')}</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            </div>
        )}
    </div>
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
};

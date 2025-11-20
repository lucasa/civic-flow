'use client';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Plus, Layout, Wand2, Bot } from "lucide-react"
import type { NodeType } from "@/lib/types";
import { nodeIcons, NodeIcon } from "./icons";


type ToolbarProps = {
  onAddNode: (type: NodeType) => void;
  onLayout: (direction: 'TB' | 'LR') => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
};

export function Toolbar({ onAddNode, onLayout, onAnalyze, isAnalyzing }: ToolbarProps) {
    const nodeTypes = Object.keys(nodeIcons).filter(t => t !== 'suggestion') as NodeType[];
  return (
    <div className="p-2 border-b flex items-center justify-between space-x-2">
      <span className="font-headline text-lg font-bold text-primary">CivicFlow</span>
      <div className="flex items-center space-x-2">
        
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline">
                    <Layout className="mr-2 h-4 w-4" />
                    Layout
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuItem onClick={() => onLayout('TB')}>Vertical</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onLayout('LR')}>Horizontal</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>

        <Button onClick={onAnalyze} disabled={isAnalyzing}>
            {isAnalyzing ? <Bot className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
            AI Insights
        </Button>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Node
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>Node Types</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {nodeTypes.map(type => (
                <DropdownMenuItem key={type} onClick={() => onAddNode(type)}>
                    <NodeIcon type={type} className="mr-2 h-4 w-4" />
                    <span>{type}</span>
                </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

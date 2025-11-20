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
import { Plus, Layout, Wand2, Bot, Languages } from "lucide-react"
import type { NodeType } from "@/lib/types";
import { nodeIcons, NodeIcon } from "./icons";
import { useI18n } from "@/hooks/use-i18n";


type ToolbarProps = {
  onAddNode: (type: NodeType) => void;
  onLayout: (direction: 'TB' | 'LR') => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
};

export function Toolbar({ onAddNode, onLayout, onAnalyze, isAnalyzing }: ToolbarProps) {
    const { t, changeLanguage, tNodeType } = useI18n();
    const nodeTypes = Object.keys(nodeIcons).filter(t => t !== 'suggestion') as NodeType[];
  return (
    <div className="p-2 border-b flex items-center justify-between space-x-2">
      <span className="font-headline text-lg font-bold text-primary">CivicFlow</span>
      <div className="flex items-center space-x-2">

        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                    <Languages className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuItem onClick={() => changeLanguage('pt-br')}>Português</DropdownMenuItem>
                <DropdownMenuItem onClick={() => changeLanguage('en')}>English</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
        
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline">
                    <Layout className="mr-2 h-4 w-4" />
                    {t('layout')}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuItem onClick={() => onLayout('TB')}>{t('vertical')}</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onLayout('LR')}>{t('horizontal')}</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>

        <Button onClick={onAnalyze} disabled={isAnalyzing}>
            {isAnalyzing ? <Bot className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
            {t('aiInsights')}
        </Button>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              {t('addNode')}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>{t('nodeTypes')}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {nodeTypes.map(type => (
                <DropdownMenuItem key={type} onClick={() => onAddNode(type)}>
                    <NodeIcon type={type} className="mr-2 h-4 w-4" />
                    <span>{tNodeType(type)}</span>
                </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

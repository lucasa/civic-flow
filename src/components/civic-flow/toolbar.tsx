'use client';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Plus, Wand2, Bot, Languages, Rows3, Save, FileUp, History, Undo2, Redo2, Sun, Moon, LayoutGrid, CircleDot, Milestone, Sparkles } from "lucide-react"
import type { NodeType } from "@/lib/types";
import { nodeIcons, NodeIcon } from "./icons";
import { useI18n } from "@/hooks/use-i18n";
import { Badge } from "../ui/badge";
import { useTheme } from "@/contexts/theme-context";
import { type LayoutDirection } from "@/lib/graph-utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";


type ToolbarProps = {
  onAddNode: (type: NodeType) => void;
  onLayout: (direction: LayoutDirection) => void;
  onAnalyze: () => void;
  onSave: () => void;
  onSaveToBrowser: () => void;
  onImportClick: () => void;
  onShowHistory: () => void;
  onGenerateProject: () => void;
  isAnalyzing: boolean;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
};

export function Toolbar({ 
    onAddNode, 
    onLayout, 
    onAnalyze, 
    onSave, 
    onSaveToBrowser,
    onImportClick, 
    onShowHistory, 
    onGenerateProject,
    isAnalyzing,
    onUndo,
    onRedo,
    canUndo,
    canRedo 
}: ToolbarProps) {
    const { t, changeLanguage, tNodeType } = useI18n();
    const { theme, setTheme } = useTheme();
    const nodeTypes = Object.keys(nodeIcons) as NodeType[];
  return (
    <TooltipProvider>
      <div className="p-2 border-b flex items-center justify-between space-x-2">
        <div className="flex items-center gap-3">
          <span className="font-headline text-lg font-bold text-primary">CivicFlow</span>
          <Badge variant="outline">v0.1.0</Badge>
        </div>
        <div className="flex items-center space-x-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              >
                  <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                  <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                  <span className="sr-only">{t('toggleTheme')}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{t('toggleTheme')}</p>
            </TooltipContent>
          </Tooltip>

          <DropdownMenu>
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon">
                        <Languages className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
              </TooltipTrigger>
              <TooltipContent>
                <p>Mudar idioma</p>
              </TooltipContent>
            </Tooltip>
            <DropdownMenuContent>
                <DropdownMenuItem onClick={() => changeLanguage('pt-br')}>Português</DropdownMenuItem>
                <DropdownMenuItem onClick={() => changeLanguage('en')}>English</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" onClick={onUndo} disabled={!canUndo}>
                <Undo2 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{t('undo')}</p>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" onClick={onRedo} disabled={!canRedo}>
                <Redo2 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{t('redo')}</p>
            </TooltipContent>
          </Tooltip>
          
          <DropdownMenu>
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon">
                      <LayoutGrid className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
              </TooltipTrigger>
              <TooltipContent>
                <p>{t('autoLayout')}</p>
              </TooltipContent>
            </Tooltip>
            <DropdownMenuContent>
              <DropdownMenuLabel>{t('layoutModes')}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                      <Milestone className="mr-2 h-4 w-4" />
                      <span>{t('hierarchical')}</span>
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                      <DropdownMenuItem onClick={() => onLayout('TB')}>{t('hierarchicalTB')}</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onLayout('LR')}>{t('hierarchicalLR')}</DropdownMenuItem>
                  </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuItem onClick={() => onLayout('radial')}>
                  <CircleDot className="mr-2 h-4 w-4" />
                  <span>{t('radial')}</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onLayout('semantic')}>
                  <Rows3 className="mr-2 h-4 w-4" />
                  <span>{t('semanticLanes')}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>


          <Tooltip>
            <TooltipTrigger asChild>
              <Button onClick={onAnalyze} disabled={isAnalyzing} size="icon">
                  {isAnalyzing ? <Bot className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{t('aiInsights')}</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" onClick={onShowHistory} size="icon">
                  <History className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{t('aiHistory')}</p>
            </TooltipContent>
          </Tooltip>
          
          <DropdownMenu>
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <Button size="icon">
                    <Plus className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
              </TooltipTrigger>
              <TooltipContent>
                <p>{t('addNode')}</p>
              </TooltipContent>
            </Tooltip>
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

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" onClick={onImportClick} size="icon">
                <FileUp className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{t('import')}</p>
            </TooltipContent>
          </Tooltip>

          <DropdownMenu>
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon">
                    <Save className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
              </TooltipTrigger>
              <TooltipContent>
                <p>{t('save')}</p>
              </TooltipContent>
            </Tooltip>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={onSave}>{t('saveAsFile')}</DropdownMenuItem>
              <DropdownMenuItem onClick={onSaveToBrowser}>{t('saveToBrowser')}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="default" onClick={onGenerateProject} size="icon">
                  <Sparkles className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{t('newFromAI')}</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </TooltipProvider>
  );
}

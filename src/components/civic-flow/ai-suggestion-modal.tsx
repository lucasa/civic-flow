'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useI18n } from '@/hooks/use-i18n';
import type { CivicNode, ConnectionSuggestion, NodeSuggestion, MissingNodeSuggestion, NodeType } from '@/lib/types';
import { ScrollArea } from '../ui/scroll-area';
import { Badge } from '../ui/badge';
import { ArrowRight } from 'lucide-react';
import { NodeIcon } from './icons';


type AISuggestionModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onApply: (selectedSuggestions: any[]) => void;
  suggestions: NodeSuggestion[] | ConnectionSuggestion[] | MissingNodeSuggestion[];
  suggestionType: 'node' | 'connection' | 'insight';
  sourceNode: CivicNode | null;
  nodes: CivicNode[];
};

export function AISuggestionModal({
  isOpen,
  onClose,
  onApply,
  suggestions,
  suggestionType,
  sourceNode,
  nodes,
}: AISuggestionModalProps) {
  const { t, tNodeType } = useI18n();
  const [selected, setSelected] = useState<string[]>([]);

  const handleSelect = (id: string) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(sId => sId !== id) : [...prev, id]
    );
  };

  const handleApply = () => {
    const selectedSuggestions = suggestions.filter((_, index) => selected.includes(index.toString()));
    onApply(selectedSuggestions);
  };
  
  const getTargetNodeLabel = (targetId: string) => {
    return nodes.find(n => n.id === targetId)?.data.label || targetId;
  }

  const getTitle = () => {
    switch (suggestionType) {
      case 'node':
        return t('aiNodeSuggestions');
      case 'connection':
        return t('aiConnectionSuggestions');
      case 'insight':
        return t('aiInsights');
    }
  }

  const renderSuggestion = (suggestion: any, id: string) => {
    switch(suggestionType) {
      case 'node':
        const nodeSugg = suggestion as NodeSuggestion;
        return (
          <>
            <p className="font-semibold text-sm">{t('newNodeSuggestion')}:</p>
            <div className="flex items-center gap-2 mt-1">
                <NodeIcon type={nodeSugg.suggestedNode.type} className="h-4 w-4" />
                <p className="font-bold">{nodeSugg.suggestedNode.label}</p>
                <Badge variant="outline">{tNodeType(nodeSugg.suggestedNode.type)}</Badge>
            </div>
            <div className="text-xs text-muted-foreground mt-2">
                <p className='italic'>{nodeSugg.suggestedNode.description}</p>
            </div>
            {sourceNode && (
                <div className="flex items-center gap-2 mt-3 text-xs">
                    <Badge variant="secondary" className="font-mono">{sourceNode.data.label}</Badge>
                    <ArrowRight className="h-3 w-3" />
                    <Badge variant="secondary" className="font-mono">{nodeSugg.connectionLabel}</Badge>
                    <ArrowRight className="h-3 w-3" />
                    <Badge variant="secondary" className="font-mono">{nodeSugg.suggestedNode.label}</Badge>
                </div>
            )}
          </>
        )
      case 'connection':
        const connSugg = suggestion as ConnectionSuggestion;
        return (
          <>
            <p className="font-semibold text-sm">{t('connectionTo')}: <span className="font-bold">{getTargetNodeLabel(connSugg.targetNodeId)}</span></p>
            <p className="text-xs text-muted-foreground mt-2 italic">{connSugg.reason}</p>
            {sourceNode && (
              <div className="flex items-center gap-2 mt-3 text-xs">
                  <Badge variant="secondary" className="font-mono">{sourceNode.data.label}</Badge>
                  <ArrowRight className="h-3 w-3" />
                  <Badge variant="secondary" className="font-mono">{connSugg.connectionLabel}</Badge>
                  <ArrowRight className="h-3 w-3" />
                  <Badge variant="secondary" className="font-mono">{getTargetNodeLabel(connSugg.targetNodeId)}</Badge>
              </div>
            )}
          </>
        )
      case 'insight':
        const insightSugg = suggestion as MissingNodeSuggestion;
        return (
          <>
             <div className="flex items-center gap-2 mt-1">
                <NodeIcon type={insightSugg.type as NodeType} className="h-4 w-4" />
                <p className="font-bold">{insightSugg.label}</p>
                <Badge variant="outline">{tNodeType(insightSugg.type as NodeType)}</Badge>
            </div>
            <div className="text-xs text-muted-foreground mt-2">
              <p className="font-semibold">{t('reason')}:</p>
              <p className='italic'>{insightSugg.reason}</p>
            </div>
          </>
        )
      default:
        return null;
    }
  }


  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        if (!open) {
            onClose();
            setSelected([]);
        }
    }}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{getTitle()}</DialogTitle>
          <DialogDescription>{t('selectSuggestionsToApply')}</DialogDescription>
        </DialogHeader>
        
        <ScrollArea className="max-h-[60vh] p-1">
            <div className="space-y-4 pr-4">
                {suggestions.map((suggestion, index) => {
                const id = index.toString();
                const isSelected = selected.includes(id);

                return (
                    <div
                    key={id}
                    className={`flex items-start space-x-4 rounded-lg border p-4 transition-colors ${
                        isSelected ? 'border-primary bg-primary/5' : ''
                    }`}
                    >
                    <Checkbox
                        id={id}
                        checked={isSelected}
                        onCheckedChange={() => handleSelect(id)}
                        className="mt-1"
                    />
                    <label htmlFor={id} className="w-full cursor-pointer">
                      {renderSuggestion(suggestion, id)}
                    </label>
                    </div>
                );
                })}
            </div>
        </ScrollArea>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>{t('cancel')}</Button>
          <Button onClick={handleApply} disabled={selected.length === 0}>{t('apply')}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

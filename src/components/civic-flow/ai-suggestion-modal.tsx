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
import type { CivicNode, ConnectionSuggestion, NodeSuggestion } from '@/lib/types';
import { ScrollArea } from '../ui/scroll-area';
import { Badge } from '../ui/badge';
import { ArrowRight } from 'lucide-react';
import { NodeIcon } from './icons';

type AISuggestionModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onApply: (selectedSuggestions: any[]) => void;
  suggestions: NodeSuggestion[] | ConnectionSuggestion[];
  suggestionType: 'node' | 'connection';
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

  const title = suggestionType === 'node' ? t('aiNodeSuggestions') : t('aiConnectionSuggestions');

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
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
                        {suggestionType === 'node' ? (
                        <>
                            {(suggestion as NodeSuggestion).suggestedNode.label && (
                                <>
                                    <p className="font-semibold text-sm">{t('newNodeSuggestion')}:</p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <NodeIcon type={(suggestion as NodeSuggestion).suggestedNode.type} className="h-4 w-4" />
                                        <p className="font-bold">{(suggestion as NodeSuggestion).suggestedNode.label}</p>
                                        <Badge variant="outline">{tNodeType((suggestion as NodeSuggestion).suggestedNode.type)}</Badge>
                                    </div>
                                    <div className="text-xs text-muted-foreground mt-2">
                                        <p className='italic'>{(suggestion as NodeSuggestion).suggestedNode.description}</p>
                                    </div>
                                    <div className="flex items-center gap-2 mt-3 text-xs">
                                        <Badge variant="secondary" className="font-mono">{sourceNode?.data.label}</Badge>
                                        <ArrowRight className="h-3 w-3" />
                                        <Badge variant="secondary" className="font-mono">{(suggestion as NodeSuggestion).connectionLabel}</Badge>
                                        <ArrowRight className="h-3 w-3" />
                                        <Badge variant="secondary" className="font-mono">{(suggestion as NodeSuggestion).suggestedNode.label}</Badge>
                                    </div>
                                </>
                            )}
                        </>
                        ) : (
                        <>
                            <p className="font-semibold text-sm">{t('connectionTo')}: <span className="font-bold">{getTargetNodeLabel((suggestion as ConnectionSuggestion).targetNodeId)}</span></p>
                            <p className="text-xs text-muted-foreground mt-2 italic">{(suggestion as ConnectionSuggestion).reason}</p>
                            <div className="flex items-center gap-2 mt-3 text-xs">
                                <Badge variant="secondary" className="font-mono">{sourceNode?.data.label}</Badge>
                                <ArrowRight className="h-3 w-3" />
                                <Badge variant="secondary" className="font-mono">{(suggestion as ConnectionSuggestion).connectionLabel}</Badge>
                                <ArrowRight className="h-3 w-3" />
                                <Badge variant="secondary" className="font-mono">{getTargetNodeLabel((suggestion as ConnectionSuggestion).targetNodeId)}</Badge>
                            </div>
                        </>
                        )}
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

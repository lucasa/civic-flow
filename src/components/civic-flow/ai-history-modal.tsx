'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { ScrollArea } from '../ui/scroll-area';
import { Badge } from '../ui/badge';
import { useI18n } from '@/hooks/use-i18n';
import type { AppliedAISuggestion, ConnectionSuggestion, NodeSuggestion, NodeType, MissingNodeSuggestion } from '@/lib/types';
import { format } from 'date-fns';
import { ptBR, enUS } from 'date-fns/locale';
import { NodeIcon } from './icons';
import { ArrowRight } from 'lucide-react';

type AIHistoryModalProps = {
  isOpen: boolean;
  onClose: () => void;
  history: AppliedAISuggestion[];
};

export function AIHistoryModal({ isOpen, onClose, history }: AIHistoryModalProps) {
  const { t, tNodeType, language } = useI18n();
  const dateLocale = language === 'pt-br' ? ptBR : enUS;

  const renderDetails = (item: AppliedAISuggestion) => {
    const { type, details } = item;
    switch (type) {
        case 'node':
            const nodeSugg = details as NodeSuggestion & { sourceNodeLabel: string };
            return (
                <div>
                    <p className="font-semibold">{t('newNodeSuggestion')}: <span className="font-bold">{nodeSugg.suggestedNode.label}</span></p>
                    <p className="text-xs text-muted-foreground mt-1 italic">{nodeSugg.suggestedNode.description}</p>
                    <div className="flex items-center gap-2 mt-2 text-xs">
                        <Badge variant="secondary" className="font-mono">{nodeSugg.sourceNodeLabel}</Badge>
                        <ArrowRight className="h-3 w-3" />
                        <Badge variant="secondary" className="font-mono">{nodeSugg.connectionLabel}</Badge>
                        <ArrowRight className="h-3 w-3" />
                        <Badge variant="secondary" className="font-mono">{nodeSugg.suggestedNode.label}</Badge>
                    </div>
                </div>
            );
        case 'connection':
            const connSugg = details as ConnectionSuggestion & { sourceNodeLabel: string, targetNodeLabel: string };
            return (
                <div>
                    <p className="font-semibold">{t('connectionTo')}: <span className="font-bold">{connSugg.targetNodeLabel}</span></p>
                    <p className="text-xs text-muted-foreground mt-1 italic">{connSugg.reason}</p>
                     <div className="flex items-center gap-2 mt-2 text-xs">
                        <Badge variant="secondary" className="font-mono">{connSugg.sourceNodeLabel}</Badge>
                        <ArrowRight className="h-3 w-3" />
                        <Badge variant="secondary" className="font-mono">{connSugg.connectionLabel}</Badge>
                        <ArrowRight className="h-3 w-3" />
                        <Badge variant="secondary" className="font-mono">{connSugg.targetNodeLabel}</Badge>
                    </div>
                </div>
            );
        case 'insight':
            const insightSugg = details as MissingNodeSuggestion;
            return (
                 <div>
                    <p className="font-semibold">{t('insight')}: <span className="font-bold">{insightSugg.label}</span></p>
                    <p className="text-xs text-muted-foreground mt-1 italic">{insightSugg.reason}</p>
                </div>
            )
        default:
            return <p>...</p>;
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>{t('aiHistoryTitle')}</DialogTitle>
          <DialogDescription>{t('aiHistoryDescription')}</DialogDescription>
        </DialogHeader>
        
        <ScrollArea className="max-h-[70vh] p-1">
          {history.length === 0 ? (
            <div className="text-center text-muted-foreground py-10">{t('noHistory')}</div>
          ) : (
            <div className="space-y-4 pr-4">
              {history.map((item) => (
                <div key={item.id} className="flex items-start space-x-4 rounded-lg border p-4">
                    <div className="flex-shrink-0 pt-1">
                        <NodeIcon type={
                            item.type === 'insight' ? (item.details as MissingNodeSuggestion).type as NodeType :
                            item.type === 'node' ? (item.details as NodeSuggestion).suggestedNode.type :
                            'problem'
                        } className="h-5 w-5" />
                    </div>
                    <div className="flex-grow">
                        {renderDetails(item)}
                         <div className="text-xs text-muted-foreground mt-2 flex items-center gap-4">
                            <span>
                                {t('suggestionType')}: <Badge variant="outline">{t(item.type)}</Badge>
                            </span>
                            <span>
                                {t('creationDate')}: {format(new Date(item.timestamp), 'PPpp', { locale: dateLocale })}
                            </span>
                         </div>
                    </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

'use client';
import 'reactflow/dist/style.css';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import ReactFlow, {
  ReactFlowProvider,
  useNodesState,
  useEdgesState,
  addEdge,
  useReactFlow,
  Controls,
  Background,
  MiniMap,
  type Connection,
  type Edge,
} from 'reactflow';

import { generateMissingNodes, suggestSemanticConnection, suggestNextNode, suggestExistingConnection } from '@/app/actions';
import { getLayoutedElements } from '@/lib/graph-utils';
import type { CivicNode, CivicEdge, NodeData, NodeType, NodeSuggestion, ConnectionSuggestion, AppliedAISuggestion, MissingNodeSuggestion } from '@/lib/types';
import { nodeTypes } from './custom-nodes';
import { edgeTypes } from './custom-edges';
import { Toolbar } from './toolbar';
import { DetailPane, type DetailPaneHandle } from './detail-pane';
import { AISuggestionModal } from './ai-suggestion-modal';
import { AIHistoryModal } from './ai-history-modal';
import { useToast } from '@/hooks/use-toast';
import { useI18n } from '@/hooks/use-i18n';
import { cn } from '@/lib/utils';
import { useUndoRedo } from '@/hooks/use-undo-redo';


const initialNodes: CivicNode[] = [
  // Problema Central
  { id: '1', type: 'problem', position: { x: 400, y: 50 }, data: { label: 'Alto índice de congestionamento no centro da cidade', type: 'problem', description: 'O trânsito no centro da cidade atinge níveis críticos durante os horários de pico, causando atrasos e poluição.', severity: 'high' } },
  
  // Causas Raiz
  { id: '2', type: 'rootCause', position: { x: 150, y: 200 }, data: { label: 'Excesso de veículos individuais', type: 'rootCause', description: 'Muitos cidadãos utilizam carros particulares como principal meio de transporte.', severity: 'high' } },
  { id: '3', type: 'rootCause', position: { x: 400, y: 200 }, data: { label: 'Transporte público ineficiente', type: 'rootCause', description: 'A rede de ônibus e metrô não atende à demanda de forma satisfatória em termos de frequência, conforto e área de cobertura.', severity: 'high' } },
  
  // Soluções
  { id: '4', type: 'solution', position: { x: 275, y: 350 }, data: { label: 'Implementar Faixas Exclusivas para Ônibus', type: 'solution', description: 'Criar corredores exclusivos para ônibus para aumentar a velocidade média e a previsibilidade do transporte público.', cost: 3000000, status: 'idea' } },
  { id: '5', type: 'solution', position: { x: 0, y: 350 }, data: { label: 'Programa de Incentivo a Caronas', type: 'solution', description: 'Desenvolver um aplicativo e uma campanha para incentivar o compartilhamento de carros entre os cidadãos.', cost: 750000, status: 'idea' } },

  // Atores
  { id: '6', type: 'actor', position: { x: 650, y: 100 }, data: { label: 'Prefeitura Municipal', type: 'actor', description: 'Órgão responsável pela gestão do trânsito e do transporte público.' } },
  { id: '7', type: 'actor', position: { x: 650, y: 200 }, data: { label: 'Cidadãos / Motoristas', type: 'actor', description: 'Usuários diários do sistema de trânsito da cidade.' } },

  // Impedimento e Efeito Colateral
  { id: '8', type: 'impediment', position: { x: 275, y: 500 }, data: { label: 'Resistência dos comerciantes locais', type: 'impediment', description: 'Comerciantes temem que a remoção de vagas de estacionamento para criar faixas de ônibus prejudique seus negócios.', severity: 'medium' } },
  { id: '9', type: 'sideEffect', position: { x: 50, y: 500 }, data: { label: 'Aumento inicial do trânsito em vias adjacentes', type: 'sideEffect', description: 'A implementação das faixas pode deslocar o congestionamento para ruas próximas temporariamente.', severity: 'low' } },

  // Recurso
  { id: '10', type: 'resource', position: { x: 550, y: 350 }, data: { label: 'Verba de Mobilidade Urbana Federal', type: 'resource', description: 'Fundo governamental que pode ser acessado para financiar projetos de mobilidade.', cost: 10000000 } },
];

const initialEdges: CivicEdge[] = [
  { id: 'e2-1', source: '2', target: '1', label: 'causa', type: 'custom', animated: true, data: {} },
  { id: 'e3-1', source: '3', target: '1', label: 'causa', type: 'custom', animated: true, data: {} },
  { id: 'e4-3', source: '4', target: '3', label: 'mitiga', type: 'custom', data: {} },
  { id: 'e5-2', source: '5', target: '2', label: 'mitiga', type: 'custom', data: {} },
  { id: 'e6-4', source: '6', target: '4', label: 'responsável por', type: 'custom', data: {} },
  { id: 'e7-2', source: '7', target: '2', label: 'contribui para', type: 'custom', data: {} },
  { id: 'e8-4', source: '8', target: '4', label: 'impede', type: 'custom', data: {} },
  { id: 'e4-9', source: '4', target: '9', label: 'tem efeito colateral', type: 'custom', data: {} },
  { id: 'e10-4', source: '10', target: '4', label: 'financia', type: 'custom', data: {} },
];

function CivicFlowGraph() {
  const { t } = useI18n();
  const { toast } = useToast();
  const { fitView, getNodes, getEdges } = useReactFlow();

  const { state: graphState, set: setGraphState, reset: resetGraphState, undo, redo, canUndo, canRedo } = useUndoRedo({ nodes: initialNodes, edges: initialEdges });
  const [nodes, setNodes, onNodesChange] = useNodesState(graphState.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(graphState.edges);
  
  useEffect(() => {
    setNodes(graphState.nodes);
    setEdges(graphState.edges);
  }, [graphState, setNodes, setEdges]);
  
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const isUndo = (isMac ? event.metaKey : event.ctrlKey) && event.key === 'z';
      const isRedo = (isMac ? event.metaKey : event.ctrlKey) && (event.shiftKey && event.key === 'z' || event.key === 'y');

      if (isUndo) {
        event.preventDefault();
        undo();
      } else if (isRedo) {
        event.preventDefault();
        redo();
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);


  const [selectedNode, setSelectedNode] = useState<CivicNode | null>(null);
  const detailPaneRef = useRef<DetailPaneHandle>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [suggestionModalState, setSuggestionModalState] = useState<{
    open: boolean;
    type: 'node' | 'connection' | 'insight';
    suggestions: any[];
    sourceNode: CivicNode | null;
    handleType: 'source' | 'target' | null;
  }>({ open: false, type: 'node', suggestions: [], sourceNode: null, handleType: null });
  const importInputRef = useRef<HTMLInputElement>(null);
  const [aiHistory, setAiHistory] = useState<AppliedAISuggestion[]>([]);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  
  const onConnect = useCallback(
    async (params: Connection) => {
      const newEdge = { ...params, type: 'custom', animated: true };
      
      const currentNodes = getNodes();
      const currentEdges = getEdges();
      
      const sourceNode = currentNodes.find(n => n.id === params.source);
      const targetNode = currentNodes.find(n => n.id === params.target);
      
      if(sourceNode && targetNode) {
          try {
              const { suggestedConnection } = await suggestSemanticConnection({
                  sourceNodeDescription: sourceNode.data.label,
                  targetNodeDescription: targetNode.data.label
              });
              
              toast({
                  title: t('aiSuggestion'),
                  description: `${t('suggestedConnection')}: "${suggestedConnection}"`,
              });

              setGraphState({
                nodes: currentNodes,
                edges: addEdge({ ...newEdge, label: suggestedConnection, animated: false, data: {} }, currentEdges)
              });

          } catch (error) {
              console.error("AI connection suggestion failed:", error);
              toast({
                  variant: "destructive",
                  title: t('aiError'),
                  description: t('couldNotSuggestConnection'),
              });
               setGraphState({
                nodes: currentNodes,
                edges: addEdge({ ...newEdge, animated: false, data: {} }, currentEdges)
              });
          }
      } else {
        setGraphState({
            nodes: currentNodes,
            edges: addEdge({ ...newEdge, animated: false, data: {} }, currentEdges)
        });
      }
    },
    [setGraphState, getNodes, getEdges, toast, t]
  );
  
  const onNodeClick = useCallback((_: React.MouseEvent, node: CivicNode) => {
    setSelectedNode(node);
  }, []);

  const onPaneClick = useCallback(() => {
    if (detailPaneRef.current) {
      detailPaneRef.current.submit();
    }
    setSelectedNode(null);
  }, []);

  const onLayout = useCallback(
    (direction: 'TB' | 'LR') => {
      const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(getNodes(), getEdges(), { direction });
      setGraphState({ nodes: [...layoutedNodes], edges: [...layoutedEdges] });
      
      window.setTimeout(() => {
        fitView({ duration: 500, padding: 0.1 });
      }, 100);
    },
    [getNodes, getEdges, setGraphState, fitView]
  );

  const onAddNode = useCallback((type: NodeType) => {
    const { t, tNodeType } = useI18n();
    const newNode: CivicNode = {
      id: `new-${Date.now()}`,
      type: type,
      position: { x: Math.random() * 400, y: Math.random() * 400 },
      data: { label: `${t('newNode')} ${tNodeType(type)}`, type: type },
    };
    setGraphState({ nodes: getNodes().concat(newNode), edges: getEdges() });
  }, [setGraphState, getNodes, getEdges, useI18n]);

  const onNodeUpdate = useCallback((id: string, data: Partial<NodeData>) => {
    const newNodes = getNodes().map((node) => (node.id === id ? { ...node, data: { ...node.data, ...data } } : node))
    setGraphState({ nodes: newNodes, edges: getEdges() });
    
    if(selectedNode?.id === id) {
        setSelectedNode(prev => prev ? {...prev, data: {...prev.data, ...data}} : null)
    }
  }, [selectedNode, getNodes, getEdges, setGraphState]);

  const onNodeDelete = useCallback((id: string) => {
    setGraphState({
        nodes: getNodes().filter(n => n.id !== id),
        edges: getEdges().filter(e => e.source !== id && e.target !== id)
    });
    setSelectedNode(null);
  }, [getNodes, getEdges, setGraphState]);
  
  const onAnalyze = useCallback(async () => {
    setIsAnalyzing(true);
    toast({ title: t('aiAnalyzing'), description: t('aiAnalyzingGraph') });
    try {
      const currentNodes = getNodes();
      const currentEdges = getEdges();

      const graphData = {
        nodes: currentNodes.map(n => ({ id: n.id, type: n.data.type, label: n.data.label, properties: n.data })),
        edges: currentEdges.map(e => ({ id: e.id || '', source: e.source, target: e.target, label: e.label || '' })),
      };
      
      const result = await generateMissingNodes(graphData);
      
      if (result.suggestions.length === 0) {
        toast({ title: t('aiAnalysisComplete'), description: t('noNewInsights') });
        return;
      }
      
      setSuggestionModalState({
        open: true,
        type: 'insight',
        suggestions: result.suggestions,
        sourceNode: null,
        handleType: null,
      });

    } catch (error) {
      console.error("AI analysis failed:", error);
      toast({
        variant: 'destructive',
        title: t('aiAnalysisFailed'),
        description: t('errorGeneratingInsights'),
      });
    } finally {
      setIsAnalyzing(false);
    }
  }, [getNodes, getEdges, toast, t]);

  const onAISuggestNode = useCallback(async (sourceNode: CivicNode, handleType: 'source' | 'target') => {
    toast({ title: t('aiGenerating'), description: t('aiGeneratingDesc') });
    try {
      const result = await suggestNextNode({
        sourceNode: {
          id: sourceNode.id,
          type: sourceNode.data.type,
          label: sourceNode.data.label,
          description: sourceNode.data.description,
        },
        existingNodeIds: getNodes().map(n => n.id),
      });

      if (result.suggestions.length === 0) {
        toast({ title: t('aiSuggestion'), description: t('noNewNodeSuggestion') });
        return;
      }
      
      setSuggestionModalState({
        open: true,
        type: 'node',
        suggestions: result.suggestions,
        sourceNode,
        handleType,
      });

    } catch (error) {
      console.error("AI node suggestion failed:", error);
      toast({
        variant: 'destructive',
        title: t('aiError'),
        description: t('couldNotSuggestNode'),
      });
    }

  }, [getNodes, toast, t]);

  const onAIConnectExistingNode = useCallback(async (sourceNode: CivicNode, handleType: 'source' | 'target') => {
    toast({ title: t('aiAnalyzing'), description: t('aiAnalyzingConnection') });
    
    const currentNodes = getNodes();
    const currentEdges = getEdges();
    
    const connectedNodeIds = new Set(currentEdges.flatMap(e => e.source === sourceNode.id ? [e.target] : (e.target === sourceNode.id ? [e.source] : [])));
    const potentialTargetNodes = currentNodes
        .filter(n => n.id !== sourceNode.id && !connectedNodeIds.has(n.id))
        .map(n => ({ id: n.id, type: n.data.type, label: n.data.label, description: n.data.description }));

    if (potentialTargetNodes.length === 0) {
      toast({
        variant: 'destructive',
        title: t('aiError'),
        description: t('noNodesToConnect'),
      });
      return;
    }

    try {
      const result = await suggestExistingConnection({
        sourceNode: {
          id: sourceNode.id,
          type: sourceNode.data.type,
          label: sourceNode.data.label,
          description: sourceNode.data.description,
        },
        potentialTargetNodes,
      });

      if (result.suggestions.length === 0) {
        toast({ title: t('aiSuggestion'), description: t('noConnectionSuggestion') });
        return;
      }

      setSuggestionModalState({
        open: true,
        type: 'connection',
        suggestions: result.suggestions,
        sourceNode,
        handleType,
      });

    } catch (error) {
      console.error("AI existing connection suggestion failed:", error);
      toast({
        variant: 'destructive',
        title: t('aiError'),
        description: t('couldNotSuggestConnection'),
      });
    }

  }, [getNodes, getEdges, toast, t]);

  const onApplySuggestions = (selectedSuggestions: any[]) => {
    const { type, sourceNode, handleType } = suggestionModalState;
    const currentNodes = getNodes();
    const currentEdges = getEdges();

    if (type === 'node' && sourceNode && handleType) {
        const newNodes: CivicNode[] = [];
        const newEdges: Edge[] = [];
        const historyItems: AppliedAISuggestion[] = [];

        (selectedSuggestions as NodeSuggestion[]).forEach((suggestion, index) => {
            const { suggestedNode, connectionLabel } = suggestion;
            const newNode: CivicNode = {
            id: `ai-${Date.now()}-${index}`,
            type: suggestedNode.type,
            position: { 
                x: sourceNode.position.x + (handleType === 'source' ? 300 : -300) + (index * 20),
                y: sourceNode.position.y + (index * 120)
            },
            data: {
                ...suggestedNode,
                label: suggestedNode.label,
                type: suggestedNode.type,
            },
            };
            newNodes.push(newNode);

            const newEdge: Edge = {
            id: `e-${sourceNode.id}-${newNode.id}`,
            source: handleType === 'source' ? sourceNode.id : newNode.id,
            target: handleType === 'source' ? newNode.id : sourceNode.id,
            label: connectionLabel,
            type: 'custom',
            animated: true,
            data: {},
            };
            newEdges.push(newEdge);

            historyItems.push({
                id: `hist-${newNode.id}`,
                timestamp: new Date().toISOString(),
                type: 'node',
                action: 'create',
                reason: `Sugerido a partir do nó "${sourceNode.data.label}"`,
                details: { ...suggestion, sourceNodeLabel: sourceNode.data.label }
            });
        });

        setGraphState({ nodes: currentNodes.concat(newNodes), edges: currentEdges.concat(newEdges) });
        setAiHistory(prev => [...prev, ...historyItems]);

    } else if (type === 'connection' && sourceNode && handleType) {
        const newEdges: Edge[] = [];
        const historyItems: AppliedAISuggestion[] = [];
        (selectedSuggestions as ConnectionSuggestion[]).forEach(suggestion => {
            const { targetNodeId, connectionLabel, reason } = suggestion;
            newEdges.push({
                id: `e-${sourceNode.id}-${targetNodeId}-${Date.now()}`,
                source: handleType === 'source' ? sourceNode.id : targetNodeId,
                target: handleType === 'source' ? targetNodeId : sourceNode.id,
                label: connectionLabel,
                type: 'custom',
                animated: true,
                data: {},
            });
            const targetNode = currentNodes.find(n => n.id === targetNodeId);
            historyItems.push({
                id: `hist-conn-${Date.now()}`,
                timestamp: new Date().toISOString(),
                type: 'connection',
                action: 'create',
                reason: reason,
                details: { ...suggestion, sourceNodeLabel: sourceNode.data.label, targetNodeLabel: targetNode?.data.label }
            });
        });
        setGraphState({ nodes: currentNodes, edges: currentEdges.concat(newEdges) });
        setAiHistory(prev => [...prev, ...historyItems]);

    } else if (type === 'insight') {
        const newNodes: CivicNode[] = [];
        const historyItems: AppliedAISuggestion[] = [];

        (selectedSuggestions as MissingNodeSuggestion[]).forEach((suggestion, index) => {
            const newNode: CivicNode = {
                id: `insight-${Date.now()}-${index}`,
                type: suggestion.type,
                position: { 
                    x: Math.random() * 800,
                    y: Math.random() * 600,
                },
                data: {
                    label: suggestion.label,
                    type: suggestion.type,
                    description: suggestion.reason
                },
            };
            newNodes.push(newNode);

            historyItems.push({
                id: `hist-insight-${newNode.id}`,
                timestamp: new Date().toISOString(),
                type: 'insight',
                action: 'create',
                reason: 'Insight gerado pela análise geral do grafo.',
                details: suggestion
            });
        });
        setGraphState({ nodes: currentNodes.concat(newNodes), edges: currentEdges });
        setAiHistory(prev => [...prev, ...historyItems]);
    }

    toast({
      title: t('aiSuggestionsApplied'),
      description: t('aiSuggestionsAppliedDesc', {count: selectedSuggestions.length }),
    });

    setSuggestionModalState({ open: false, type: 'node', suggestions: [], sourceNode: null, handleType: null });
  };


  const onEdgeDelete = useCallback((id: string) => {
    setGraphState({
        nodes: getNodes(),
        edges: getEdges().filter(e => e.id !== id)
    })
  }, [setGraphState, getNodes, getEdges]);

  const onSave = useCallback(() => {
    // First, ensure any data being edited in the detail pane is submitted
    if (detailPaneRef.current) {
        detailPaneRef.current.submit();
    }
    
    // Use a short timeout to allow state to update before saving
    setTimeout(() => {
        const currentNodes = getNodes();
        const currentEdges = getEdges();

        const saveData = {
            nodes: currentNodes.map((node: CivicNode) => {
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { onAISuggestNode, onAIConnectExistingNode, ...restData } = node.data;
                return {
                ...node,
                data: restData,
                };
            }),
            edges: currentEdges,
            aiHistory: aiHistory,
        };
        const jsonString = JSON.stringify(saveData, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'projeto.civicflow';
        a.click();
        URL.revokeObjectURL(url);
        toast({
        title: t('projectSaved'),
        description: t('projectSavedDesc'),
        });
    }, 100);
  }, [aiHistory, t, toast, getNodes, getEdges]);

  const onImportClick = useCallback(() => {
    importInputRef.current?.click();
  }, []);

  const onImportFile = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const data = JSON.parse(content);
          if (data.nodes && data.edges) {
            resetGraphState({nodes: data.nodes, edges: data.edges});
            if (data.aiHistory) {
              setAiHistory(data.aiHistory);
            } else {
              setAiHistory([]);
            }
            toast({
              title: t('projectLoaded'),
              description: t('projectLoadedDesc'),
            });
            window.setTimeout(() => {
                fitView({ duration: 500, padding: 0.1 });
            }, 100);
          } else {
            throw new Error('Invalid file format');
          }
        } catch (error) {
          toast({
            variant: 'destructive',
            title: t('importError'),
            description: t('importErrorDesc'),
          });
        }
      };
      reader.readAsText(file);
    }
     // Reset file input to allow re-uploading the same file
    if(event.target) {
        event.target.value = '';
    }
  }, [resetGraphState, toast, t, fitView]);

  // Pass the AI callbacks to nodeTypes through the data object
  const augmentedNodes = nodes.map(n => ({
    ...n,
    data: {
      ...n.data,
      onAISuggestNode,
      onAIConnectExistingNode,
    }
  }))

  const augmentedEdges = edges.map(e => ({
    ...e,
    data: {
      ...e.data,
      onEdgeDelete,
    }
  }));

  return (
    <div className="w-full h-full flex flex-col">
        <Toolbar 
            onAddNode={onAddNode} 
            onLayout={onLayout} 
            onAnalyze={onAnalyze} 
            onSave={onSave} 
            onImportClick={onImportClick} 
            onShowHistory={() => setHistoryModalOpen(true)} 
            isAnalyzing={isAnalyzing}
            onUndo={undo}
            onRedo={redo}
            canUndo={canUndo}
            canRedo={canRedo}
        />
        <input
            type="file"
            ref={importInputRef}
            onChange={onImportFile}
            accept=".civicflow"
            style={{ display: 'none' }}
        />
        <AISuggestionModal
            isOpen={suggestionModalState.open}
            onClose={() => setSuggestionModalState({ ...suggestionModalState, open: false })}
            onApply={onApplySuggestions}
            suggestions={suggestionModalState.suggestions}
            suggestionType={suggestionModalState.type}
            sourceNode={suggestionModalState.sourceNode}
            nodes={nodes}
        />
         <AIHistoryModal
            isOpen={historyModalOpen}
            onClose={() => setHistoryModalOpen(false)}
            history={aiHistory}
        />
        <div className="flex-grow flex">
            <main className="flex-grow h-full">
                <ReactFlow
                    nodes={augmentedNodes}
                    edges={augmentedEdges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    onConnect={onConnect}
                    onNodeClick={onNodeClick}
                    onPaneClick={onPaneClick}
                    nodeTypes={nodeTypes}
                    edgeTypes={edgeTypes}
                    fitView
                    className="bg-background"
                >
                    <Controls />
                    <MiniMap nodeStrokeWidth={3} zoomable pannable />
                    <Background gap={16} />
                </ReactFlow>
            </main>
            <aside className={cn(
              "shrink-0 border-l bg-card/50 overflow-y-auto transition-all duration-300",
              selectedNode ? "w-[350px]" : "w-0 border-l-0"
            )}>
                <DetailPane ref={detailPaneRef} node={selectedNode} onNodeUpdate={onNodeUpdate} onNodeDelete={onNodeDelete} />
            </aside>
        </div>
    </div>
  );
}

export default function CivicFlowWrapper() {
  return (
    <ReactFlowProvider>
      <CivicFlowGraph />
    </ReactFlowProvider>
  );
}

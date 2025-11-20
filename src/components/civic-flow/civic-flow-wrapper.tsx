'use client';
import 'reactflow/dist/style.css';

import React, { useState, useCallback, useRef } from 'react';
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

import { generateMissingNodes, suggestSemanticConnection, suggestNextNode } from '@/app/actions';
import { getLayoutedElements } from '@/lib/graph-utils';
import type { CivicNode, CivicEdge, NodeData, NodeType } from '@/lib/types';
import { nodeTypes } from './custom-nodes';
import { edgeTypes } from './custom-edges';
import { Toolbar } from './toolbar';
import { DetailPane } from './detail-pane';
import { useToast } from '@/hooks/use-toast';
import { useI18n } from '@/hooks/use-i18n';

const initialNodes: CivicNode[] = [
  { id: '1', type: 'problem', position: { x: 250, y: 5 }, data: { label: 'Alto desemprego juvenil', type: 'problem', description: 'Uma grande porcentagem de jovens na cidade não consegue encontrar emprego estável.', severity: 'high' } },
  { id: '2', type: 'rootCause', position: { x: 100, y: 125 }, data: { label: 'Falta de habilidades relevantes', type: 'rootCause', description: 'As instituições de ensino não estão fornecendo as habilidades exigidas pelo mercado de trabalho moderno.', severity: 'high' } },
  { id: '3', type: 'rootCause', position: { x: 400, y: 125 }, data: { label: 'Menos empregos de nível de entrada', type: 'rootCause', description: 'As empresas estão automatizando ou terceirizando cargos de nível de entrada.', severity: 'medium' } },
  { id: '4', type: 'solution', position: { x: 100, y: 250 }, data: { label: 'Programas de Formação Profissional', type: 'solution', description: 'Estabelecer programas financiados pelo governo para ensinar habilidades em demanda, como programação, marketing digital e ofícios.', cost: 5000000, status: 'idea' } },
];

const initialEdges: CivicEdge[] = [
  { id: 'e2-1', source: '2', target: '1', label: 'causa', type: 'custom', animated: true, data: {} },
  { id: 'e3-1', source: '3', target: '1', label: 'causa', type: 'custom', animated: true, data: {} },
  { id: 'e4-2', source: '4', target: '2', label: 'mitiga', type: 'custom', data: {} },
];

function CivicFlowGraph() {
  const { t, tNodeType } = useI18n();
  const { toast } = useToast();
  const { fitView } = useReactFlow();
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNode, setSelectedNode] = useState<CivicNode | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const importInputRef = useRef<HTMLInputElement>(null);
  
  const onConnect = useCallback(
    async (params: Connection) => {
      const newEdge = { ...params, type: 'custom', animated: true };
      
      const sourceNode = nodes.find(n => n.id === params.source);
      const targetNode = nodes.find(n => n.id === params.target);
      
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

              setEdges((eds) => addEdge({ ...newEdge, label: suggestedConnection, animated: false, data: {} }, eds));

          } catch (error) {
              console.error("AI connection suggestion failed:", error);
              toast({
                  variant: "destructive",
                  title: t('aiError'),
                  description: t('couldNotSuggestConnection'),
              });
              setEdges((eds) => addEdge({ ...newEdge, animated: false, data: {} }, eds));
          }
      } else {
        setEdges((eds) => addEdge({ ...newEdge, animated: false, data: {} }, eds));
      }
    },
    [setEdges, nodes, toast, t]
  );
  
  const onNodeClick = useCallback((_: React.MouseEvent, node: CivicNode) => {
    setSelectedNode(node);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  const onLayout = useCallback(
    (direction: 'TB' | 'LR') => {
      const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(nodes, edges, direction);
      setNodes([...layoutedNodes]);
      setEdges([...layoutedEdges]);
      
      window.setTimeout(() => {
        fitView({ duration: 500, padding: 0.1 });
      }, 100);
    },
    [nodes, edges, setNodes, setEdges, fitView]
  );

  const onAddNode = useCallback((type: NodeType) => {
    const newNode: CivicNode = {
      id: `new-${Date.now()}`,
      type: type,
      position: { x: Math.random() * 400, y: Math.random() * 400 },
      data: { label: `${t('newNode')} ${t(type as any)}`, type: type },
    };
    setNodes((nds) => nds.concat(newNode));
  }, [setNodes, t]);

  const onNodeUpdate = useCallback((id: string, data: Partial<NodeData>) => {
    setNodes((nds) =>
      nds.map((node) => (node.id === id ? { ...node, data: { ...node.data, ...data } } : node))
    );
    if(selectedNode?.id === id) {
        setSelectedNode(prev => prev ? {...prev, data: {...prev.data, ...data}} : null)
    }
  }, [selectedNode, setNodes]);

  const onNodeDelete = useCallback((id: string) => {
    setNodes(nds => nds.filter(n => n.id !== id));
    setEdges(eds => eds.filter(e => e.source !== id && e.target !== id));
    setSelectedNode(null);
  }, [setNodes, setEdges]);
  
  const onAnalyze = useCallback(async () => {
    setIsAnalyzing(true);
    try {
      const graphData = {
        nodes: nodes.map(n => ({ id: n.id, type: n.data.type, label: n.data.label, properties: n.data })),
        edges: edges.map(e => ({ id: e.id || '', source: e.source, target: e.target, label: e.label || '' })),
      };
      
      const result = await generateMissingNodes(graphData);
      
      const newSuggestionNodes: CivicNode[] = result.suggestions.map((suggestion, index) => ({
        id: `suggestion-${Date.now()}-${index}`,
        type: 'suggestion',
        position: { x: Math.random() * 400, y: Math.random() * 400 },
        data: {
          label: suggestion.label,
          type: 'suggestion',
          reason: suggestion.reason,
        },
      }));

      setNodes(nds => [...nds, ...newSuggestionNodes]);
      toast({
        title: t('aiAnalysisComplete'),
        description: t('addedSuggestions', { count: result.suggestions.length }),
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
  }, [nodes, edges, setNodes, toast, t]);

  const onAISuggestNode = useCallback(async (sourceNode: CivicNode) => {
    toast({ title: t('aiGenerating'), description: t('aiGeneratingDesc') });
    try {
      const result = await suggestNextNode({
        sourceNode: {
          id: sourceNode.id,
          type: sourceNode.data.type,
          label: sourceNode.data.label,
          description: sourceNode.data.description,
        },
        existingNodeIds: nodes.map(n => n.id),
      });

      const { suggestedNode, connectionLabel } = result;

      const newNode: CivicNode = {
        id: `ai-${Date.now()}`,
        type: suggestedNode.type,
        position: { x: sourceNode.position.x + 300, y: sourceNode.position.y }, // Position relative to source
        data: {
          ...suggestedNode,
          label: suggestedNode.label,
          type: suggestedNode.type,
        },
      };

      const newEdge: Edge = {
        id: `e-${sourceNode.id}-${newNode.id}`,
        source: sourceNode.id,
        target: newNode.id,
        label: connectionLabel,
        type: 'custom',
        animated: true,
        data: {},
      };
      
      setNodes((nds) => nds.concat(newNode));
      setEdges((eds) => addEdge(newEdge, eds));
      toast({
        title: t('aiSuggestion'),
        description: t('addedNewNode', { type: tNodeType(newNode.data.type) }),
      });

    } catch (error) {
      console.error("AI node suggestion failed:", error);
      toast({
        variant: 'destructive',
        title: t('aiError'),
        description: t('couldNotSuggestNode'),
      });
    }

  }, [nodes, setNodes, setEdges, toast, t, tNodeType]);

  const onEdgeDelete = useCallback((id: string) => {
    setEdges(eds => eds.filter(e => e.id !== id));
  }, [setEdges]);

  const onSave = useCallback(() => {
    const saveData = {
      nodes: nodes.map(node => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { onAISuggestNode, ...restData } = node.data;
        return {
          ...node,
          data: restData
        };
      }),
      edges: edges,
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
  }, [nodes, edges, t, toast]);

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
            setNodes(data.nodes);
            setEdges(data.edges);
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
  }, [setNodes, setEdges, toast, t, fitView]);

  // Pass the onAISuggestNode to nodeTypes through the data object
  const augmentedNodes = nodes.map(n => ({
    ...n,
    data: {
      ...n.data,
      onAISuggestNode,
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
        <Toolbar onAddNode={onAddNode} onLayout={onLayout} onAnalyze={onAnalyze} onSave={onSave} onImportClick={onImportClick} isAnalyzing={isAnalyzing} />
        <input
            type="file"
            ref={importInputRef}
            onChange={onImportFile}
            accept=".civicflow"
            style={{ display: 'none' }}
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
            <aside className="w-[350px] shrink-0 border-l bg-card/50 overflow-y-auto">
                <DetailPane node={selectedNode} onNodeUpdate={onNodeUpdate} onNodeDelete={onNodeDelete} />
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

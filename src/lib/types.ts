import type { Node, Edge } from 'reactflow';

export type NodeType =
  | 'problem'
  | 'rootCause'
  | 'solution'
  | 'sideEffect'
  | 'impediment'
  | 'actor'
  | 'resource'
  | 'suggestion';

export type NodeData = {
  label: string;
  type: NodeType;
  description?: string;
  severity?: 'low' | 'medium' | 'high';
  cost?: number;
  status?: 'idea' | 'in-progress' | 'implemented';
  reason?: string; // For AI suggestions
  onAISuggestNode?: (node: CivicNode, handleType: 'source' | 'target') => void; // Callback for AI suggestion
  onAIConnectExistingNode?: (node: CivicNode, handleType: 'source' | 'target') => void;
};

export type EdgeData = {
    onEdgeDelete?: (id: string) => void;
}

export type CivicNode = Node<NodeData>;
export type CivicEdge = Edge<EdgeData>;

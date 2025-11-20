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
};

export type CivicNode = Node<NodeData>;
export type CivicEdge = Edge;

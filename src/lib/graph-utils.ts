import dagre from 'dagre';
import type { CivicNode, NodeType } from '@/lib/types';
import { type Edge, Position } from 'reactflow';

const DEFAULT_WIDTH = 250;
const DEFAULT_HEIGHT = 150;

export type LayoutDirection = 'TB' | 'LR' | 'radial' | 'semantic';

export const getLayoutedElements = (nodes: CivicNode[], edges: Edge[], options: { direction: 'TB' | 'LR' }) => {
  const { direction } = options;
  const isHorizontal = direction === 'LR';
  
  const g = new dagre.graphlib.Graph();
  g.setGraph({ rankdir: direction, nodesep: 100, ranksep: 70 });
  g.setDefaultEdgeLabel(() => ({}));

  const newNodes = nodes.map(node => ({...node}));

  newNodes.forEach((node) => {
    g.setNode(node.id, { width: node.width || DEFAULT_WIDTH, height: node.height || DEFAULT_HEIGHT });
  });

  edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target);
  });

  dagre.layout(g);

  const layoutedNodes = newNodes.map((node) => {
    const nodeWithPosition = g.node(node.id);
    const newNode = { ...node };

    if (nodeWithPosition) {
        newNode.targetPosition = isHorizontal ? Position.Left : Position.Top;
        newNode.sourcePosition = isHorizontal ? Position.Right : Position.Bottom;
        
        newNode.position = {
            x: nodeWithPosition.x - (node.width || DEFAULT_WIDTH) / 2,
            y: nodeWithPosition.y - (node.height || DEFAULT_HEIGHT) / 2,
        };
    }
    return newNode;
  });

  return { nodes: layoutedNodes, edges };
};

export const getRadialLayoutedElements = (nodes: CivicNode[], edges: Edge[]) => {
  const layoutedNodes = [...nodes].map(n => ({...n}));
  const centerNode = layoutedNodes.find(n => n.data.type === 'problem') || layoutedNodes[0];

  if (!centerNode) return { nodes, edges };

  const center = { x: 400, y: 300 };
  centerNode.position = { ...center };

  const otherNodes = layoutedNodes.filter(n => n.id !== centerNode.id);
  const radius = 350;
  const angleStep = (2 * Math.PI) / otherNodes.length;

  otherNodes.forEach((node, index) => {
    const angle = index * angleStep;
    node.position = {
      x: center.x + radius * Math.cos(angle) - (node.width || DEFAULT_WIDTH) / 2,
      y: center.y + radius * Math.sin(angle) - (node.height || DEFAULT_HEIGHT) / 2,
    };
    node.targetPosition = Position.Top;
    node.sourcePosition = Position.Bottom;
  });

  return { nodes: layoutedNodes, edges };
};


export const getSemanticLayoutedElements = (nodes: CivicNode[], edges: Edge[]) => {
  const layoutedNodes = [...nodes].map(n => ({...n}));

  const laneOrder: NodeType[] = ['rootCause', 'problem', 'solution', 'sideEffect', 'impediment', 'actor', 'resource'];
  const laneXPositions: Record<string, number> = {};
  
  laneOrder.forEach((type, index) => {
    laneXPositions[type] = index * (DEFAULT_WIDTH + 100);
  });
  
  const nodesPerLane: Record<string, number> = {};
  laneOrder.forEach(type => nodesPerLane[type] = 0);
  
  layoutedNodes.forEach(node => {
    const { type } = node.data;
    const x = laneXPositions[type] || 0;
    const y = (nodesPerLane[type] || 0) * (DEFAULT_HEIGHT + 50);

    node.position = { x, y };
    node.targetPosition = Position.Left;
    node.sourcePosition = Position.Right;

    if (nodesPerLane[type] !== undefined) {
      nodesPerLane[type]++;
    }
  });

  return { nodes: layoutedNodes, edges };
};

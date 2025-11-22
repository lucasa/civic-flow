import type { ElementType } from 'react';
import {
  AlertTriangle,
  Lightbulb,
  Zap,
  ShieldAlert,
  User,
  Database,
  LocateFixed,
  BrainCircuit,
  LucideProps,
} from 'lucide-react';
import type { NodeType } from '@/lib/types';

export const nodeIcons: Record<NodeType, ElementType<LucideProps>> = {
  problem: AlertTriangle,
  rootCause: LocateFixed,
  solution: Lightbulb,
  sideEffect: Zap,
  impediment: ShieldAlert,
  actor: User,
  resource: Database,
};

export function NodeIcon({ type, ...props }: { type: NodeType } & LucideProps) {
  const Icon = nodeIcons[type] || AlertTriangle;
  return <Icon {...props} />;
}

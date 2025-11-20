import type { ElementType } from 'react';
import {
  AlertTriangle,
  Lightbulb,
  Zap,
  ShieldAlert,
  User,
  Database,
  LocateFixed,
  Wand2,
  LucideProps,
  Rows3,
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
  suggestion: Wand2,
};

export function NodeIcon({ type, ...props }: { type: NodeType } & LucideProps) {
  const Icon = nodeIcons[type] || AlertTriangle;
  return <Icon {...props} />;
}

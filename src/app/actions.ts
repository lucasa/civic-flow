'use server';

import { generateMissingNodes as generateMissingNodesFlow } from '@/ai/flows/generate-missing-nodes';
import { suggestSemanticConnection as suggestSemanticConnectionFlow } from '@/ai/flows/suggest-semantic-connection';
import type { GenerateMissingNodesInput, GenerateMissingNodesOutput } from '@/ai/flows/generate-missing-nodes';
import type { SuggestSemanticConnectionInput, SuggestSemanticConnectionOutput } from '@/ai/flows/suggest-semantic-connection';

export async function suggestSemanticConnection(input: SuggestSemanticConnectionInput): Promise<SuggestSemanticConnectionOutput> {
  // In a real app, add validation and error handling
  return suggestSemanticConnectionFlow(input);
}

export async function generateMissingNodes(input: GenerateMissingNodesInput): Promise<GenerateMissingNodesOutput> {
  // In a real app, add validation and error handling
  return generateMissingNodesFlow(input);
}

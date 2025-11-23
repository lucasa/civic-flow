'use server';

import { generateMissingNodes as generateMissingNodesFlow } from '@/ai/flows/generate-missing-nodes';
import { suggestNextNode as suggestNextNodeFlow } from '@/ai/flows/suggest-next-node';
import { suggestSemanticConnection as suggestSemanticConnectionFlow } from '@/ai/flows/suggest-semantic-connection';
import { suggestExistingConnection as suggestExistingConnectionFlow } from '@/ai/flows/suggest-existing-connection';
import { generateProjectFromPrompt as generateProjectFromPromptFlow } from '@/ai/flows/generate-project-from-prompt';

import type { GenerateMissingNodesInput, GenerateMissingNodesOutput } from '@/ai/flows/generate-missing-nodes';
import type { SuggestNextNodeInput, SuggestNextNodeOutput } from '@/ai/flows/suggest-next-node';
import type { SuggestSemanticConnectionInput, SuggestSemanticConnectionOutput } from '@/ai/flows/suggest-semantic-connection';
import type { SuggestExistingConnectionInput, SuggestExistingConnectionOutput } from '@/ai/flows/suggest-existing-connection';
import type { GenerateProjectInput, GenerateProjectOutput } from '@/lib/project-generation';

export async function suggestSemanticConnection(input: SuggestSemanticConnectionInput): Promise<SuggestSemanticConnectionOutput> {
  // In a real app, add validation and error handling
  return suggestSemanticConnectionFlow(input);
}

export async function generateMissingNodes(input: GenerateMissingNodesInput): Promise<GenerateMissingNodesOutput> {
  // In a real app, add validation and error handling
  return generateMissingNodesFlow(input);
}

export async function suggestNextNode(input: SuggestNextNodeInput): Promise<SuggestNextNodeOutput> {
  // In a real app, add validation and error handling
  return suggestNextNodeFlow(input);
}

export async function suggestExistingConnection(input: SuggestExistingConnectionInput): Promise<SuggestExistingConnectionOutput> {
  // In a real app, add validation and error handling
  return suggestExistingConnectionFlow(input);
}

export async function generateProjectFromPrompt(input: GenerateProjectInput): Promise<GenerateProjectOutput> {
  // In a real app, add validation and error handling
  return generateProjectFromPromptFlow(input);
}
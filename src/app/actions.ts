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
  console.log('Action: suggestSemanticConnection, Input:', input);
  try {
    const output = await suggestSemanticConnectionFlow(input);
    console.log('Action: suggestSemanticConnection, Output:', output);
    return output;
  } catch (error) {
    console.error('Error in suggestSemanticConnection action:', error);
    throw error;
  }
}

export async function generateMissingNodes(input: GenerateMissingNodesInput): Promise<GenerateMissingNodesOutput> {
  console.log('Action: generateMissingNodes, Input:', input);
  try {
    const output = await generateMissingNodesFlow(input);
    console.log('Action: generateMissingNodes, Output:', output);
    return output;
  } catch (error) {
    console.error('Error in generateMissingNodes action:', error);
    throw error;
  }
}

export async function suggestNextNode(input: SuggestNextNodeInput): Promise<SuggestNextNodeOutput> {
  console.log('Action: suggestNextNode, Input:', input);
  try {
    const output = await suggestNextNodeFlow(input);
    console.log('Action: suggestNextNode, Output:', output);
    return output;
  } catch (error) {
    console.error('Error in suggestNextNode action:', error);
    throw error;
  }
}

export async function suggestExistingConnection(input: SuggestExistingConnectionInput): Promise<SuggestExistingConnectionOutput> {
  console.log('Action: suggestExistingConnection, Input:', input);
  try {
    const output = await suggestExistingConnectionFlow(input);
    console.log('Action: suggestExistingConnection, Output:', output);
    return output;
  } catch (error) {
    console.error('Error in suggestExistingConnection action:', error);
    throw error;
  }
}

export async function generateProjectFromPrompt(input: GenerateProjectInput): Promise<GenerateProjectOutput> {
  console.log('Action: generateProjectFromPrompt, Input:', input);
  try {
    const output = await generateProjectFromPromptFlow(input);
    console.log('Action: generateProjectFromPrompt, Output:', output);
    return output;
  } catch (error) {
    console.error('Error in generateProjectFromPrompt action:', error);
    throw error;
  }
}

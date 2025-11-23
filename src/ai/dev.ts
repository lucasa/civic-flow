'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/suggest-semantic-connection.ts';
import '@/ai/flows/generate-missing-nodes.ts';
import '@/ai/flows/suggest-next-node.ts';
import '@/ai/flows/suggest-existing-connection.ts';
import '@/ai/flows/generate-project-from-prompt.ts';
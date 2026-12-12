import { digitTalent, type InferResponseType } from '$lib/utils/services/api';

export type GenerateTextRequest = (typeof digitTalent.agent)['generate-text']['$post'];
export type GenerateTextSuccess = Extract<InferResponseType<GenerateTextRequest>, { success: true }>;

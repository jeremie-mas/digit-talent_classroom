import { digit-talent, type InferResponseType } from '$lib/utils/services/api';

export type GenerateTextRequest = (typeof digit-talent.agent)['generate-text']['$post'];
export type GenerateTextSuccess = Extract<InferResponseType<GenerateTextRequest>, { success: true }>;

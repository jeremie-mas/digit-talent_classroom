import { digitTalent, type InferResponseType } from '$lib/utils/services/api';

export type AccountResponse = InferResponseType<typeof digitTalent.account.$get > | null;

export type AccountSuccess = Extract<InferResponseType<typeof digitTalent.account.$get >, { success: true } >;

export type AccountOrg = AccountSuccess['organizations'][number];

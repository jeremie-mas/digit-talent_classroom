import { digit-talent, type InferResponseType } from '$lib/utils/services/api';

export type AccountResponse = InferResponseType<typeof digit-talent.account.$get > | null;

export type AccountSuccess = Extract<InferResponseType<typeof digit-talent.account.$get >, { success: true } >;

export type AccountOrg = AccountSuccess['organizations'][number];

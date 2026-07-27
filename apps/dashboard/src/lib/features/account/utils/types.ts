import { digit-talent, type InferResponseType } from '$lib/utils/services/api';

export type ListAccountWorkspacesRequest = typeof digit-talent.account.workspaces.$get;
export type CreateAccountWorkspaceRequest = typeof digit-talent.account.workspaces.$post;
export type DeleteAccountWorkspaceRequest = (typeof digit-talent.account.workspaces)[':workspaceId']['$delete'];
export type GetAccountUsageRequest = typeof digit-talent.account.usage.$get;
export type ViewAsStudentTokenRequest = (typeof digit-talent.account)['view-as-student-token']['$post'];

type ListSuccess = Extract<InferResponseType<ListAccountWorkspacesRequest>, { success: true }>;
type UsageSuccess = Extract<InferResponseType<GetAccountUsageRequest>, { success: true }>;

export type AccountWorkspaceList = ListSuccess['data']['workspaces'];
export type AccountWorkspaceLimits = ListSuccess['data']['limits'];
export type AccountWorkspace = AccountWorkspaceList[number];
export type AccountUsage = UsageSuccess['data'];

import { digitTalent, type InferResponseType } from '$lib/utils/services/api';

export type ListAccountWorkspacesRequest = typeof digitTalent.account.workspaces.$get;
export type CreateAccountWorkspaceRequest = typeof digitTalent.account.workspaces.$post;
export type DeleteAccountWorkspaceRequest = (typeof digitTalent.account.workspaces)[':workspaceId']['$delete'];
export type GetAccountUsageRequest = typeof digitTalent.account.usage.$get;
export type ViewAsStudentTokenRequest = (typeof digitTalent.account)['view-as-student-token']['$post'];

type ListSuccess = Extract<InferResponseType<ListAccountWorkspacesRequest>, { success: true }>;
type UsageSuccess = Extract<InferResponseType<GetAccountUsageRequest>, { success: true }>;

export type AccountWorkspaceList = ListSuccess['data']['workspaces'];
export type AccountWorkspaceLimits = ListSuccess['data']['limits'];
export type AccountWorkspace = AccountWorkspaceList[number];
export type AccountUsage = UsageSuccess['data'];

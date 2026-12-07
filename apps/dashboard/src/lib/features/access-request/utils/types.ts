import { digitTalent, type InferResponseType } from '$lib/utils/services/api';

export type ListRequestableOrganizationsRequest = (typeof digitTalent)['access-request']['organizations']['$get'];
export type SubmitAccessRequestRequest = (typeof digitTalent)['access-request']['$post'];
export type ListAccessRequestsRequest = (typeof digitTalent)['access-request']['$get'];
export type ApproveAccessRequestRequest = (typeof digitTalent)['access-request'][':requestId']['approve']['$post'];
export type RejectAccessRequestRequest = (typeof digitTalent)['access-request'][':requestId']['reject']['$post'];

type OrganizationsSuccess = Extract<InferResponseType<ListRequestableOrganizationsRequest>, { success: true }>;
type ListSuccess = Extract<InferResponseType<ListAccessRequestsRequest>, { success: true }>;

export type RequestableOrganization = OrganizationsSuccess['data'][number];
export type PendingAccessRequest = ListSuccess['data'][number];

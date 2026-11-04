import { digitTalent, type InferResponseType } from '$lib/utils/services/api';

export type GetPlatformMeRequest = typeof digitTalent.platform.me.$get;
export type ListPlatformOrganizationsRequest = typeof digitTalent.platform.organizations.$get;
export type CreatePlatformOrganizationRequest = typeof digitTalent.platform.organizations.$post;
export type GrantPlatformOrgAdminRequest = (typeof digitTalent.platform.organizations)[':orgId']['admins']['$post'];
export type ManagePlatformOrganizationRequest =
  (typeof digitTalent.platform.organizations)[':orgId']['manage']['$post'];
export type RevokePlatformOrgAdminRequest =
  (typeof digitTalent.platform.organizations)[':orgId']['admins'][':memberId']['$delete'];

type ListSuccess = Extract<InferResponseType<ListPlatformOrganizationsRequest>, { success: true }>;

export type PlatformOrganization = ListSuccess['data'][number];
export type PlatformOrganizationAdmin = PlatformOrganization['admins'][number];

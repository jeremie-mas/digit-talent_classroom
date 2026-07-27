import { digit-talent, getApiHeaders, type InferResponseType } from '$lib/utils/services/api';
import { safeServerApi } from '$lib/utils/services/api/server';

type GetOrganizationCoursesRequest = typeof digit-talent.organization.courses.$get;
type GetOrganizationCoursesSuccess = Extract<InferResponseType<GetOrganizationCoursesRequest>, { success: true }>;

type GetCohortsRequest = typeof digit-talent.cohort.$get;
type GetCohortsSuccess = Extract<InferResponseType<GetCohortsRequest>, { success: true }>;

export const load = async ({ parent, cookies }) => {
  const { orgId } = await parent();

  if (!orgId) {
    return {
      courses: [],
      cohorts: []
    };
  }

  const [coursesResult, cohortsResult] = await Promise.all([
    safeServerApi<GetOrganizationCoursesSuccess>(() =>
      digit - talent.organization.courses.$get({ query: {} }, getApiHeaders(cookies, orgId))
    ),
    safeServerApi<GetCohortsSuccess>(() =>
      digit - talent.cohort.$get({ query: { organizationId: orgId } }, getApiHeaders(cookies, orgId))
    )
  ]);

  return {
    courses: coursesResult.ok ? coursesResult.body.data : [],
    cohorts: cohortsResult.ok ? cohortsResult.body.data : []
  };
};

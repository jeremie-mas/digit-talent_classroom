import type { GetWidgetsSuccess } from '$features/widget/utils/types';
import { digitTalent, getApiHeaders } from '$lib/utils/services/api';
import { safeServerApi } from '$lib/utils/services/api/server';
import { redirect } from '@sveltejs/kit';

export const load = async ({ parent, cookies, params }) => {
  const { orgId } = await parent();

  if (!orgId) {
    return {
      initialWidgets: []
    };
  }

  const result = await safeServerApi<GetWidgetsSuccess>(() =>
    digitTalent.organization.widgets.$get({}, getApiHeaders(cookies, orgId))
  );

  if (!result.ok && (result.status === 401 || result.status === 403)) {
    throw redirect(302, `/org/${params.slug}`);
  }

  return {
    initialWidgets: result.ok ? result.body.data : []
  };
};

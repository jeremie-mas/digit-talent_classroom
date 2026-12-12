import type {
  ApproveAccessRequestRequest,
  ListAccessRequestsRequest,
  ListRequestableOrganizationsRequest,
  PendingAccessRequest,
  RejectAccessRequestRequest,
  RequestableOrganization,
  SubmitAccessRequestRequest
} from '../utils/types';
import { BaseApiWithErrors, digitTalent } from '$lib/utils/services/api';
import { ZAccessRequestCreate, type TAccessRequestCreate } from '@cio/utils/validation/organization';

import { mapZodErrorsToTranslations } from '$lib/utils/validation';
import { snackbar } from '$features/ui/snackbar/store';

class AccessRequestApi extends BaseApiWithErrors {
  organizations = $state<RequestableOrganization[]>([]);
  pendingRequests = $state<PendingAccessRequest[]>([]);
  isSubmitted = $state(false);
  /** Activation link of the last approval, for people the email could not reach */
  lastActivationUrl = $state<string | null>(null);

  async loadOrganizations() {
    return this.execute<ListRequestableOrganizationsRequest>({
      requestFn: () => digitTalent['access-request'].organizations.$get(),
      logContext: 'fetching schools for access requests',
      onSuccess: (response) => {
        this.organizations = response.data;
      }
    });
  }

  async submit(fields: TAccessRequestCreate) {
    const message = fields.message?.trim() || undefined;
    const parsed = ZAccessRequestCreate.safeParse({ ...fields, message });
    if (!parsed.success) {
      this.errors = mapZodErrorsToTranslations(parsed.error);
      return;
    }

    return this.execute<SubmitAccessRequestRequest>({
      requestFn: () => digitTalent['access-request'].$post({ json: parsed.data }),
      logContext: 'sending access request',
      onSuccess: () => {
        this.isSubmitted = true;
      },
      onError: (result) => {
        if (typeof result === 'object' && 'field' in result && result.field) {
          this.errors[result.field] = result.error;
        }
      }
    });
  }

  async loadPending() {
    return this.execute<ListAccessRequestsRequest>({
      requestFn: () => digitTalent['access-request'].$get(),
      logContext: 'fetching access requests',
      onSuccess: (response) => {
        this.pendingRequests = response.data;
      }
    });
  }

  async approve(requestId: string, roleId: 1 | 2 | 3) {
    return this.execute<ApproveAccessRequestRequest>({
      requestFn: () =>
        digitTalent['access-request'][':requestId'].approve.$post({ param: { requestId }, json: { roleId } }),
      logContext: 'approving access request',
      onSuccess: async (response) => {
        this.lastActivationUrl = response.data.activationUrl;
        snackbar.success('snackbar.access_request.approved');
        await this.loadPending();
      }
    });
  }

  async reject(requestId: string) {
    return this.execute<RejectAccessRequestRequest>({
      requestFn: () => digitTalent['access-request'][':requestId'].reject.$post({ param: { requestId } }),
      logContext: 'rejecting access request',
      onSuccess: async () => {
        snackbar.success('snackbar.access_request.rejected');
        await this.loadPending();
      }
    });
  }
}

export const accessRequestApi = new AccessRequestApi();

<script lang="ts">
  import { onMount } from 'svelte';
  import * as Select from '@cio/ui/base/select';
  import { Button } from '@cio/ui/base/button';
  import { CopyButton } from '@cio/ui/base/copy-button';
  import { Empty } from '@cio/ui/custom/empty';
  import { Spinner } from '@cio/ui/base/spinner';
  import UserPlusIcon from '@lucide/svelte/icons/user-plus';
  import { ROLE } from '@cio/utils/constants';

  import { accessRequestApi } from '../api/access-request.svelte';
  import { t } from '$lib/utils/functions/translations';

  type GrantableRole = typeof ROLE.ADMIN | typeof ROLE.TUTOR | typeof ROLE.STUDENT;

  const roleOptions: Array<{ value: GrantableRole; labelKey: string }> = [
    { value: ROLE.STUDENT, labelKey: 'access_request.role_student' },
    { value: ROLE.TUTOR, labelKey: 'access_request.role_tutor' },
    { value: ROLE.ADMIN, labelKey: 'access_request.role_admin' }
  ];

  // Role chosen for each request before approving it (learner by default)
  let selectedRoles = $state<Record<string, string>>({});

  const requests = $derived(accessRequestApi.pendingRequests);

  onMount(() => {
    accessRequestApi.lastActivationUrl = null;
    accessRequestApi.loadPending();
  });

  function roleFor(requestId: string): GrantableRole {
    return Number(selectedRoles[requestId] ?? ROLE.STUDENT) as GrantableRole;
  }

  function roleLabel(requestId: string) {
    const role = roleOptions.find((option) => option.value === roleFor(requestId));

    return $t(role?.labelKey ?? 'access_request.role_student');
  }
</script>

{#if accessRequestApi.lastActivationUrl}
  <div class="ui:border-border ui:bg-card mb-6 rounded-2xl border p-4">
    <p class="mb-1 text-sm font-medium">{$t('access_request.activation_title')}</p>
    <p class="ui:text-muted-foreground mb-3 text-xs">{$t('access_request.activation_description')}</p>
    <div class="flex items-center gap-2">
      <code class="ui:bg-muted min-w-0 flex-1 truncate rounded px-2 py-1 text-xs"
        >{accessRequestApi.lastActivationUrl}</code
      >
      <CopyButton text={accessRequestApi.lastActivationUrl} variant="outline"
        >{$t('access_request.copy_link')}</CopyButton
      >
    </div>
  </div>
{/if}

{#if accessRequestApi.isLoading && requests.length === 0}
  <div class="flex justify-center py-10">
    <Spinner class="size-10!" />
  </div>
{:else if requests.length === 0}
  <Empty
    title={$t('access_request.empty_title')}
    description={$t('access_request.empty_description')}
    icon={UserPlusIcon}
  />
{:else}
  <ul class="space-y-3">
    {#each requests as request (request.id)}
      <li class="ui:border-border ui:bg-card rounded-2xl border p-4">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="font-medium">{request.fullname}</p>
            <p class="ui:text-muted-foreground text-sm">{request.email}</p>
            <p class="ui:text-muted-foreground text-xs">{new Date(request.createdAt).toLocaleString()}</p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <Select.Root type="single" bind:value={selectedRoles[request.id]}>
              <Select.Trigger class="w-36">{roleLabel(request.id)}</Select.Trigger>
              <Select.Content>
                {#each roleOptions as option (option.value)}
                  <Select.Item value={String(option.value)}>{$t(option.labelKey)}</Select.Item>
                {/each}
              </Select.Content>
            </Select.Root>
            <Button onclick={() => accessRequestApi.approve(request.id, roleFor(request.id))}>
              {$t('access_request.approve')}
            </Button>
            <Button variant="outline" onclick={() => accessRequestApi.reject(request.id)}>
              {$t('access_request.reject')}
            </Button>
          </div>
        </div>

        {#if request.message}
          <p class="ui:bg-muted mt-3 rounded-lg p-3 text-sm whitespace-pre-line">{request.message}</p>
        {/if}
      </li>
    {/each}
  </ul>
{/if}

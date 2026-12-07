<script lang="ts">
  import { onMount } from 'svelte';
  import { Badge } from '@cio/ui/base/badge';
  import { Button } from '@cio/ui/base/button';
  import { Input } from '@cio/ui/base/input';
  import { Spinner } from '@cio/ui/base/spinner';
  import { CopyButton } from '@cio/ui/base/copy-button';
  import * as Dialog from '@cio/ui/base/dialog';
  import * as Field from '@cio/ui/base/field';
  import * as Page from '@cio/ui/base/page';
  import { Empty } from '@cio/ui/custom/empty';
  import Building2Icon from '@lucide/svelte/icons/building-2';
  import PlusIcon from '@lucide/svelte/icons/plus';
  import XIcon from '@lucide/svelte/icons/x';
  import LayoutDashboardIcon from '@lucide/svelte/icons/layout-dashboard';

  import { platformApi } from '../api/platform.svelte';
  import { t } from '$lib/utils/functions/translations';

  let isCreateOpen = $state(false);
  let formName = $state('');
  let formSiteName = $state('');
  let formAdminEmail = $state('');
  // New-admin email typed for each organization card, keyed by organization id
  let adminEmailDrafts = $state<Record<string, string>>({});

  const organizations = $derived(platformApi.organizations);

  onMount(() => {
    platformApi.listOrganizations();
  });

  function resetCreateForm() {
    formName = '';
    formSiteName = '';
    formAdminEmail = '';
    platformApi.errors = {};
  }

  function handleCreateOpenChange(isOpen: boolean) {
    isCreateOpen = isOpen;

    if (!isOpen) {
      resetCreateForm();
    }
  }

  async function onCreate() {
    await platformApi.createOrganization({
      name: formName,
      siteName: formSiteName,
      adminEmail: formAdminEmail
    });

    if (platformApi.success) {
      handleCreateOpenChange(false);
    }
  }

  async function onGrantAdmin(orgId: string) {
    const email = adminEmailDrafts[orgId] ?? '';
    await platformApi.grantAdmin(orgId, email);

    if (platformApi.success) {
      adminEmailDrafts[orgId] = '';
    }
  }
</script>

<Page.Root class="w-full">
  <Page.Header>
    <Page.HeaderContent>
      <Page.Title>{$t('platform.heading')}</Page.Title>
      <Page.Subtitle>{$t('platform.description')}</Page.Subtitle>
    </Page.HeaderContent>
    <Page.Action>
      <Button onclick={() => (isCreateOpen = true)}>
        <PlusIcon size={16} />
        {$t('platform.create_organization')}
      </Button>
    </Page.Action>
  </Page.Header>

  <Page.Body>
    {#snippet child()}
      {#if platformApi.lastActivationUrl}
        <div class="ui:border-border ui:bg-card mb-6 rounded-2xl border p-4">
          <p class="mb-1 text-sm font-medium">{$t('access_request.activation_title')}</p>
          <p class="ui:text-muted-foreground mb-3 text-xs">{$t('access_request.activation_description')}</p>
          <div class="flex items-center gap-2">
            <code class="ui:bg-muted min-w-0 flex-1 truncate rounded px-2 py-1 text-xs"
              >{platformApi.lastActivationUrl}</code
            >
            <CopyButton text={platformApi.lastActivationUrl} variant="outline"
              >{$t('access_request.copy_link')}</CopyButton
            >
          </div>
        </div>
      {/if}

      {#if platformApi.isLoading && organizations.length === 0}
        <div class="flex justify-center py-10">
          <Spinner class="size-10!" />
        </div>
      {:else if organizations.length === 0}
        <Empty title={$t('platform.empty_title')} description={$t('platform.empty_description')} icon={Building2Icon} />
      {:else}
        <div class="grid gap-4 lg:grid-cols-2">
          {#each organizations as organization (organization.id)}
            <div class="ui:border-border ui:bg-card rounded-2xl border p-5">
              <div class="mb-1 flex items-center justify-between gap-2">
                <h3 class="text-base font-semibold">{organization.name}</h3>
                <Badge variant="secondary">{organization.siteName}</Badge>
              </div>
              <p class="ui:text-muted-foreground mb-4 text-xs">
                {$t('platform.member_counts', {
                  admins: organization.memberCounts.admins,
                  tutors: organization.memberCounts.tutors,
                  students: organization.memberCounts.students
                })}
              </p>

              <p class="mb-2 text-sm font-medium">{$t('platform.admins')}</p>
              {#if organization.admins.length === 0}
                <p class="ui:text-muted-foreground mb-3 text-sm">{$t('platform.no_admins')}</p>
              {:else}
                <ul class="mb-3 space-y-2">
                  {#each organization.admins as admin (admin.memberId)}
                    <li class="flex items-center justify-between gap-2 text-sm">
                      <div class="min-w-0">
                        <span class="block truncate">{admin.fullname || admin.email}</span>
                        {#if admin.fullname}
                          <span class="ui:text-muted-foreground block truncate text-xs">{admin.email}</span>
                        {/if}
                      </div>
                      <div class="flex shrink-0 items-center gap-2">
                        {#if admin.isPending}
                          <Badge variant="outline">{$t('platform.pending_invite')}</Badge>
                        {/if}
                        <Button
                          variant="secondary"
                          size="icon"
                          aria-label={$t('platform.remove_admin')}
                          title={$t('platform.remove_admin')}
                          onclick={() => platformApi.revokeAdmin(organization.id, admin.memberId)}
                        >
                          <XIcon size={14} />
                        </Button>
                      </div>
                    </li>
                  {/each}
                </ul>
              {/if}

              <form
                class="mb-3 flex gap-2"
                onsubmit={(event) => {
                  event.preventDefault();
                  onGrantAdmin(organization.id);
                }}
              >
                <Input
                  type="email"
                  placeholder={$t('platform.admin_email_placeholder')}
                  bind:value={adminEmailDrafts[organization.id]}
                />
                <Button type="submit" variant="outline">{$t('platform.add_admin')}</Button>
              </form>

              <Button
                class="w-full"
                variant="secondary"
                onclick={() => platformApi.manageOrganization(organization.id)}
              >
                <LayoutDashboardIcon size={16} />
                {$t('platform.manage_organization')}
              </Button>
            </div>
          {/each}
        </div>
      {/if}
    {/snippet}
  </Page.Body>
</Page.Root>

<Dialog.Root open={isCreateOpen} onOpenChange={handleCreateOpenChange}>
  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>{$t('platform.create_organization')}</Dialog.Title>
    </Dialog.Header>

    <Field.Group>
      <Field.Field>
        <Field.Label>{$t('platform.organization_name')}</Field.Label>
        <Input bind:value={formName} />
        {#if platformApi.errors.name}
          <Field.Error>{platformApi.errors.name}</Field.Error>
        {/if}
      </Field.Field>

      <Field.Field>
        <Field.Label>{$t('platform.site_name')}</Field.Label>
        <Input bind:value={formSiteName} placeholder="mon-ecole" />
        <Field.Description>{$t('platform.site_name_help')}</Field.Description>
        {#if platformApi.errors.siteName}
          <Field.Error>{platformApi.errors.siteName}</Field.Error>
        {/if}
      </Field.Field>

      <Field.Field>
        <Field.Label>{$t('platform.first_admin_email')}</Field.Label>
        <Input type="email" bind:value={formAdminEmail} />
        <Field.Description>{$t('platform.first_admin_help')}</Field.Description>
        {#if platformApi.errors.adminEmail}
          <Field.Error>{platformApi.errors.adminEmail}</Field.Error>
        {/if}
      </Field.Field>
    </Field.Group>

    <Dialog.Footer>
      <Button variant="outline" onclick={() => handleCreateOpenChange(false)}>{$t('platform.cancel')}</Button>
      <Button loading={platformApi.isLoading} onclick={onCreate}>{$t('platform.create')}</Button>
    </Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>

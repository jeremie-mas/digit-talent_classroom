<script lang="ts">
  import { onMount } from 'svelte';
  import * as Field from '@cio/ui/base/field';
  import * as Select from '@cio/ui/base/select';
  import { Button } from '@cio/ui/base/button';
  import { Input } from '@cio/ui/base/input';
  import { Textarea } from '@cio/ui/base/textarea';
  import CircleCheckIcon from '@lucide/svelte/icons/circle-check';

  import { AuthUI } from '$features/ui';
  import { accessRequestApi } from '$features/access-request';
  import { currentOrg } from '$lib/utils/store/org';
  import { globalStore } from '$lib/utils/store/app';
  import { t } from '$lib/utils/functions/translations';

  const fields = $state({ organizationId: '', fullname: '', email: '', message: '' });

  const organizations = $derived(accessRequestApi.organizations);
  const selectedOrganizationName = $derived(
    organizations.find((organization) => organization.id === fields.organizationId)?.name
  );

  onMount(async () => {
    accessRequestApi.isSubmitted = false;
    accessRequestApi.errors = {};
    await accessRequestApi.loadOrganizations();

    // On a school's own site, that school is the obvious choice
    if ($globalStore.isOrgSite && $currentOrg.id) {
      fields.organizationId = $currentOrg.id;
    }
  });
</script>

<svelte:head>
  <title>{$t('access_request.title')} - Digit Talent</title>
</svelte:head>

<AuthUI
  isLogin={false}
  title={$t('access_request.title')}
  isLoading={accessRequestApi.isLoading}
  handleSubmit={() => accessRequestApi.submit(fields)}
>
  {#if accessRequestApi.isSubmitted}
    <div class="flex flex-col items-center gap-3 text-center">
      <CircleCheckIcon class="ui:text-primary size-10" />
      <p class="font-medium">{$t('access_request.sent_title')}</p>
      <p class="ui:text-muted-foreground text-sm">{$t('access_request.sent_description', { email: fields.email })}</p>
    </div>
  {:else}
    <div class="flex flex-col gap-5">
      <p class="ui:text-muted-foreground text-center text-sm">{$t('access_request.description')}</p>

      <Field.Field>
        <Field.Label>{$t('access_request.school')}</Field.Label>
        <Select.Root type="single" bind:value={fields.organizationId}>
          <Select.Trigger>{selectedOrganizationName ?? $t('access_request.school_placeholder')}</Select.Trigger>
          <Select.Content>
            {#each organizations as organization (organization.id)}
              <Select.Item value={organization.id}>{organization.name}</Select.Item>
            {/each}
          </Select.Content>
        </Select.Root>
        {#if accessRequestApi.errors.organizationId}
          <Field.Error>{accessRequestApi.errors.organizationId}</Field.Error>
        {/if}
      </Field.Field>

      <Field.Field>
        <Field.Label for="fullname">{$t('access_request.fullname')}</Field.Label>
        <Input id="fullname" bind:value={fields.fullname} autocomplete="name" />
        {#if accessRequestApi.errors.fullname}
          <Field.Error>{accessRequestApi.errors.fullname}</Field.Error>
        {/if}
      </Field.Field>

      <Field.Field>
        <Field.Label for="email">{$t('login.email')}</Field.Label>
        <Input id="email" type="email" bind:value={fields.email} placeholder="you@domain.com" autocomplete="email" />
        {#if accessRequestApi.errors.email}
          <Field.Error>{accessRequestApi.errors.email}</Field.Error>
        {/if}
      </Field.Field>

      <Field.Field>
        <Field.Label for="message">{$t('access_request.message')}</Field.Label>
        <Textarea
          id="message"
          rows={3}
          bind:value={fields.message}
          placeholder={$t('access_request.message_placeholder')}
        />
      </Field.Field>

      <Button type="submit" class="w-full" loading={accessRequestApi.isLoading}>{$t('access_request.submit')}</Button>
    </div>
  {/if}
</AuthUI>

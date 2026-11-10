<script lang="ts">
  import * as Page from '@cio/ui/base/page';

  import { AccessRequestsPage } from '$features/access-request';
  import { t } from '$lib/utils/functions/translations';
</script>

<svelte:head>
  <title>{$t('access_request.admin_heading')} - Digit Talent</title>
</svelte:head>

<Page.Root class="mx-auto w-full max-w-4xl">
  <Page.Header>
    <Page.HeaderContent>
      <Page.Title>{$t('access_request.admin_heading')}</Page.Title>
      <Page.Subtitle>{$t('access_request.admin_description')}</Page.Subtitle>
    </Page.HeaderContent>
  </Page.Header>
  <Page.Body>
    {#snippet child()}
      <AccessRequestsPage />
    {/snippet}
  </Page.Body>
</Page.Root>

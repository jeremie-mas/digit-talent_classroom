<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { Button } from '@cio/ui/base/button';
  import { Spinner } from '@cio/ui/base/spinner';
  import LogOutIcon from '@lucide/svelte/icons/log-out';

  import { PlatformConsolePage, platformApi } from '$features/platform';
  import { logout } from '$lib/utils/functions/logout';
  import { t } from '$lib/utils/functions/translations';

  onMount(async () => {
    await platformApi.loadMe();

    if (platformApi.isSuperAdmin === false) {
      goto(resolve('/', {}));
    }
  });
</script>

<svelte:head>
  <title>{$t('platform.heading')} - Digit Talent</title>
</svelte:head>

<div class="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-6">
  <header class="mb-2 flex items-center justify-between">
    <span class="text-sm font-semibold">Digit Talent · {$t('platform.super_admin')}</span>
    <Button variant="ghost" onclick={() => logout()}>
      <LogOutIcon size={16} />
      {$t('platform.logout')}
    </Button>
  </header>

  {#if platformApi.isSuperAdmin}
    <PlatformConsolePage />
  {:else}
    <div class="flex flex-1 items-center justify-center">
      <Spinner class="size-10!" />
    </div>
  {/if}
</div>

<script>
  import { page } from '$app/state';
  import { Button } from '@cio/ui/base/button';
  import { Empty } from '@cio/ui/custom/empty';
  import { HomeIcon, HoverableItem } from '@cio/ui/custom/moving-icons';
  import HeartCrack from '@lucide/svelte/icons/heart-crack';
  import RotateCwIcon from '@lucide/svelte/icons/rotate-cw';

  const isNotFound = $derived(page.status === 404);
  const isLayerchartSsrGlitch = $derived(
    Boolean(page.error?.message?.includes?.('circular dependency') || page.error?.message?.includes?.('not yet fully initialized'))
  );

  console.error('Error message:', page.error?.message);
  console.error('Error page:', page.url);

  function goHome() {
    window.location.href = 'https://www.digit-talent.com';
  }

  function reloadPage() {
    window.location.reload();
  }
</script>

<svelte:head>
  <title>{isNotFound ? 'Page not found' : 'Something went wrong - Digit Talent'}</title>
</svelte:head>

{#if isNotFound}
  <Empty
    title="Page not found"
    description="The page you're looking for doesn't exist or you don't have permission to view it."
    icon={HeartCrack}
    variant="page"
    layout="full-page"
    showLogo={true}
  >
    <div class="flex gap-2">
      <HoverableItem>
        {#snippet children(isHovered)}
          <Button onclick={goHome}>
            <HomeIcon {isHovered} size={16} ariaHidden={true} />
            Go Home
          </Button>
        {/snippet}
      </HoverableItem>
    </div>
  </Empty>
{:else}
  <Empty
    title="Something went wrong"
    description={isLayerchartSsrGlitch
      ? 'A temporary loading issue occurred. Click Reload — it usually works on the second try.'
      : 'An unexpected error occurred in Digit Talent. Your data is safe. Try reloading the page, or return home.'}
    icon={HeartCrack}
    variant="page"
    layout="full-page"
    showLogo={true}
  >
    <div class="flex gap-2">
      <HoverableItem>
        {#snippet children(isHovered)}
          <Button onclick={reloadPage}>
            <RotateCwIcon size={16} class={isHovered ? 'animate-spin' : ''} aria-hidden="true" />
            Reload
          </Button>
        {/snippet}
      </HoverableItem>
      <HoverableItem>
        {#snippet children(isHovered)}
          <Button variant="secondary" onclick={goHome}>
            <HomeIcon {isHovered} size={16} ariaHidden={true} />
            Go Home
          </Button>
        {/snippet}
      </HoverableItem>
    </div>
  </Empty>
{/if}

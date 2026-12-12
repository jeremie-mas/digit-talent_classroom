<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import * as UnderlineTabs from '@cio/ui/custom/underline-tabs';

  import { currentOrgPath } from '$lib/utils/store/org';
  import { t } from '$lib/utils/functions/translations';
  import { findSettingsTabGroup } from '../utils/settings-tabs';

  const orgRelativePath = $derived(page.url.pathname.replace(/^\/org\/[^/]+/, ''));
  const currentGroup = $derived(findSettingsTabGroup(orgRelativePath));

  function handleTabChange(value: string) {
    const nextTab = currentGroup?.tabs.find((tab) => tab.href === value);

    if (!nextTab || nextTab.href === currentGroup?.activeHref) return;

    goto($currentOrgPath + nextTab.href);
  }
</script>

{#if currentGroup}
  <div class="mb-6 px-2">
    <UnderlineTabs.Root value={currentGroup.activeHref} onValueChange={(event) => handleTabChange(event)}>
      <UnderlineTabs.List class="flex flex-wrap gap-2 border-b">
        {#each currentGroup.tabs as tab (tab.href)}
          <UnderlineTabs.Trigger value={tab.href}>
            {$t(tab.label)}
          </UnderlineTabs.Trigger>
        {/each}
      </UnderlineTabs.List>
    </UnderlineTabs.Root>
  </div>
{/if}

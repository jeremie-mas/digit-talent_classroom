<script lang="ts">
  import { Button } from '@cio/ui/base/button';
  import EyeIcon from '@lucide/svelte/icons/eye';
  import LayoutDashboardIcon from '@lucide/svelte/icons/layout-dashboard';
  import ShieldIcon from '@lucide/svelte/icons/shield';
  import { isSuperAdminRole } from '@cio/utils/constants';

  import { authClient } from '$lib/utils/services/auth/client';
  import { currentOrgPath, isOrgTeamMember } from '$lib/utils/store/org';
  import { t } from '$lib/utils/functions/translations';

  interface Props {
    /** The interface the user is currently in */
    current: 'admin' | 'learner';
  }

  let { current }: Props = $props();

  const session = authClient.useSession();
  const isSuperAdmin = $derived(isSuperAdminRole(($session.data?.user as { role?: string | null } | undefined)?.role));
  // Admins and tutors of the current school can switch back to its administration
  const canAdministerCurrentOrg = $derived(!!$isOrgTeamMember && $currentOrgPath !== '#');
</script>

{#if current === 'admin'}
  <Button variant="outline" href="/lms" title={$t('interface_switcher.learner_view_hint')}>
    <EyeIcon size={16} />
    <span class="hidden md:inline">{$t('interface_switcher.learner_view')}</span>
  </Button>
{:else if canAdministerCurrentOrg}
  <Button variant="outline" href={$currentOrgPath}>
    <LayoutDashboardIcon size={16} />
    <span class="hidden md:inline">{$t('interface_switcher.administration')}</span>
  </Button>
{/if}

{#if isSuperAdmin}
  <Button variant="outline" href="/platform" title={$t('interface_switcher.platform_console')}>
    <ShieldIcon size={16} />
    <span class="hidden md:inline">{$t('interface_switcher.platform_console')}</span>
  </Button>
{/if}

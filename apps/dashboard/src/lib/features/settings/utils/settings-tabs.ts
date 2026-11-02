import { PUBLIC_IS_SELFHOSTED } from '$env/static/public';

export interface SettingsTab {
  /** Path relative to the org root, e.g. `/settings/billing` */
  href: string;
  label: string;
  /** Also active on sub-pages (e.g. `/settings/auth/sso`) */
  matchesSubpaths?: boolean;
}

export interface SettingsTabGroup {
  id: 'account' | 'organization' | 'billing';
  tabs: SettingsTab[];
}

const isSelfHosted = PUBLIC_IS_SELFHOSTED === 'true';

/**
 * The org settings pages, grouped the same way as the three "Settings" entries in the sidebar.
 * Each group renders as a tab bar on top of its pages.
 */
export const SETTINGS_TAB_GROUPS: SettingsTabGroup[] = [
  {
    id: 'account',
    tabs: [
      { href: '/settings', label: 'settings.tabs.profile_tab' },
      { href: '/settings/notifications', label: 'settings.tabs.notifications_tab' },
      // Self-hosted runs a single organization, so there are no other workspaces to manage
      ...(isSelfHosted ? [] : [{ href: '/settings/workspaces', label: 'account.workspaces.page_title' }])
    ]
  },
  {
    id: 'organization',
    tabs: [
      { href: '/settings/org', label: 'settings.auth.tabs.general' },
      { href: '/settings/domains', label: 'settings.organization.organization_profile.custom_domain.heading' },
      { href: '/settings/teams', label: 'settings.organization.organization_profile.team.heading' },
      { href: '/settings/customize-lms', label: 'settings.tabs.customize_lms_tab' },
      { href: '/settings/landingpage', label: 'settings.tabs.landing_page_tab' },
      { href: '/settings/auth', label: 'settings.tabs.auth_tab', matchesSubpaths: true }
    ]
  },
  {
    id: 'billing',
    tabs: [
      { href: '/settings/billing', label: 'settings.tabs.billing_tab' },
      { href: '/settings/ai-credits', label: 'settings.tabs.ai_credits_tab' },
      { href: '/settings/ai-tutor', label: 'settings.tabs.ai_tutor_tab' }
    ]
  }
];

/** Find the tab group (and active tab) for a path relative to the org root, e.g. `/settings/teams`. */
export function findSettingsTabGroup(orgRelativePath: string) {
  const path = orgRelativePath.replace(/\/$/, '');

  for (const group of SETTINGS_TAB_GROUPS) {
    const activeTab = group.tabs.find(
      (tab) => path === tab.href || (tab.matchesSubpaths && path.startsWith(`${tab.href}/`))
    );

    if (activeTab) return { ...group, activeHref: activeTab.href };
  }

  return null;
}

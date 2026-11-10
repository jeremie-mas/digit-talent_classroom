<script lang="ts">
  import type { Snippet } from 'svelte';
  import { page } from '$app/state';
  import * as Avatar from '@cio/ui/base/avatar';
  import { t } from '$lib/utils/functions/translations';
  import { currentOrg } from '$lib/utils/store/org';
  import * as Card from '@cio/ui/base/card';
  import { Button } from '@cio/ui/base/button';
  import { Separator } from '@cio/ui/base/separator';
  import { preventDefault } from '$lib/utils/functions/svelte';
  import { DotPattern } from '@cio/ui/custom/animation/dot-pattern';

  interface Props {
    isLogin?: boolean;
    showOnlyContent?: boolean;
    isLoading?: boolean;
    showLogo?: boolean;
    /** Overrides the default card title ("Welcome back" / "Create an account") */
    title?: string;
    handleSubmit?: () => void;
    children?: Snippet;
    getPasswordAuthAlternative?: Snippet;
  }

  let {
    isLogin = true,
    showOnlyContent = false,
    isLoading = false,
    showLogo = false,
    title,
    handleSubmit = () => {},
    children,
    getPasswordAuthAlternative
  }: Props = $props();

  const authBackgroundUrl = $derived($currentOrg.customization.auth?.backgroundImage?.trim() ?? '');
</script>

<div class="auth-ui-background relative flex min-h-screen w-full items-center justify-center overflow-hidden p-4">
  {#if authBackgroundUrl}
    <div class="absolute inset-0 z-0">
      <img src={authBackgroundUrl} alt="" class="h-full w-full object-cover" decoding="async" />
      <div class="absolute inset-0 bg-black/45" aria-hidden="true"></div>
    </div>
  {:else}
    <DotPattern fillColor="rgb(2 51 189 / 0.25)" class="absolute inset-0 z-0 h-full w-full" />
  {/if}
  <Card.Root class="ui:w-full relative z-10 max-w-[400px] shadow-sm">
    {#if !showOnlyContent || showLogo}
      <Card.Header class="ui:flex ui:flex-col ui:items-center ui:gap-4">
        <Avatar.Root>
          <Avatar.Image
            src={$currentOrg.avatarUrl ? $currentOrg.avatarUrl : '/logo-192.png'}
            alt={$currentOrg.name ? $currentOrg.name : 'Digit Talent'}
          />
          <Avatar.Fallback>{$currentOrg.name ? $currentOrg.name : 'Digit Talent'}</Avatar.Fallback>
        </Avatar.Root>

        {#if !showOnlyContent}
          <a href="/">
            <Card.Title class="ui:text-2xl font-normal!">
              {title ?? (isLogin ? $t('login.welcome') : $t('login.create_account'))}
            </Card.Title>
          </a>
          {#if isLogin}
            <Card.Description class="ui:text-center">Sign in to continue</Card.Description>
          {/if}
        {/if}
      </Card.Header>
    {/if}

    <Card.Content>
      <form onsubmit={preventDefault(handleSubmit)}>
        {@render children?.()}
      </form>

      {#if !showOnlyContent && getPasswordAuthAlternative}
        <div class="mt-6 flex flex-col gap-6">
          <div class="relative flex items-center justify-center">
            <Separator />
            <span class="ui:bg-card ui:text-muted-foreground absolute px-2 text-sm"> Or continue With </span>
          </div>

          {@render getPasswordAuthAlternative()}
        </div>
      {/if}
    </Card.Content>
    {#if !showOnlyContent}
      <Card.Footer class="flex-col gap-2 border-t pt-6">
        <p class="text-muted-foreground text-center text-sm">
          {#if isLogin}
            {$t('login.no_access_yet')}
            <a class="text-primary hover:underline" href="/request-access{page.url.search}"
              >{$t('login.request_access')}</a
            >
          {:else}
            {$t('login.already_have_account')}
            <a class="text-primary hover:underline" href="/login{page.url.search}">{$t('login.login')}</a>
          {/if}
        </p>
      </Card.Footer>
    {/if}
  </Card.Root>
</div>
